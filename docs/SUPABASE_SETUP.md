# Supabase setup for SOCIVA

The current application still has a local profile-role selector only. It is **not** a login system and does not create user accounts. The SQL files below prepare the database layer; they do not connect the React app to Supabase.

## Planned secure account architecture

1. Create a Supabase project owned by the project maintainer.
2. Enable email/password authentication and email confirmation. Configure the production redirect URLs before enabling password recovery.
3. Add the project URL and public anon/publishable key as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the deployment environment. These are public client settings, not service-role secrets.
4. Run `supabase/profiles.sql` in the Supabase SQL Editor to create the profile and owner-scoped saved-items tables with Row Level Security.
5. Run `supabase/migrations/202612100001_profile_lifecycle.sql` after the base schema. It creates a profile row for each newly created Auth user, accepts only the three supported role values from signup metadata, and maintains `updated_at` on profile and saved-item updates.
6. Integrate Supabase Auth and profile reads/writes using the authenticated client. The app must show an explicit not-configured state when either public environment variable is missing; it must never simulate successful signup or login.
7. Keep Row Level Security enabled. Never put a service-role key in browser code or commit real project credentials.
8. Test signup, email confirmation, login, logout, password reset, profile-role changes, saved-item CRUD, and cross-user data isolation before calling authentication complete.

## Profile and saved data

The profile schema stores only a display name and one of three service roles: `employee`, `retiree`, or `voluntary_subscriber`. The `saved_items` table is prepared for contribution calculations, preliminary eligibility checks, and retirement scenarios. Every saved row is tied to `auth.users.id`; Row Level Security restricts select, insert, update, and delete to its owner. Payloads must be JSON objects no larger than 64 KiB.

Do not save National IDs, government credentials, official SSC account data, or sensitive government records. The selected SOCIVA role is a service-persona preference, not proof of a person's legal status with the SSC.

## Current application status

- The Account page stores the selected role locally on the current device to tailor service links.
- The React app does not yet import a Supabase client or read/write cloud records.
- No Supabase project has been connected or configured for this repository.
- Therefore signup, login, email confirmation, password reset, and cloud persistence are **not active** yet.
