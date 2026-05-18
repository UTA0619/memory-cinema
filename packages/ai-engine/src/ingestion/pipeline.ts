/* eslint-disable */
import type { SupabaseClient } from '@supabase/supabase-js'
import type { CreateMemoryRequest, IngestionResult } from './schema'

export interface IngestionDependencies {
  supabase: SupabaseClient
  userId: string
  /** If true, run emotion classification synchronously before returning */
  syncEnrich?: boolean
}

/**
 * Persists a multi-modal memory submission to the database.
 * Audio/video transcription and image analysis are queued as background jobs.
 */
export async function ingestMemory(
  request: CreateMemoryRequest,
  deps: IngestionDependencies,
): Promise<IngestionResult> {
  const { supabase, userId, syncEnrich = false } = deps

  // Derive a title from the first text input if not provided
  const title =
    request.title ??
    request.inputs.find((i) => i.type === 'text')?.content.slice(0, 80) ??
    'Untitled Memory'

  const { data: memory, error } = await supabase
    .from('memories')
    .insert({
      user_id: userId,
      title,
      content: extractTextContent(request.inputs),
      occurred_at: request.occurredAt ?? new Date().toISOString(),
      tags: request.tags,
      privacy: request.privacy,
      raw_inputs: request.inputs as unknown as Record<string, unknown>[],
      status: 'pending',
    })
    .select('id')
    .single()

  if (error ?? !memory) {
    throw new Error(`Failed to persist memory: ${error?.message ?? 'unknown error'}`)
  }

  const pendingJobs: string[] = []

  // Queue background enrichment jobs for non-text inputs
  for (const input of request.inputs) {
    if (input.type === 'audio') {
      pendingJobs.push(`transcribe:${input.storageKey}`)
    } else if (input.type === 'video') {
      pendingJobs.push(`video-analyze:${input.storageKey}`)
    } else if (input.type === 'image') {
      pendingJobs.push(`image-analyze:${input.storageKey}`)
    }
  }

  pendingJobs.push(`emotion-classify:${memory.id}`)
  pendingJobs.push(`scene-decompose:${memory.id}`)

  if (syncEnrich) {
    // Lazy-import to avoid loading OpenAI SDK unless needed
    const { classifyEmotion } = await import('../emotion/classifier')
    const emotions = await classifyEmotion(extractTextContent(request.inputs))
    await supabase
      .from('memories')
      .update({ primary_emotion: emotions[0] ?? null, status: 'processing' })
      .eq('id', memory.id)

    return {
      memoryId: memory.id,
      enriched: true,
      emotions,
      pendingJobs,
    }
  }

  return {
    memoryId: memory.id,
    enriched: false,
    emotions: [],
    pendingJobs,
  }
}

function extractTextContent(inputs: CreateMemoryRequest['inputs']): string {
  return inputs
    .filter((i) => i.type === 'text')
    .map((i) => i.content)
    .join('\n\n')
}
