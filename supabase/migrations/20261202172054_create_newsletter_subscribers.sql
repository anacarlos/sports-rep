create table if not exists public.newsletter_subscribers (
  id         uuid primary key default gen_random_uuid(),
  first_name text not null check (char_length(first_name) between 1 and 40),
  last_name  text not null check (char_length(last_name) between 1 and 40),
  email      text not null unique check (email = lower(email) and char_length(email) <= 254),
  created_at timestamptz not null default now()
);

-- Private: no policies, so only the site's server (secret key) can read or add sign-ups.
alter table public.newsletter_subscribers enable row level security;
revoke all on public.newsletter_subscribers from anon, authenticated;
grant select, insert on public.newsletter_subscribers to service_role;
