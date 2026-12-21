# Supabase setup for SOCIVA

SOCIVA uses Supabase Auth for account sessions and the database for selected account-saved workspace items. The site is an independent educational/planning tool, not an official SSC portal and does not access official member records or process official transactions.

## Current account architecture

1. Enable email/password authentication and email confirmation in the Supabase project.
2. Configure `VITE_SUPABASE_URL` and the public publishable/anon key as environment variables. Never expose a service-role key in browser code.
3. Run `supabase/profiles.sql` in the Supabase SQL Editor. It creates the owner-scoped `profiles` and `saved_items` tables and their Row Level Security policies.
4. The app uses Supabase Auth and the authenticated client. The saved-item helper obtains the current authenticated user and scopes reads, inserts, and deletes to that user. RLS independently enforces ownership.
5. Test signup, email confirmation, login, logout, password recovery, and cross-user isolation before treating the account system as fully verified.

## What syncs to an account

When a user is signed in:
- Saved contribution-calculator results are written to `saved_items` as `contribution_calculation`.
- Saved retirement-planner comparisons are written as `retirement_scenario`.
- These tools load account-saved items and allow their owner to delete them.
- If the user is signed out or cloud saving fails, the app clearly falls back to local browser storage and reports that status.

The app does not currently sync wage history, checklist/reminder selections, or the selected service profile. Those remain local to the current browser/device. The account overview explicitly labels these as local data. The backup export covers local browser data; it does not include cloud-saved records.

## Database and privacy

The profile schema stores a display name and one of three service roles: employee, retiree, or voluntary subscriber. The `saved_items` table supports contribution calculations, preliminary eligibility checks, and retirement scenarios. Each saved row is tied to `auth.users.id`; Row Level Security restricts select, insert, update, and delete to its owner. Payloads must be JSON objects no larger than 64 KiB.

Do not store National IDs, government credentials, authentication secrets, or official SSC account data. Never put a service-role key in frontend code.

## Account security and profile photos

The account settings include these provider-backed features:

- **Profile photo:** the app uploads JPG, PNG, or WebP images up to 3 MiB to a private `sociva-avatars` Storage bucket. Objects are stored under the authenticated user's ID and served with short-lived signed URLs. Run `supabase/avatar_storage_setup.sql` once in the Supabase SQL Editor to create the private bucket and owner-only Storage policies. The script is additive and does not touch profiles or existing user data.
- **Two-factor authentication:** users can enroll a TOTP authenticator from Account Settings. The app verifies the six-digit code and then requires an AAL2 challenge on later sign-ins when a verified factor is present. Users should keep access to their authenticator app before disabling or replacing a factor.
- **Other sessions:** the account page offers Supabase Auth's `signOut({ scope: 'others' })` action, which signs out other sessions while keeping the current device signed in.
- **Last sign-in:** the account page displays the timestamp supplied by Supabase Auth.

The photo bucket and its policies must be created before photo uploads work. TOTP and other-session actions require a configured, reachable Supabase Auth project. These UI/code paths are not proof of live provider configuration; test them with a dedicated test account before launch. Never put service-role keys in the browser.

## Verification status

GitHub Actions validates automated tests, TypeScript, and the production build. This does not prove that OAuth redirects, email recovery, live Supabase persistence, or cross-user isolation work in a deployed browser. Those require real signed-in end-to-end tests. Password recovery configuration and final legal verification remain separate outstanding tasks.

## Google sign-in configuration

The interface includes Google OAuth, but the button works only after the provider is enabled in the Supabase project:

1. In Supabase, open **Authentication → Providers → Google** and enable Google.
2. Create or select an OAuth 2.0 Web application in Google Cloud Console. Add the exact Supabase callback URL shown in the Google provider panel (normally `https://<project-ref>.supabase.co/auth/v1/callback`) to Google's **Authorized redirect URIs**. Do not use the SOCIVA site URL as Google's callback URI.
3. Copy the Google Client ID and Client Secret into the Supabase Google provider settings and save.
4. In Supabase **Authentication → URL Configuration**, set the Site URL to `https://samsp02.vercel.app` and add the exact deployed origin to Redirect URLs. Add local development origins only if they are used for testing.
5. After changing provider settings, test Google sign-in from the deployed site and confirm that the returned account has a profile row. Never place the Google Client Secret or Supabase service-role key in Vite frontend environment variables.

Google OAuth readiness is configuration-dependent and is not proven by the GitHub CI workflow. The CI checks code tests, TypeScript, and the production build only.
