-- English Talks: weekly packs of the programme (season × week × level).
create table if not exists week_packs (
  id text primary key,                 -- e.g. s1-w3-b2
  season text not null,
  week int not null,
  level text not null,
  updated_at timestamptz not null default now(),
  doc jsonb not null
);
create index if not exists week_packs_season_idx on week_packs (season, week);
alter table week_packs enable row level security; -- no policies: only the server (service role) reads and writes
