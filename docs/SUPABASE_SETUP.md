# Supabase setup for SOCIVA

This branch currently includes a local profile-role selector only. It is **not** a login system and does not create user accounts.

## Planned secure account architecture

1. Create a Supabase project owned by the project maintainer.
2. Enable email/password authentication and email confirmation.
3. Add the project URL and public anon/publishable key as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the deployment environment.
4. Run `supabase/profiles.sql` in the Supabase SQL Editor. It creates the private profile table and the owner-scoped saved-items table.
5. Integrate Supabase Auth and profile reads/writes using the authenticated client.
6. Keep Row Level Security enabled. Never put a service-role key in browser code.
7. Test signup, confirmation, login, logout, password reset, and cross-user data isolation before calling authentication complete.

## Profile data

The profile schema stores only a display name and one of three service roles: employee, retiree, or voluntary subscriber. The `saved_items` table is prepared for contribution calculations, preliminary eligibility checks, and retirement scenarios. Every saved row is tied to `auth.users.id`; Row Level Security restricts select, insert, update, and delete to its owner. Payloads must be JSON objects no larger than 64 KiB. These tables are database groundwork only: the current app does not yet read or write cloud records. Do not save National IDs, government credentials, or official SSC account data.

## Current UI behavior

The Account page stores the selected role locally on the current device to tailor service links. This is a preference only, not identity verification, authentication, or cloud persistence.
