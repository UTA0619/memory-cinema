-- Enable required extensions
create extension if not exists "uuid-ossp";
create extension if not exists "vector";
create extension if not exists "pg_trgm";

-- ============================================================
-- ENUMS
-- ============================================================

create type emotion_type as enum (
  'joy', 'melancholy', 'nostalgia', 'anticipation', 'grief', 'wonder', 'love'
);

create type privacy_level as enum ('public', 'friends', 'private');

create type cinematic_style as enum (
  'vintage', 'noir', 'epic', 'documentary', 'dreamlike', 'thriller', 'romance', 'comedy'
);

create type render_format as enum (
  'movie_trailer', 'documentary', 'emotional_timeline', 'future_memory'
);

create type render_job_status as enum (
  'queued', 'processing', 'completed', 'failed', 'cancelled'
);

create type subscription_tier as enum ('free', 'plus', 'pro');

create type subscription_status as enum (
  'active', 'past_due', 'cancelled', 'trialing', 'paused'
);

-- ============================================================
-- USERS (extends auth.users)
-- ============================================================

create table public.users (
  id             uuid primary key references auth.users(id) on delete cascade,
  email          text not null,
  display_name   text,
  avatar_url     text,
  subscription_tier subscription_tier not null default 'free',
  onboarding_completed_at timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

comment on table public.users is 'User profiles extending Supabase auth.users';

-- ============================================================
-- MEMORIES
-- ============================================================

create table public.memories (
  id             uuid primary key default uuid_generate_v4(),
  user_id        uuid not null references public.users(id) on delete cascade,
  title          text not null,
  content        text not null,
  memory_date    date,
  location       text,
  privacy_level  privacy_level not null default 'private',
  dominant_emotion emotion_type,
  emotion_scores jsonb,
  emotion_confidence numeric(4,3),
  embedding      vector(1536),
  tags           text[] not null default '{}',
  is_future_memory boolean not null default false,
  future_unlock_at timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index memories_user_id_idx on public.memories(user_id);
create index memories_memory_date_idx on public.memories(memory_date);
create index memories_dominant_emotion_idx on public.memories(dominant_emotion);
create index memories_embedding_idx on public.memories using ivfflat (embedding vector_cosine_ops) with (lists = 100);
create index memories_tags_idx on public.memories using gin(tags);

comment on table public.memories is 'User memory records with AI emotion analysis';

-- ============================================================
-- SCENES (child of memories)
-- ============================================================

create table public.scenes (
  id                   uuid primary key default uuid_generate_v4(),
  memory_id            uuid not null references public.memories(id) on delete cascade,
  user_id              uuid not null references public.users(id) on delete cascade,
  scene_order          smallint not null,
  visual_description   text not null,
  emotional_beat       emotion_type not null,
  camera_angle         text not null,
  color_palette        text[] not null,
  music_mood           text not null,
  duration_seconds     smallint not null,
  generated_image_url  text,
  image_prompt         text,
  created_at           timestamptz not null default now()
);

create index scenes_memory_id_idx on public.scenes(memory_id);
create index scenes_user_id_idx on public.scenes(user_id);

comment on table public.scenes is 'Cinematic scene decomposition of a memory';

-- ============================================================
-- RENDER JOBS
-- ============================================================

create table public.render_jobs (
  id             uuid primary key default uuid_generate_v4(),
  memory_id      uuid not null references public.memories(id) on delete cascade,
  user_id        uuid not null references public.users(id) on delete cascade,
  status         render_job_status not null default 'queued',
  format         render_format not null,
  style          cinematic_style not null default 'epic',
  output_url     text,
  thumbnail_url  text,
  duration_seconds smallint,
  file_size_bytes bigint,
  error_message  text,
  progress_pct   smallint not null default 0,
  started_at     timestamptz,
  completed_at   timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index render_jobs_user_id_idx on public.render_jobs(user_id);
create index render_jobs_memory_id_idx on public.render_jobs(memory_id);
create index render_jobs_status_idx on public.render_jobs(status);

comment on table public.render_jobs is 'Video render job queue with status tracking';

-- ============================================================
-- SUBSCRIPTIONS
-- ============================================================

create table public.subscriptions (
  id                    uuid primary key default uuid_generate_v4(),
  user_id               uuid not null references public.users(id) on delete cascade,
  tier                  subscription_tier not null,
  status                subscription_status not null,
  stripe_customer_id    text unique,
  stripe_subscription_id text unique,
  current_period_start  timestamptz,
  current_period_end    timestamptz,
  cancel_at_period_end  boolean not null default false,
  cancelled_at          timestamptz,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create index subscriptions_user_id_idx on public.subscriptions(user_id);
create index subscriptions_stripe_customer_id_idx on public.subscriptions(stripe_customer_id);

comment on table public.subscriptions is 'Stripe subscription state per user';

-- ============================================================
-- SHARE LINKS
-- ============================================================

create table public.share_links (
  id          uuid primary key default uuid_generate_v4(),
  render_job_id uuid not null references public.render_jobs(id) on delete cascade,
  user_id     uuid not null references public.users(id) on delete cascade,
  slug        text not null unique,
  view_count  integer not null default 0,
  expires_at  timestamptz,
  created_at  timestamptz not null default now()
);

create index share_links_render_job_id_idx on public.share_links(render_job_id);
create index share_links_slug_idx on public.share_links(slug);

comment on table public.share_links is 'Public shareable links for rendered videos';

-- ============================================================
-- AUDIT LOG
-- ============================================================

create table public.audit_logs (
  id          bigserial primary key,
  user_id     uuid references public.users(id) on delete set null,
  action      text not null,
  table_name  text not null,
  record_id   uuid,
  metadata    jsonb,
  ip_address  inet,
  created_at  timestamptz not null default now()
);

create index audit_logs_user_id_idx on public.audit_logs(user_id);
create index audit_logs_created_at_idx on public.audit_logs(created_at desc);

comment on table public.audit_logs is 'Data access audit trail for compliance';

-- ============================================================
-- UPDATED_AT TRIGGER
-- ============================================================

create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger users_updated_at
  before update on public.users
  for each row execute function public.handle_updated_at();

create trigger memories_updated_at
  before update on public.memories
  for each row execute function public.handle_updated_at();

create trigger render_jobs_updated_at
  before update on public.render_jobs
  for each row execute function public.handle_updated_at();

create trigger subscriptions_updated_at
  before update on public.subscriptions
  for each row execute function public.handle_updated_at();

-- ============================================================
-- NEW USER HANDLER (auto-create profile on signup)
-- ============================================================

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.users (id, email, display_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

-- Enable RLS on all tables
alter table public.users enable row level security;
alter table public.memories enable row level security;
alter table public.scenes enable row level security;
alter table public.render_jobs enable row level security;
alter table public.subscriptions enable row level security;
alter table public.share_links enable row level security;
alter table public.audit_logs enable row level security;

-- USERS policies
create policy "users_select_own"
  on public.users for select
  using (auth.uid() = id);

create policy "users_update_own"
  on public.users for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- MEMORIES policies
create policy "memories_select_own"
  on public.memories for select
  using (auth.uid() = user_id);

create policy "memories_select_public"
  on public.memories for select
  using (privacy_level = 'public');

create policy "memories_insert_own"
  on public.memories for insert
  with check (auth.uid() = user_id);

create policy "memories_update_own"
  on public.memories for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "memories_delete_own"
  on public.memories for delete
  using (auth.uid() = user_id);

-- SCENES policies
create policy "scenes_select_own"
  on public.scenes for select
  using (auth.uid() = user_id);

create policy "scenes_insert_own"
  on public.scenes for insert
  with check (auth.uid() = user_id);

create policy "scenes_update_own"
  on public.scenes for update
  using (auth.uid() = user_id);

create policy "scenes_delete_own"
  on public.scenes for delete
  using (auth.uid() = user_id);

-- RENDER JOBS policies
create policy "render_jobs_select_own"
  on public.render_jobs for select
  using (auth.uid() = user_id);

create policy "render_jobs_insert_own"
  on public.render_jobs for insert
  with check (auth.uid() = user_id);

create policy "render_jobs_update_own"
  on public.render_jobs for update
  using (auth.uid() = user_id);

-- SUBSCRIPTIONS policies
create policy "subscriptions_select_own"
  on public.subscriptions for select
  using (auth.uid() = user_id);

-- SHARE LINKS policies (readable by anyone for public videos)
create policy "share_links_select_all"
  on public.share_links for select
  using (true);

create policy "share_links_insert_own"
  on public.share_links for insert
  with check (auth.uid() = user_id);

create policy "share_links_delete_own"
  on public.share_links for delete
  using (auth.uid() = user_id);

-- AUDIT LOGS — service role only (no user-facing policies)
create policy "audit_logs_no_access"
  on public.audit_logs for all
  using (false);
