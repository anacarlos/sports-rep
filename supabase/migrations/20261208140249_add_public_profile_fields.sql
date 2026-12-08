-- Public profile fields. Each person fills these in themselves on /account;
-- the public page /u/<username> shows them when is_public is true.
alter table public.profiles
  add column if not exists username  text unique check (username ~ '^[a-z0-9_]{3,30}$'),
  add column if not exists bio       text check (char_length(bio) <= 280),
  add column if not exists location  text check (char_length(location) <= 60),
  add column if not exists sports    text[] not null default '{}' check (cardinality(sports) <= 6),
  add column if not exists website   text check (char_length(website) <= 200 and website ~ '^https?://'),
  add column if not exists instagram text check (instagram ~ '^[A-Za-z0-9._]{1,30}$'),
  add column if not exists tiktok    text check (tiktok ~ '^[A-Za-z0-9._]{2,24}$'),
  add column if not exists strava    text check (strava ~ '^[A-Za-z0-9_-]{1,40}$'),
  add column if not exists is_public boolean not null default true;
