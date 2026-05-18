-- Enable pgvector extension (if not already enabled)
create extension if not exists vector;

-- Add embedding column to memories table
alter table public.memories
  add column if not exists embedding vector(1536);

-- ivfflat index for approximate nearest-neighbor search (cosine similarity)
-- lists=100 is appropriate for ~1M rows; tune if dataset grows significantly
create index if not exists memories_embedding_ivfflat_idx
  on public.memories
  using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

-- RPC function for finding similar memories via pgvector cosine similarity
create or replace function public.find_similar_memories(
  query_embedding vector(1536),
  user_id_param uuid,
  similarity_threshold float default 0.92,
  match_count int default 5,
  exclude_memory_id uuid default null
)
returns table (
  id uuid,
  title text,
  similarity float
)
language sql
stable
security definer
set search_path = public
as $$
  select
    m.id,
    m.title,
    1 - (m.embedding <=> query_embedding) as similarity
  from public.memories m
  where
    m.user_id = user_id_param
    and m.embedding is not null
    and (exclude_memory_id is null or m.id != exclude_memory_id)
    and 1 - (m.embedding <=> query_embedding) >= similarity_threshold
  order by m.embedding <=> query_embedding
  limit match_count;
$$;

-- Grant execute to authenticated users (RLS on memories handles row-level access)
grant execute on function public.find_similar_memories to authenticated;
