-- English Talks: Open Talks editable from the Studio (date, topic, tutor, call link, payment link).
-- Run once in Supabase → SQL Editor. On first use the Studio copies the dates written in the code.
create table if not exists open_talks (
  id text primary key,
  date text not null,                  -- local Italian time, e.g. 2026-12-17T19:00
  updated_at timestamptz not null default now(),
  doc jsonb not null
);
create index if not exists open_talks_date_idx on open_talks (date);
alter table open_talks enable row level security; -- no policies: only the server (service role) reads and writes
