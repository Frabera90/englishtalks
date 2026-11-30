-- English Talks Studio — initial schema.
-- Run in the Supabase SQL editor (or `supabase db push`).

create table if not exists public.topics (
  id          text primary key,
  area        text not null check (area in ('work', 'design', 'culture')),
  week        text not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  doc         jsonb not null            -- full Topic document (brief, learning, social, qc)
);
create index if not exists topics_week_idx on public.topics (week);
create index if not exists topics_created_idx on public.topics (created_at desc);

create table if not exists public.calendar (
  id          text primary key,
  topic_id    text references public.topics (id) on delete cascade,
  channel     text not null check (channel in ('linkedin', 'instagram_carousel', 'instagram_reel', 'newsletter')),
  title       text not null,
  publish_at  timestamptz not null,
  status      text not null default 'scheduled'
              check (status in ('draft', 'scheduled', 'blocked', 'published', 'failed')),
  note        text,
  external_id text
);
create index if not exists calendar_publish_idx on public.calendar (publish_at);

-- The Studio talks to these tables only from the server with the service role key.
-- Row level security on, no public policies: the anon key cannot read or write them.
alter table public.topics enable row level security;
alter table public.calendar enable row level security;

-- Audio files (podcast, reel voices).
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;
