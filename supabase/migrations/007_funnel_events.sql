-- Funnel counters (11-12 Dec 2026): one row per step reached, anonymous (no name, no email).
-- Steps: visit (home), test_start, test_done (result shown), lead (email left), booked (first evening booked).
create table if not exists public.funnel_events (
  id          bigserial primary key,
  step        text not null check (step in ('visit', 'test_start', 'test_done', 'lead', 'booked')),
  source      text,
  session     text,
  created_at  timestamptz not null default now()
);
create index if not exists funnel_events_created_idx on public.funnel_events (created_at desc);
alter table public.funnel_events enable row level security;
