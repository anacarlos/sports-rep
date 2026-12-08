-- Kits: a person's chosen Podium pieces, optionally for one event ("My Coastal Half kit").
-- Shown on their public profile. Products and events are referenced by their slug from the site's catalog.
create table if not exists public.kits (
  id            uuid primary key default gen_random_uuid(),
  profile_id    text not null references public.profiles(id) on delete cascade,
  title         text not null check (char_length(title) between 1 and 60),
  event_slug    text check (char_length(event_slug) <= 80),
  note          text check (char_length(note) <= 280),
  product_slugs text[] not null check (cardinality(product_slugs) between 1 and 12),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists kits_profile_id_idx on public.kits (profile_id, created_at desc);

-- Private: no policies, so only the site's server (secret key) can read or change kits.
alter table public.kits enable row level security;
revoke all on public.kits from anon, authenticated;
grant select, insert, update, delete on public.kits to service_role;
