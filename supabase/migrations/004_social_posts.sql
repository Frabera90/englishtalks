-- English Talks: posts written by the content machine (Instagram and LinkedIn).
create table if not exists social_posts (
  id text primary key,
  week text not null,                  -- ISO week, e.g. 2026-W50
  updated_at timestamptz not null default now(),
  doc jsonb not null
);
create index if not exists social_posts_week_idx on social_posts (week);
alter table social_posts enable row level security; -- no policies: only the server (service role) reads and writes
