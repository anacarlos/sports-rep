-- Practice orders paid through Stripe Checkout (test mode only).
-- No names, emails, addresses or card details: Stripe keeps those. One row per Stripe session,
-- so the thank-you page and Stripe's webhook can both record an order without doubling it.
create table public.orders (
  session_id  text primary key check (session_id like 'cs_%' and char_length(session_id) <= 255),
  user_id     text check (char_length(user_id) <= 100), -- Clerk id, only when signed in
  items       jsonb not null check (jsonb_typeof(items) = 'array'),
  total_pence integer not null check (total_pence >= 0),
  currency    text not null default 'gbp' check (char_length(currency) = 3),
  paid_at     timestamptz not null,
  created_at  timestamptz not null default now()
);
create index orders_user_id_idx on public.orders (user_id, paid_at desc);

-- Private: no policies, so only the site's server (secret key) can read or add orders.
alter table public.orders enable row level security;
revoke all on public.orders from anon, authenticated;
grant select, insert, update, delete on public.orders to service_role;
