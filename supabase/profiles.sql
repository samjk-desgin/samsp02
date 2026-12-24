-- SOCIVA user profile foundation for Supabase.
-- Run this in Supabase SQL Editor only after creating a project.
-- Never store National IDs, government passwords, or authentication secrets here.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  user_role text check (user_role in ('employee', 'retiree', 'voluntary_subscriber')),
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can create their own profile" on public.profiles;
create policy "Users can create their own profile"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

revoke all on public.profiles from anon, authenticated;
grant select, insert, update on public.profiles to authenticated;

comment on column public.profiles.phone is
  'Optional user-provided phone number; do not use for government or SSC identity verification.';

-- User-owned saved workspaces.
-- Store only user-entered planning inputs and illustrative outputs; never store
-- National IDs, government credentials, or official SSC account data.
create table if not exists public.saved_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_type text not null check (
    item_type in ('contribution_calculation', 'eligibility_check', 'retirement_scenario')
  ),
  title text not null check (char_length(title) between 1 and 120),
  payload jsonb not null check (
    jsonb_typeof(payload) = 'object'
    and octet_length(payload::text) <= 65536
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists saved_items_user_updated_idx
  on public.saved_items (user_id, updated_at desc);

alter table public.saved_items enable row level security;

drop policy if exists "Users can view their own saved items" on public.saved_items;
create policy "Users can view their own saved items"
  on public.saved_items for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own saved items" on public.saved_items;
create policy "Users can create their own saved items"
  on public.saved_items for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own saved items" on public.saved_items;
create policy "Users can update their own saved items"
  on public.saved_items for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own saved items" on public.saved_items;
create policy "Users can delete their own saved items"
  on public.saved_items for delete
  to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.saved_items from anon, authenticated;
grant select, insert, update, delete on public.saved_items to authenticated;

