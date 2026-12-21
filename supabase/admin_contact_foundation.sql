-- SOCIVA admin access and contact inbox foundation.
-- Apply this migration in the Supabase SQL Editor.
-- Admin assignment is intentionally separate: after confirming the owner's
-- existing Auth account, run the one-time INSERT shown in the project setup notes.

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin')),
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

alter table public.user_roles enable row level security;

create or replace function public.has_role(required_role text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = (select auth.uid())
      and role = required_role
  );
$$;

revoke all on function public.has_role(text) from public;
grant execute on function public.has_role(text) to authenticated;
grant select on table public.user_roles to authenticated;

drop policy if exists "Admins can read user roles" on public.user_roles;
create policy "Admins can read user roles"
  on public.user_roles for select
  to authenticated
  using (public.has_role('admin'));

-- No client-side INSERT/UPDATE/DELETE policies are created for user_roles.
-- Grant or revoke admin only from the trusted Supabase SQL Editor.

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 100),
  email text not null check (char_length(trim(email)) between 3 and 254),
  subject text not null check (char_length(trim(subject)) between 2 and 160),
  message text not null check (char_length(trim(message)) between 10 and 5000),
  user_id uuid references auth.users(id) on delete set null,
  status text not null default 'new' check (status in ('new', 'read', 'closed')),
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

grant insert on table public.contact_messages to anon, authenticated;
grant select, update on table public.contact_messages to authenticated;

drop policy if exists "Anyone can submit contact messages" on public.contact_messages;
create policy "Anyone can submit contact messages"
  on public.contact_messages for insert
  to anon, authenticated
  with check (
    char_length(trim(name)) between 1 and 100
    and char_length(trim(email)) between 3 and 254
    and char_length(trim(subject)) between 2 and 160
    and char_length(trim(message)) between 10 and 5000
    and (user_id is null or user_id = (select auth.uid()))
    and status = 'new'
  );

drop policy if exists "Admins can read contact messages" on public.contact_messages;
create policy "Admins can read contact messages"
  on public.contact_messages for select
  to authenticated
  using (public.has_role('admin'));

drop policy if exists "Admins can update contact messages" on public.contact_messages;
create policy "Admins can update contact messages"
  on public.contact_messages for update
  to authenticated
  using (public.has_role('admin'))
  with check (public.has_role('admin'));

create index if not exists contact_messages_created_at_idx
  on public.contact_messages (created_at desc);

create index if not exists contact_messages_status_idx
  on public.contact_messages (status);
