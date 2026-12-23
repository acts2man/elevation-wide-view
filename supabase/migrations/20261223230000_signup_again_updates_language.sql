-- Signing up a second time before confirming the email (for example to pick another language) only updates
-- auth.users, so the profile kept the first language and name. Copy the newest ones over until the email is confirmed.
create or replace function public.sync_unconfirmed_signup()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  lang text := new.raw_user_meta_data->>'language';
begin
  update public.profiles
     set language = case when lang in ('en','es','de') then lang else language end,
         full_name = coalesce(new.raw_user_meta_data->>'full_name', full_name)
   where id = new.id;
  return new;
end;
$$;
revoke execute on function public.sync_unconfirmed_signup() from public, anon, authenticated;

create or replace trigger on_unconfirmed_signup_updated
  after update of raw_user_meta_data on auth.users
  for each row
  when (new.email_confirmed_at is null and new.raw_user_meta_data is distinct from old.raw_user_meta_data)
  execute function public.sync_unconfirmed_signup();
