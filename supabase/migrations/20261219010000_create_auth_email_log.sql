-- Throttle log for the send-auth-email edge function (service role only).
create table if not exists public.auth_email_log (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  action text not null,
  created_at timestamptz not null default now()
);
create index if not exists auth_email_log_email_created_idx on public.auth_email_log (email, created_at desc);
alter table public.auth_email_log enable row level security;
revoke all on public.auth_email_log from anon, authenticated;
grant all on public.auth_email_log to service_role;
