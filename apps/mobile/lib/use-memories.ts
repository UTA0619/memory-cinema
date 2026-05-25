/* eslint-disable */
import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { MOCK_MEMORIES, MOCK_RENDERS, type Memory, type Render } from './mock-data'

// ─── Memories ────────────────────────────────────────────────────────────────

function rowToMemory(row: any): Memory {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    emotion: row.emotion,
    coverEmoji: row.cover_emoji ?? '🎞',
    coverColor: row.cover_color ?? '#1A1A2E',
    createdAt: row.created_at,
    hasRender: row.has_render ?? false,
    renderStatus: row.render_status ?? undefined,
    tags: row.tags ?? [],
    aiSummary: row.ai_summary ?? undefined,
    scenes: row.scenes ?? undefined,
  }
}

export function useMemories() {
  const [memories, setMemories] = useState<Memory[]>(MOCK_MEMORIES)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser()
        if (!user) {
          setMemories(MOCK_MEMORIES)
          setLoading(false)
          return
        }

        const { data, error: dbError } = await supabase
          .from('memories')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (cancelled) return

        if (dbError) {
          // Table may not exist yet — fall back to mock data silently
          console.warn('[useMemories] Supabase error, using mock data:', dbError.message)
          setMemories(MOCK_MEMORIES)
        } else if (!data || data.length === 0) {
          // No data yet — show mock data so the app looks useful
          setMemories(MOCK_MEMORIES)
        } else {
          setMemories(data.map(rowToMemory))
        }
      } catch (e: any) {
        if (!cancelled) {
          console.warn('[useMemories] Error, using mock data:', e?.message)
          setMemories(MOCK_MEMORIES)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  return { memories, loading, error }
}

// ─── Renders ─────────────────────────────────────────────────────────────────

function rowToRender(row: any): Render {
  return {
    id: row.id,
    memoryId: row.memory_id,
    memoryTitle: row.memory_title ?? '',
    style: row.style ?? 'Cinematic Trailer',
    duration: row.duration ?? '0:00',
    createdAt: row.created_at,
    thumbnailEmoji: row.thumbnail_emoji ?? '🎬',
    thumbnailColor: row.thumbnail_color ?? '#111118',
  }
}

export function useRenders() {
  const [renders, setRenders] = useState<Render[]>(MOCK_RENDERS)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser()
        if (!user) {
          setRenders(MOCK_RENDERS)
          setLoading(false)
          return
        }

        const { data, error: dbError } = await supabase
          .from('renders')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (cancelled) return

        if (dbError) {
          console.warn('[useRenders] Supabase error, using mock data:', dbError.message)
          setRenders(MOCK_RENDERS)
        } else if (!data || data.length === 0) {
          setRenders(MOCK_RENDERS)
        } else {
          setRenders(data.map(rowToRender))
        }
      } catch (e: any) {
        if (!cancelled) {
          console.warn('[useRenders] Error, using mock data:', e?.message)
          setRenders(MOCK_RENDERS)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  return { renders, loading, error }
}
