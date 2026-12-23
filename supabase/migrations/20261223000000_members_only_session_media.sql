-- Lessons are for signed-in members. Deploy the site version that uses temporary links (lib/supabase/media.ts)
-- BEFORE running this: older versions load files from their public address, which stops working here.

-- Session titles, descriptions and media addresses: signed-in accounts only.
drop policy if exists "session_media public read" on public.session_media;
drop policy if exists "session_media members read" on public.session_media;
create policy "session_media members read" on public.session_media
  for select to authenticated using (true);

-- Video, audio and graphics: private bucket, readable (and so linkable) by signed-in accounts only.
update storage.buckets set public = false where id = 'session-media';
drop policy if exists "session-media public read" on storage.objects;
drop policy if exists "session-media members read" on storage.objects;
create policy "session-media members read" on storage.objects
  for select to authenticated using (bucket_id = 'session-media');
