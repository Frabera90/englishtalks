-- Requests from the public site: seat requests and newsletter signups.
create table if not exists public.leads (
  id          text primary key,
  kind        text not null check (kind in ('session', 'newsletter')),
  email       text not null,
  created_at  timestamptz not null default now(),
  doc         jsonb not null
);
create index if not exists leads_created_idx on public.leads (created_at desc);
alter table public.leads enable row level security;
