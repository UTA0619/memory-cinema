/* eslint-disable */
'use client'

/**
 * /share/future/[token]
 *
 * Public share page for a locked future memory capsule.
 * - Before reveal_date  → shows a countdown clock
 * - After reveal_date   → shows the video (if available)
 */

import { use, useEffect, useState } from 'react'

interface ShareData {
  title: string
  revealDate: string | null
  videoUrl: string | null
  creatorName: string | null
  isRevealed: boolean
}

function CountdownDisplay({ revealDate }: { revealDate: string }) {
  const [timeLeft, setTimeLeft] = useState<{
    days: number
    hours: number
    minutes: number
    seconds: number
  } | null>(null)

  useEffect(() => {
    function calculate() {
      const diff = new Date(revealDate).getTime() - Date.now()
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 })
        return
      }
      const days = Math.floor(diff / 86_400_000)
      const hours = Math.floor((diff % 86_400_000) / 3_600_000)
      const minutes = Math.floor((diff % 3_600_000) / 60_000)
      const seconds = Math.floor((diff % 60_000) / 1_000)
      setTimeLeft({ days, hours, minutes, seconds })
    }
    calculate()
    const id = setInterval(calculate, 1_000)
    return () => clearInterval(id)
  }, [revealDate])

  if (!timeLeft) return null

  const parts = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hours', value: timeLeft.hours },
    { label: 'Minutes', value: timeLeft.minutes },
    { label: 'Seconds', value: timeLeft.seconds },
  ]

  return (
    <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center', flexWrap: 'wrap' }}>
      {parts.map(({ label, value }) => (
        <div key={label} style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
            {String(value).padStart(2, '0')}
          </div>
          <div style={{ fontSize: '0.875rem', textTransform: 'uppercase', opacity: 0.6 }}>
            {label}
          </div>
        </div>
      ))}
    </div>
  )
}

export default function FutureMemorySharePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params)
  const [data, setData] = useState<ShareData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/share/future/${token}`)
      .then(async (res) => {
        if (!res.ok) {
          const json = (await res.json().catch(() => ({}))) as { error?: string }
          throw new Error(json.error ?? `HTTP ${res.status}`)
        }
        return res.json() as Promise<ShareData>
      })
      .then(setData)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [token])

  if (loading) {
    return (
      <main style={containerStyle}>
        <p style={{ opacity: 0.6 }}>Loading capsule…</p>
      </main>
    )
  }

  if (error || !data) {
    return (
      <main style={containerStyle}>
        <h1 style={{ fontSize: '1.5rem' }}>Capsule not found</h1>
        <p style={{ opacity: 0.6 }}>
          {error ?? 'This share link may have expired or been revoked.'}
        </p>
      </main>
    )
  }

  const isRevealPast = !data.revealDate || new Date(data.revealDate).getTime() <= Date.now()

  return (
    <main style={containerStyle}>
      <div style={cardStyle}>
        <p
          style={{
            opacity: 0.5,
            fontSize: '0.75rem',
            textTransform: 'uppercase',
            letterSpacing: 2,
          }}
        >
          Future Memory Capsule
        </p>

        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, margin: '0.5rem 0 1.5rem' }}>
          {data.title}
        </h1>

        {data.creatorName && (
          <p style={{ opacity: 0.6, marginBottom: '1.5rem' }}>
            Sealed by <strong>{data.creatorName}</strong>
          </p>
        )}

        {!isRevealPast && data.revealDate ? (
          <>
            <p style={{ marginBottom: '1.5rem', opacity: 0.8 }}>
              This capsule will be revealed on{' '}
              <strong>
                {new Date(data.revealDate).toLocaleDateString(undefined, { dateStyle: 'long' })}
              </strong>
            </p>
            <CountdownDisplay revealDate={data.revealDate} />
          </>
        ) : data.videoUrl ? (
          <>
            <p style={{ marginBottom: '1.25rem', opacity: 0.7 }}>The capsule has been revealed.</p>
            {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
            <video
              src={data.videoUrl}
              controls
              playsInline
              style={{ width: '100%', borderRadius: 8, maxHeight: 480, background: '#000' }}
            />
          </>
        ) : (
          <p style={{ opacity: 0.6 }}>
            The reveal date has passed, but the video is not yet available.
          </p>
        )}
      </div>
    </main>
  )
}

const containerStyle: React.CSSProperties = {
  minHeight: '100dvh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '2rem 1rem',
  background: '#0a0a0a',
  color: '#fafafa',
  fontFamily: 'system-ui, sans-serif',
}

const cardStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: 540,
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 16,
  padding: '2.5rem 2rem',
  background: 'rgba(255,255,255,0.04)',
  backdropFilter: 'blur(12px)',
}
