-- SOCIVA private profile-photo storage.
-- Safe to run more than once: creates/updates only the dedicated bucket and its own policies.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'sociva-avatars',
  'sociva-avatars',
  false,
  3145728,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = false,
    file_size_limit = 3145728,
    allowed_mime_types = excluded.allowed_mime_types;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and policyname = 'SOCIVA users can read their own avatars'
  ) then
    create policy "SOCIVA users can read their own avatars"
      on storage.objects for select to authenticated
      using (bucket_id = 'sociva-avatars' and (storage.foldername(name))[1] = auth.uid()::text);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and policyname = 'SOCIVA users can upload their own avatars'
  ) then
    create policy "SOCIVA users can upload their own avatars"
      on storage.objects for insert to authenticated
      with check (bucket_id = 'sociva-avatars' and (storage.foldername(name))[1] = auth.uid()::text);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and policyname = 'SOCIVA users can update their own avatars'
  ) then
    create policy "SOCIVA users can update their own avatars"
      on storage.objects for update to authenticated
      using (bucket_id = 'sociva-avatars' and (storage.foldername(name))[1] = auth.uid()::text)
      with check (bucket_id = 'sociva-avatars' and (storage.foldername(name))[1] = auth.uid()::text);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and policyname = 'SOCIVA users can delete their own avatars'
  ) then
    create policy "SOCIVA users can delete their own avatars"
      on storage.objects for delete to authenticated
      using (bucket_id = 'sociva-avatars' and (storage.foldername(name))[1] = auth.uid()::text);
  end if;
end
$$;
