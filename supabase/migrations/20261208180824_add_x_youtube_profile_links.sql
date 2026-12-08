-- More social links on public profiles: X (Twitter) and YouTube handles, without the @.
alter table public.profiles
  add column if not exists x       text check (x ~ '^[A-Za-z0-9_]{1,15}$'),
  add column if not exists youtube text check (youtube ~ '^[A-Za-z0-9._-]{3,30}$');
