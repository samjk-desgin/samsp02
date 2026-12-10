-- SOCIVA profile lifecycle triggers.
-- Run after supabase/profiles.sql in the Supabase SQL Editor.
-- This migration does not enable client authentication by itself.

create or replace function public.handle_new_sociva_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  insert into public.profiles (id, display_name, user_role)
  values (
    new.id,
    nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'display_name'), ''),
    case
      when new.raw_user_meta_data ->> 'user_role' in (
        'employee',
        'retiree',
        'voluntary_subscriber'
      ) then new.raw_user_meta_data ->> 'user_role'
      else null
    end
  )
  on conflict (id) do nothing;

  return new;
end;
$function$;

revoke all on function public.handle_new_sociva_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_sociva_user();

create or replace function public.set_sociva_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $function$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$function$;

revoke all on function public.set_sociva_updated_at() from public, anon, authenticated;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row
  execute function public.set_sociva_updated_at();

drop trigger if exists set_saved_items_updated_at on public.saved_items;
create trigger set_saved_items_updated_at
  before update on public.saved_items
  for each row
  execute function public.set_sociva_updated_at();
