# Supabase setup for SOCIVA

This branch currently includes a local profile-role selector only. It is **not** a login system and does not create user accounts.

## Planned secure account architecture

1. Create a Supabase project owned by the project maintainer.
2. Enable email/password authentication and email confirmation.
3. Add the project URL and public anon/publishable key as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the deployment environment.
4. Run `supabase/profiles.sql` in the Supabase SQL Editor.
5. Integrate Supabase Auth and profile reads/writes using the authenticated client.
6. Keep Row Level Security enabled. Never put a service-role key in browser code.
7. Test signup, confirmation, login, logout, password reset, and cross-user data isolation before calling authentication complete.

## Profile data

The initial profile schema stores only a display name and one of three service roles: employee, retiree, or voluntary subscriber. It deliberately excludes National IDs and government credentials.

## Current UI behavior

The Account page stores the selected role locally on the current device to tailor service links. This is a preference only, not identity verification, authentication, or cloud persistence.
