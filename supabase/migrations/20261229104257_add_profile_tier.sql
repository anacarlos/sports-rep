-- Each person's plan, kept apart from `role`: role is what someone may manage (user or admin),
-- tier is what they pay for (free or pro). An admin can be on either. Everyone starts on free.
-- To change one by hand (or use /admin/users):
--   update public.profiles set tier = 'pro' where email = 'you@example.com';
alter table public.profiles
  add column tier text not null default 'free' check (tier in ('free', 'pro'));

-- Gives back one use of today's counter, for when the AI failed to answer: on the free plan one
-- failed reply would otherwise cost someone their only question of the day.
create or replace function public.ai_give_back(p_bucket text)
returns void
language sql
set search_path = ''
as $$
  update public.ai_usage set hits = hits - 1
    where bucket = p_bucket and hits > 0
      and window_start = to_timestamp(floor(extract(epoch from now()) / 86400) * 86400);
$$;

revoke execute on function public.ai_give_back(text) from public, anon, authenticated;
grant execute on function public.ai_give_back(text) to service_role;
