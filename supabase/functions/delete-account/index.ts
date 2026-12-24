import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const isAllowedOrigin = (origin: string) =>
  origin === "https://samsp02.vercel.app" ||
  origin === "http://localhost:5173" ||
  origin === "http://127.0.0.1:5173" ||
  /^https:\/\/samsp02-[a-z0-9-]+\.vercel\.app$/.test(origin) ||
  /^https:\/\/ais-dev-[a-z0-9-]+\.europe-west2\.run\.app$/.test(origin);

const buildCorsHeaders = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin && isAllowedOrigin(origin) ? origin : "https://samsp02.vercel.app",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
  "Vary": "Origin",
});

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin");
  if (origin && !isAllowedOrigin(origin)) {
    return new Response("Origin not allowed", { status: 403 });
  }
  const corsHeaders = buildCorsHeaders(origin);
  const json = (body: Record<string, unknown>, status = 200) =>
    Response.json(body, { status, headers: corsHeaders });

  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const authorization = req.headers.get("Authorization") || "";
  const token = authorization.replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "Authentication required" }, 401);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return json({ error: "Server configuration is incomplete" }, 500);
  }

  try {
    const requestBody = await req.json().catch(() => ({}));
    if (requestBody?.confirmation !== "DELETE") {
      return json({ error: "Explicit deletion confirmation is required." }, 400);
    }

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    // Verify the access token before trusting any claims inside it.
    const { data: { user }, error: userError } = await userClient.auth.getUser(token);
    if (userError || !user) return json({ error: "Your session could not be verified." }, 401);

    const payloadPart = token.split(".")[1];
    if (!payloadPart) return json({ error: "Invalid access token." }, 401);
    const normalizedPayload = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(normalizedPayload.padEnd(Math.ceil(normalizedPayload.length / 4) * 4, "=")));
    const authTime = Number(payload.auth_time);
    const ageSeconds = Math.floor(Date.now() / 1000) - authTime;
    if (!Number.isFinite(authTime) || ageSeconds < 0 || ageSeconds > 10 * 60) {
      return json({ error: "For security, sign in again before deleting your account." }, 403);
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // Remove every avatar file in this user's private Storage folder first.
    // The account itself is left intact if Storage cleanup cannot be completed.
    const avatarPaths: string[] = [];
    for (let offset = 0; ; offset += 100) {
      const { data: files, error: listError } = await admin.storage
        .from("sociva-avatars")
        .list(user.id, { limit: 100, offset });
      if (listError) {
        console.error("Avatar listing failed", listError);
        return json({ error: "Could not safely remove profile photos. No account deletion was performed." }, 500);
      }
      const pagePaths = (files ?? [])
        .filter((file) => file.id)
        .map((file) => `${user.id}/${file.name}`);
      avatarPaths.push(...pagePaths);
      if (!files || files.length < 100) break;
    }

    if (avatarPaths.length > 0) {
      const { error: avatarDeleteError } = await admin.storage.from("sociva-avatars").remove(avatarPaths);
      if (avatarDeleteError) {
        console.error("Avatar deletion failed", avatarDeleteError);
        return json({ error: "Could not safely remove profile photos. No account deletion was performed." }, 500);
      }
    }

    // Remove identifiable contact messages linked to this signed-in account.
    const { error: messagesError } = await admin
      .from("contact_messages")
      .delete()
      .eq("user_id", user.id);
    if (messagesError) {
      console.error("Contact-message cleanup failed", messagesError);
      return json({ error: "Could not safely complete account data cleanup. Please retry or contact support." }, 500);
    }

    // profiles, saved_items, and user_roles reference auth.users with ON DELETE CASCADE.
    // Deleting the Auth user removes those rows through their foreign keys.
    const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
    if (deleteError) {
      console.error("Auth user deletion failed", deleteError);
      return json({ error: "Account deletion could not be completed. Your profile photo may already have been removed; please retry or contact support." }, 500);
    }

    return json({ success: true });
  } catch (error) {
    console.error("delete-account error", error);
    return json({ error: "The request could not be processed." }, 400);
  }
});
