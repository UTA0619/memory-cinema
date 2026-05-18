/* eslint-disable */
/**
 * /share/[token] — public share page
 * Server component with generateMetadata for OG + Twitter Card tags.
 */

import type { Metadata } from 'next'
import { createClient } from '@supabase/supabase-js'
import { notFound } from 'next/navigation'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
)

interface PageProps {
  params: Promise<{ token: string }>
}

// ── Metadata ──────────────────────────────────────────────────────────────────

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { token } = await params

  const { data: share } = await supabase
    .from('render_shares')
    .select('memory_title, thumbnail_url, video_url')
    .eq('share_token', token)
    .maybeSingle()

  if (!share) {
    return {
      title: 'Memory Not Found — MemoryCinema',
    }
  }

  const title = share.memory_title ?? 'A Beautiful Memory'
  const description = 'Watch this cinematic memory, made with MemoryCinema.'
  const ogImageUrl = `${process.env.NEXT_PUBLIC_APP_URL}/share/${token}/opengraph-image`

  return {
    title: `${title} — MemoryCinema`,
    description,
    openGraph: {
      type: 'video.other',
      title: `${title} — MemoryCinema`,
      description,
      url: `${process.env.NEXT_PUBLIC_APP_URL}/share/${token}`,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      videos: share.video_url
        ? [
            {
              url: share.video_url,
              secureUrl: share.video_url,
              type: 'video/mp4',
            },
          ]
        : undefined,
      siteName: 'MemoryCinema',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} — MemoryCinema`,
      description,
      images: [ogImageUrl],
      site: '@memoryCinema',
    },
  }
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function SharePage({ params }: PageProps) {
  const { token } = await params

  const { data: share } = await supabase
    .from('render_shares')
    .select('memory_title, thumbnail_url, video_url, expires_at, event_tags')
    .eq('share_token', token)
    .maybeSingle()

  if (!share) notFound()
  if (share.expires_at && new Date(share.expires_at) < new Date()) notFound()

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-black px-4 py-12">
      {/* Video player */}
      <div className="w-full max-w-3xl">
        <h1 className="mb-6 text-center font-serif text-3xl font-bold text-white">
          {share.memory_title}
        </h1>

        {share.video_url && (
          <video
            src={share.video_url}
            poster={share.thumbnail_url ?? undefined}
            controls
            playsInline
            className="w-full rounded-lg shadow-2xl"
            style={{ backgroundColor: '#000' }}
          />
        )}

        {/* Tags */}
        {share.event_tags && share.event_tags.length > 0 && (
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {share.event_tags.map((tag: string) => (
              <span
                key={tag}
                className="rounded-full px-3 py-1 text-sm font-medium text-black"
                style={{ backgroundColor: '#c9a84c' }}
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* CTA */}
        <div className="mt-10 text-center">
          <p className="mb-4 text-gray-400">Turn your own memories into cinematic films.</p>
          <a
            href={process.env.NEXT_PUBLIC_APP_URL ?? '/'}
            className="inline-block rounded-full px-8 py-3 font-semibold text-black"
            style={{ backgroundColor: '#c9a84c' }}
          >
            Create Your Memory Cinema
          </a>
        </div>
      </div>
    </main>
  )
}
