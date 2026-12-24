import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405, headers: corsHeaders });

  const authorization = req.headers.get("Authorization") || "";
  const token = authorization.replace(/^Bearer\s+/i, "");
  if (!token) return Response.json({ error: "Authentication required" }, { status: 401, headers: corsHeaders });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return Response.json({ error: "Server configuration is incomplete" }, { status: 500, headers: corsHeaders });
  }

  try {
    const requestBody = await req.json().catch(() => ({}));
    if (requestBody?.confirmation !== "DELETE") {
      return Response.json({ error: "Explicit deletion confirmation is required." }, { status: 400, headers: corsHeaders });
    }

    const payloadPart = token.split(".")[1];
    if (!payloadPart) throw new Error("Invalid access token");
    const payload = JSON.parse(atob(payloadPart.replace(/-/g, "+").replace(/_/g, "/")));
    const authTime = Number(payload.auth_time);
    if (!Number.isFinite(authTime) || Math.floor(Date.now() / 1000) - authTime > 10 * 60) {
      return Response.json({ error: "For security, sign in again before deleting your account." }, { status:  reauthenticateStatus(), headers: corsHeaders });
    }

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: { user }, error: userError } = await userClient.auth.getUser(token);
    if (userError || !user) return Response.json({ error: "Your session could not be verified." }, { status: 401, headers: corsHeaders });

    const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const [savedItemsResult, rolesResult, profileResult] = await Promise.all([
      admin.from("saved_items").delete().eq("user_id", user.id),
      admin.from("user_roles").delete().eq("user_id", user.id),
      admin.from("profiles").delete().eq("id", user.id),
    ]);
    if (savedItemsResult.error || rolesResult.error || profileResult.error) {
      console.error("Account data cleanup failed", savedItemsResult.error, rolesResult.error, profileResult.error);
      return Response.json({ error: "We could not safely complete account cleanup. No account deletion was performed." }, { status: 500, headers: corsHeaders });
    }

    const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
    if (deleteError) {
      console.error("Auth user deletion failed", deleteError);
      return Response.json({ error: "Account deletion could not be completed. Please contact support." }, { status: 500, headers: corsHeaders });
    }

    return Response.json({ success: true }, { status: 200, headers: corsHeaders });
  } catch (error) {
    console.error("delete-account error", error);
    return Response.json({ error: "The request could not be processed." }, { status: 400, headers: corsHeaders });
  }
});

function reauthenticateStatus() { return 403; }
