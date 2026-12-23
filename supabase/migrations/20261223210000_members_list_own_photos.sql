-- Lets members list their own profile photos, which the site needs in order to delete an earlier photo
-- when a new one is uploaded or the photo is removed.
create policy "avatars: own select" on storage.objects
  for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
