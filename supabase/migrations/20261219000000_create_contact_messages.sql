-- Messages sent from the public contact form. All writes go through the
-- send-contact-message edge function (service role); there is deliberately no public policy.
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 254),
  topic text not null default 'general',
  message text not null check (char_length(message) between 5 and 5000),
  language text not null default 'en',
  created_at timestamptz not null default now()
);
create index if not exists contact_messages_email_created_idx on public.contact_messages (email, created_at desc);
alter table public.contact_messages enable row level security;
revoke all on public.contact_messages from anon, authenticated;
grant all on public.contact_messages to service_role;
