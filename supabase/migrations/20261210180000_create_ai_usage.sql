-- Fair use for the AI features (chat assistant and Kit Finder).
-- Counters are shared by every copy of the site, so limits hold on Vercel. Only the server
-- (with the secret key) uses these: row level security is on and there are no policies.

-- One row per counter and time window, e.g. ('chat:day:<hashed visitor>', today, 12).
-- Visitors are identified by a hash of their address that changes every day, never the address itself.
create table public.ai_usage (
  bucket text not null,
  window_start timestamptz not null,
  hits integer not null default 0,
  primary key (bucket, window_start)
);
alter table public.ai_usage enable row level security;
create index ai_usage_window_idx on public.ai_usage (window_start);

-- Kits built from exactly the same answers are reused for a day instead of asking Gemini again.
create table public.ai_kit_cache (
  answers_hash text primary key,
  kit jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.ai_kit_cache enable row level security;

-- Counts one use against several limits at once, all or nothing.
-- Returns 0 when allowed (every counter goes up by one), or the position (from 1) of the first
-- counter that's already full, in which case nothing is counted and a "denied" counter goes up.
create or replace function public.ai_take(p_buckets text[], p_windows integer[], p_limits integer[])
returns integer
language plpgsql
set search_path = ''
as $$
declare
  n integer := coalesce(array_length(p_buckets, 1), 0);
  starts timestamptz[] := '{}';
  used integer;
  day_start timestamptz := to_timestamp(floor(extract(epoch from now()) / 86400) * 86400);
begin
  if n = 0 or n <> coalesce(array_length(p_windows, 1), 0) or n <> coalesce(array_length(p_limits, 1), 0) then
    raise exception 'ai_take: buckets, windows and limits must be the same length';
  end if;

  for i in 1..n loop
    starts := starts || to_timestamp(floor(extract(epoch from now()) / p_windows[i]) * p_windows[i]);
    insert into public.ai_usage (bucket, window_start) values (p_buckets[i], starts[i]) on conflict do nothing;
  end loop;

  -- Lock the counters in a fixed order, so two requests at once can't both slip past a limit.
  perform 1 from public.ai_usage u
    join unnest(p_buckets, starts) as t(b, s) on u.bucket = t.b and u.window_start = t.s
    order by u.bucket, u.window_start
    for update of u;

  for i in 1..n loop
    select u.hits into used from public.ai_usage u where u.bucket = p_buckets[i] and u.window_start = starts[i];
    if used >= p_limits[i] then
      -- e.g. 'denied:chat:day' or 'denied:ai:day', for the admin page.
      insert into public.ai_usage (bucket, window_start, hits)
        values ('denied:' || split_part(p_buckets[i], ':', 1) || ':' || split_part(p_buckets[i], ':', 2), day_start, 1)
        on conflict (bucket, window_start) do update set hits = public.ai_usage.hits + 1;
      return i;
    end if;
  end loop;

  update public.ai_usage u set hits = u.hits + 1
    from unnest(p_buckets, starts) as t(b, s)
    where u.bucket = t.b and u.window_start = t.s;

  -- Now and then, clear out old counters and saved kits.
  if random() < 0.02 then
    delete from public.ai_usage where window_start < now() - interval '3 days';
    delete from public.ai_kit_cache where created_at < now() - interval '1 day';
  end if;
  return 0;
end;
$$;

revoke execute on function public.ai_take(text[], integer[], integer[]) from public, anon, authenticated;
grant execute on function public.ai_take(text[], integer[], integer[]) to service_role;
