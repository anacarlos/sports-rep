-- Podium reviews. Paste all of this into Supabase > SQL Editor and click Run.
-- Safe to run more than once: it never deletes or overwrites anything.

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

-- Keep the table private. With row level security on and no policies, the public keys can't
-- read or write it. Only the site's server, which holds the secret key, can.
alter table public.reviews enable row level security;
revoke all on public.reviews from anon, authenticated;
grant select, insert on public.reviews to service_role;

-- The demo reviews already on the site.
insert into public.reviews (id, target_type, target_slug, name, rating, body, fit, created_at) values
  ('seed-01', 'product', 'rest-day-crew', 'Hannah L.', 5, 'Exactly as described. The fit is generous without being baggy and it washes well.', 'true', '2026-11-19T10:20:00.000Z'),
  ('seed-02', 'product', 'stride-long-sleeve', 'Maya R.', 5, 'The first running top I own that I also wear to the café afterwards. Soft, never clingy, and it has survived a winter of early starts.', 'true', '2026-11-12T08:05:00.000Z'),
  ('seed-03', 'product', 'ridge-trail-shell', 'James O.', 5, 'Wore it for a wet long run and a dry afternoon after. Comfortable both times, which is rare.', 'true', '2026-11-06T17:40:00.000Z'),
  ('seed-04', 'event', 'ridgeline-trail-30k', 'Tom A.', 5, 'Beautifully organised. A quiet start, friendly marshals and proper food at the finish. Already signed up for next year.', null, '2026-11-03T19:15:00.000Z'),
  ('seed-05', 'product', 'contour-tight', 'Priya S.', 4, 'Fits perfectly and the waistband stays put on hill repeats. I would love one more colour option.', 'true', '2026-10-28T12:30:00.000Z'),
  ('seed-06', 'product', 'baseline-court-polo', 'Elif K.', 4, 'Lovely fabric and colour. Sizing runs slightly long in the body, so I went down one.', 'large', '2026-10-22T14:10:00.000Z'),
  ('seed-07', 'product', 'ease-short-5', 'Daniel F.', 5, 'Light enough to forget you''re wearing them, and the pocket really does hold a gel without bouncing.', 'true', '2026-10-15T07:45:00.000Z'),
  ('seed-08', 'product', 'cadence-cycling-jersey', 'Rosa M.', 5, 'The rear pockets are deep enough for a jacket and lunch. Stayed comfortable on a hot 120 km day.', 'small', '2026-10-09T18:00:00.000Z'),
  ('seed-09', 'event', 'coastal-half-marathon', 'Ben W.', 5, 'Sunrise over the pier at the start was worth the alarm. Pacers were spot on and the race village was calm.', null, '2026-10-02T11:25:00.000Z'),
  ('seed-10', 'product', 'tidal-swim-suit', 'Chloe D.', 4, 'Supportive and quick to dry. Took one swim to get used to the racer back, then forgot about it.', 'small', '2026-09-24T06:50:00.000Z'),
  ('seed-11', 'product', 'drift-packable-vest', 'Sam P.', 5, 'Packs into almost nothing and kept me warm on a drizzly fell walk. Lives in my running bag now.', 'true', '2026-09-17T16:35:00.000Z'),
  ('seed-12', 'event', 'dawn-open-water-mile', 'Nadia H.', 5, 'Felt safe the whole way with the kayaks close by. Breakfast on the dock afterwards was a lovely touch.', null, '2026-09-08T09:10:00.000Z'),
  ('seed-13', 'product', 'stride-long-sleeve', 'Owen J.', 5, 'Warm on frosty mornings without overheating once I''m moving. The thumb loops are a small thing that makes a difference.', 'true', '2026-08-30T07:20:00.000Z'),
  ('seed-14', 'event', 'grass-court-pro-am', 'Grace T.', 4, 'Playing with a touring pro was a highlight of my year. The day ran slightly late, but lunch on the lawn made up for it.', null, '2026-08-21T15:00:00.000Z'),
  ('seed-15', 'product', 'rally-pleated-skirt', 'Lucy A.', 5, 'The pleats really do hold, even after a sweaty doubles session. Ball pockets are just the right depth.', 'true', '2026-08-12T13:45:00.000Z'),
  ('seed-16', 'event', 'hill-and-coast-sportive', 'Marcus E.', 4, 'Beautiful lanes and well-stocked feed stations. A couple of junctions could use more marshals.', null, '2026-07-30T17:10:00.000Z')
on conflict (id) do nothing;

-- Shows how many reviews are in the table. The first run should say 16.
select count(*) as reviews from public.reviews;
