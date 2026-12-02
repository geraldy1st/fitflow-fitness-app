drop policy if exists "Users read their own profile avatar" on storage.objects;
create policy "Users read their own profile avatar"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'profile-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );