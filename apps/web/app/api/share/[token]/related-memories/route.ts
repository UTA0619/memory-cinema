/* eslint-disable */
/**
 * GET /api/share/[token]/related-memories
 * Public endpoint — no auth required.
 * Returns up to 3 related memory creation prompts based on the share's event tags.
 * Used as a viral CTA to encourage anonymous viewers to create their own memories.
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import * as Sentry from '@sentry/nextjs'
import type { RelatedMemoryPrompt, RelatedMemoriesResponse } from '@memory-cinema/types/share'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

// Tag → emoji + prompt label mapping for CTA generation
const TAG_PROMPTS: Record<string, { emoji: string; label: (tag: string) => string }> = {
  birthday: { emoji: '🎂', label: (t) => `Capture your own ${t} memory` },
  wedding: { emoji: '💍', label: (t) => `Make your ${t} cinematic` },
  graduation: { emoji: '🎓', label: (t) => `Celebrate your ${t} story` },
  anniversary: { emoji: '❤️', label: (t) => `Relive your ${t} moments` },
  travel: { emoji: '✈️', label: (t) => `Turn your ${t} into a film` },
  holiday: { emoji: '🎄', label: (t) => `Create your ${t} memory cinema` },
  baby: { emoji: '👶', label: (t) => `Preserve your ${t} moments forever` },
  family: { emoji: '👨‍👩‍👧', label: (t) => `Make your ${t} memories cinematic` },
}

const DEFAULT_PROMPTS: RelatedMemoryPrompt[] = [
  {
    id: 'default-1',
    tag: 'memories',
    label: 'Turn your memories into a film',
    emoji: '🎬',
    ctaUrl: `${process.env.NEXT_PUBLIC_APP_URL ?? ''}/create`,
  },
  {
    id: 'default-2',
    tag: 'moments',
    label: 'Capture your special moments',
    emoji: '✨',
    ctaUrl: `${process.env.NEXT_PUBLIC_APP_URL ?? ''}/create`,
  },
  {
    id: 'default-3',
    tag: 'stories',
    label: 'Share your story cinematically',
    emoji: '🎞',
    ctaUrl: `${process.env.NEXT_PUBLIC_APP_URL ?? ''}/create`,
  },
]

function buildPromptFromTag(tag: string): RelatedMemoryPrompt {
  const normalised = tag.toLowerCase().trim()
  const mapping = TAG_PROMPTS[normalised] ?? {
    emoji: '🎬',
    label: (t: string) => `Create your ${t} memory`,
  }

  return {
    id: `tag-${normalised}`,
    tag: normalised,
    label: mapping.label(tag),
    emoji: mapping.emoji,
    ctaUrl: `${process.env.NEXT_PUBLIC_APP_URL ?? ''}/create?tag=${encodeURIComponent(normalised)}`,
  }
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params

  try {
    // Fetch share's event tags (public — no auth check needed)
    const { data: share, error } = await supabase
      .from('render_shares')
      .select('share_token, event_tags, expires_at')
      .eq('share_token', token)
      .maybeSingle()

    if (error) {
      Sentry.captureException(error, { extra: { token } })
      return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }

    if (!share) {
      return NextResponse.json({ error: 'Share not found' }, { status: 404 })
    }

    if (share.expires_at && new Date(share.expires_at) < new Date()) {
      return NextResponse.json({ error: 'Share has expired' }, { status: 410 })
    }

    const tags: string[] = share.event_tags ?? []

    // Build prompts from tags, fall back to defaults if none
    const prompts: RelatedMemoryPrompt[] =
      tags.length > 0 ? tags.slice(0, 3).map(buildPromptFromTag) : DEFAULT_PROMPTS

    const response: RelatedMemoriesResponse = {
      shareToken: token,
      prompts: prompts.slice(0, 3),
    }

    console.log(
      JSON.stringify({
        level: 'info',
        msg: 'related_memories_fetched',
        token,
        promptCount: response.prompts.length,
      }),
    )

    return NextResponse.json(response, {
      headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' },
    })
  } catch (err) {
    Sentry.captureException(err)
    console.error(
      JSON.stringify({ level: 'error', msg: 'related_memories_error', err: String(err) }),
    )
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
