/* eslint-disable */
import OpenAI from 'openai'

let _client: OpenAI | null = null
function getClient(): OpenAI {
  if (!_client) _client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  return _client
}

/** Generates a 1536-dimensional embedding for the given text using text-embedding-3-small. */
export async function generateEmbedding(text: string): Promise<number[]> {
  const client = getClient()
  const response = await client.embeddings.create({
    model: 'text-embedding-3-small',
    input: text.slice(0, 8000),
    encoding_format: 'float',
  })
  const embedding = response.data[0]?.embedding
  if (!embedding) throw new Error('Empty embedding response')
  return embedding
}

export interface DuplicateCandidate {
  memoryId: string
  similarity: number
  title: string
}

/**
 * Finds memories similar to the given embedding using pgvector cosine similarity.
 * Returns candidates above the similarity threshold, excluding the source memory.
 */
export async function findSimilarMemories(
  embedding: number[],
  userId: string,
  supabase: {
    rpc: (fn: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }>
  },
  options: { threshold?: number; limit?: number; excludeMemoryId?: string } = {},
): Promise<DuplicateCandidate[]> {
  const { threshold = 0.92, limit = 5, excludeMemoryId } = options

  const { data, error } = await supabase.rpc('find_similar_memories', {
    query_embedding: embedding,
    user_id_param: userId,
    similarity_threshold: threshold,
    match_count: limit,
    exclude_memory_id: excludeMemoryId ?? null,
  })

  if (error) throw new Error(`pgvector search failed: ${String(error)}`)

  return (data as Array<{ id: string; similarity: number; title: string }>).map((row) => ({
    memoryId: row.id,
    similarity: row.similarity,
    title: row.title,
  }))
}

/**
 * Checks if a memory is a near-duplicate of existing memories.
 * Returns the most similar memory if similarity >= threshold.
 */
export async function detectDuplicate(
  content: string,
  userId: string,
  supabase: Parameters<typeof findSimilarMemories>[2],
  excludeMemoryId?: string,
): Promise<DuplicateCandidate | null> {
  const embedding = await generateEmbedding(content)
  const candidates = await findSimilarMemories(embedding, userId, supabase, {
    threshold: 0.92,
    limit: 1,
    excludeMemoryId,
  })
  return candidates[0] ?? null
}
