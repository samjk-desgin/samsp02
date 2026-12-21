# SOCIVA admin and contact setup

This migration creates the protected admin-role registry and the contact-message inbox.

## 1. Apply the migration

In Supabase Dashboard → SQL Editor, run `supabase/admin_contact_foundation.sql`.

## 2. Promote the existing owner account

First, confirm the exact email used by the owner to sign in to SOCIVA in Authentication → Users. Do not create a second account if that account already exists.

In the SQL Editor, find the account UUID using the confirmed email (replace the example value locally; do not commit the real email):

```sql
select id, email
from auth.users
where lower(email) = lower('OWNER_LOGIN_EMAIL')
limit 2;
```

Verify the returned account is the owner's existing account. Then grant admin using that UUID:

```sql
insert into public.user_roles (user_id, role)
values ('OWNER_AUTH_USER_UUID', 'admin')
on conflict (user_id, role) do nothing;
```

Never put a service-role key, password, or private owner email in frontend code or Git.

## 3. Contact message delivery

The migration stores submitted messages in `public.contact_messages`. Anonymous visitors can submit; only authenticated users with the protected admin role can read or update messages. It does not send email by itself.

For email notifications, configure a server-side Supabase Edge Function or trusted backend with an email provider. Store provider credentials and recipient address as server-side secrets, never as `VITE_*` variables. Until that integration is configured and tested, do not advertise email notifications as active.
