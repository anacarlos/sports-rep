create table if not exists public.reviews (
  id          text primary key default gen_random_uuid()::text,
  target_type text not null check (target_type in ('product', 'event')),
  target_slug text not null,
  name        text not null check (char_length(name) between 1 and 60),
  rating      smallint not null check (rating between 1 and 5),
  body        text not null check (char_length(body) between 1 and 1000),
  fit         text check (fit in ('small', 'true', 'large')),
  created_at  timestamptz not null default now()
);

create index if not exists reviews_created_at_idx on public.reviews (created_at desc, id);

-- Private: no policies, so only the site's server (secret key) can read or add reviews.
alter table public.reviews enable row level security;
revoke all on public.reviews from anon, authenticated;
grant select, insert on public.reviews to service_role;
