-- Links a profile to its Podium Pro subscription in Stripe. Card details stay with Stripe; these are only ids.
-- `tier` stays the thing the site checks. The server keeps it in step with Stripe (see lib/subscription.ts).
alter table public.profiles
  add column stripe_customer_id text unique check (stripe_customer_id ~ '^cus_\w{1,80}$'),
  add column stripe_subscription_id text unique check (stripe_subscription_id ~ '^sub_\w{1,80}$'),
  -- Set when someone has cancelled but paid until this date. After it passes, they count as free.
  add column pro_ends_at timestamptz;
