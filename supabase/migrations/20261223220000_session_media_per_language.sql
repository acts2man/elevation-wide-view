-- Spanish and German video, audio and graphics for a session. The columns without a suffix hold the English version,
-- which members also get when their own language has not been added yet.
alter table public.session_media
  add column if not exists video_url_es text,
  add column if not exists video_url_de text,
  add column if not exists audio_url_es text,
  add column if not exists audio_url_de text,
  add column if not exists audio_name_es text,
  add column if not exists audio_name_de text,
  add column if not exists image_url_es text,
  add column if not exists image_url_de text;

-- Every file address a session uses. Add new media columns here, so deleting a session or study removes their files.
create or replace function public.session_media_urls(m public.session_media)
returns text[] language sql immutable set search_path = '' as $$
  select array_remove(array[
    m.video_url, m.video_url_es, m.video_url_de,
    m.audio_url, m.audio_url_es, m.audio_url_de,
    m.image_url, m.image_url_es, m.image_url_de], null);
$$;
revoke all on function public.session_media_urls(public.session_media) from public, anon, authenticated;

-- Same as before, except that the files now come from session_media_urls.
create or replace function public.delete_session(p_course_id text, p_lesson_index integer, p_expected_count integer)
returns text[] language plpgsql security definer set search_path = '' as $$
declare
  v_count integer;
  v_urls text[];
begin
  if not public.is_admin(auth.uid()) then
    raise exception 'Only administrators can delete sessions' using errcode = '42501';
  end if;
  select lesson_count into v_count from public.courses where id = p_course_id for update;
  -- The caller's list is out of date, so its position may now belong to a different lesson.
  if v_count is null or v_count is distinct from p_expected_count or p_lesson_index is null
     or p_lesson_index < 0 or p_lesson_index >= v_count then
    raise exception 'This study has changed' using errcode = 'P0001', hint = 'stale';
  end if;

  select public.session_media_urls(m) into v_urls
    from public.session_media m where m.course_id = p_course_id and m.lesson_index = p_lesson_index;
  delete from public.session_media where course_id = p_course_id and lesson_index = p_lesson_index;
  delete from public.member_progress where course_id = p_course_id and lesson_index = p_lesson_index;
  delete from public.member_notes where course_id = p_course_id and lesson_index = p_lesson_index;

  -- Two steps through negative numbers: lesson_index is part of each primary key, which is checked row by row.
  update public.session_media set lesson_index = -lesson_index where course_id = p_course_id and lesson_index > p_lesson_index;
  update public.session_media set lesson_index = -lesson_index - 1 where course_id = p_course_id and lesson_index < 0;
  update public.member_progress set lesson_index = -lesson_index where course_id = p_course_id and lesson_index > p_lesson_index;
  update public.member_progress set lesson_index = -lesson_index - 1 where course_id = p_course_id and lesson_index < 0;
  update public.member_notes set lesson_index = -lesson_index where course_id = p_course_id and lesson_index > p_lesson_index;
  update public.member_notes set lesson_index = -lesson_index - 1 where course_id = p_course_id and lesson_index < 0;

  update public.courses set lesson_count = v_count - 1, updated_at = now() where id = p_course_id;

  return array(
    select distinct u from unnest(v_urls) u
    where not exists (select 1 from public.session_media m where u = any(public.session_media_urls(m))));
end;
$$;

create or replace function public.delete_study(p_course_id text)
returns text[] language plpgsql security definer set search_path = '' as $$
declare
  v_urls text[];
begin
  if not public.is_admin(auth.uid()) then
    raise exception 'Only administrators can delete studies' using errcode = '42501';
  end if;
  perform 1 from public.courses where id = p_course_id for update;
  select array_agg(u) into v_urls
    from public.session_media m, unnest(public.session_media_urls(m)) u
    where m.course_id = p_course_id;
  delete from public.session_media where course_id = p_course_id;
  delete from public.member_progress where course_id = p_course_id;
  delete from public.member_notes where course_id = p_course_id;
  delete from public.courses where id = p_course_id;

  return array(
    select distinct u from unnest(v_urls) u
    where not exists (select 1 from public.session_media m where u = any(public.session_media_urls(m))));
end;
$$;
