-- English Talks: club members (the people who joined), for the member area /area.
-- Run once in Supabase → SQL Editor. Until it runs, the Studio shows how to do it and nothing else breaks.
create table if not exists members (
  id text primary key,
  email text not null unique,
  updated_at timestamptz not null default now(),
  doc jsonb not null
);
alter table members enable row level security; -- no policies: only the server (service role) reads and writes
