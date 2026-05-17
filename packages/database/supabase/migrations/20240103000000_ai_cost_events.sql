-- AI cost events table for per-user cost tracking
create table if not exists public.ai_cost_events (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.users(id) on delete cascade,
  memory_id   uuid references public.memories(id) on delete set null,
  render_job_id uuid references public.render_jobs(id) on delete set null,
  service     text not null check (service in ('openai', 'replicate', 'elevenlabs')),
  model       text not null,
  operation   text not null,
  input_units  numeric(12,2) not null default 0,
  output_units numeric(12,2) not null default 0,
  cost_usd    numeric(10,6) not null,
  created_at  timestamptz not null default now()
);

-- Row Level Security — users see only their own cost events; admin can see all
alter table public.ai_cost_events enable row level security;

create policy "Users can view their own cost events"
  on public.ai_cost_events for select
  using (auth.uid() = user_id);

-- Service role can insert (events are written server-side)
create policy "Service role can insert cost events"
  on public.ai_cost_events for insert
  with check (true);

-- Index for per-user monthly cost aggregation
create index if not exists ai_cost_events_user_created_idx
  on public.ai_cost_events (user_id, created_at desc);

-- View: monthly cost summary per user
create or replace view public.user_monthly_costs as
  select
    user_id,
    date_trunc('month', created_at) as month,
    service,
    sum(cost_usd) as total_usd,
    count(*) as event_count
  from public.ai_cost_events
  group by user_id, date_trunc('month', created_at), service;
