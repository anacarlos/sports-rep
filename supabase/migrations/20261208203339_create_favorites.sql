-- Favourite products: one row per person and product.
create table if not exists public.favorites (
  profile_id text not null references public.profiles(id) on delete cascade,
  product_slug text not null check (char_length(product_slug) between 1 and 80),
  created_at timestamptz not null default now(),
  primary key (profile_id, product_slug)
);
alter table public.favorites enable row level security;
revoke all on public.favorites from anon, authenticated;
grant select, insert, delete on public.favorites to service_role;
