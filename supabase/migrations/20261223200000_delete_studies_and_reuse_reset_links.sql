-- Deleting a lesson or a whole study from the admin studio, and keeping recent account-email links working.

-- Lessons are keyed by position, so deleting one moves every later lesson (and members' notes and progress on it) up
-- by one. That has to happen in a single transaction, and members' rows are not writable by administrators, so it runs
-- here. Both functions return the addresses of stored files nothing uses any more, for the caller to remove.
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

  select array[video_url, image_url, audio_url] into v_urls
    from public.session_media where course_id = p_course_id and lesson_index = p_lesson_index;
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
    where u is not null
      and not exists (select 1 from public.session_media m where u in (m.video_url, m.image_url, m.audio_url)));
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
    from public.session_media m, unnest(array[m.video_url, m.image_url, m.audio_url]) u
    where m.course_id = p_course_id and u is not null;
  delete from public.session_media where course_id = p_course_id;
  delete from public.member_progress where course_id = p_course_id;
  delete from public.member_notes where course_id = p_course_id;
  delete from public.courses where id = p_course_id;

  return array(
    select distinct u from unnest(v_urls) u
    where not exists (select 1 from public.session_media m where u in (m.video_url, m.image_url, m.audio_url)));
end;
$$;

revoke all on function public.delete_session(text, integer, integer) from public, anon;
revoke all on function public.delete_study(text) from public, anon;
grant execute on function public.delete_session(text, integer, integer) to authenticated;
grant execute on function public.delete_study(text) to authenticated;

-- Supabase keeps one reset link per account, so asking twice used to break the link in the first email. The
-- send-auth-email function uses this to send a recent, still unused link again. Links last an hour by default; only
-- those from the last 30 minutes are reused, so a resent link always has time left. Service role only.
create or replace function public.recent_recovery_token(p_email text)
returns text language sql stable security definer set search_path = '' as $$
  select u.recovery_token from auth.users u
  where u.email = lower(p_email) and not u.is_sso_user
    and u.recovery_token <> '' and u.recovery_sent_at > now() - interval '30 minutes'
  limit 1;
$$;
revoke all on function public.recent_recovery_token(text) from public, anon, authenticated;
grant execute on function public.recent_recovery_token(text) to service_role;
