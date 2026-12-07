-- One row per signed-in user. Sign-in runs on Clerk, so `id` is the Clerk user id (like "user_2abc...").
-- The site creates the row the first time someone signs in (auto-profile) and keeps name, email and
-- picture up to date. `role` is only ever changed here in Supabase, e.g.:
--   update public.profiles set role = 'admin' where email = 'you@example.com';
create table if not exists public.profiles (
  id         text primary key check (char_length(id) between 1 and 64),
  email      text check (email = lower(email) and char_length(email) <= 254),
  first_name text check (char_length(first_name) <= 80),
  last_name  text check (char_length(last_name) <= 80),
  avatar_url text check (char_length(avatar_url) <= 1000),
  role       text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Private: no policies, so only the site's server (secret key) can read or write profiles.
alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select, insert, update on public.profiles to service_role;
