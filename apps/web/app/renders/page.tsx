/* eslint-disable */
'use client'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { NavBar } from '@/components/NavBar'
import { MOCK_RENDERS, type Render } from '@/lib/mock-data'

const STYLE_BADGE: Record<string, { bg: string; color: string }> = {
  'Cinematic Trailer': { bg: 'rgba(251,113,133,0.12)', color: '#FB7185' },
  'Nostalgic Documentary': { bg: 'rgba(245,158,11,0.12)', color: '#F59E0B' },
  'Epic Montage': { bg: 'rgba(129,140,248,0.12)', color: '#818CF8' },
  'Quiet Memoir': { bg: 'rgba(45,212,191,0.12)', color: '#2DD4BF' },
  'Emotional Short': { bg: 'rgba(196,181,253,0.12)', color: '#C4B5FD' },
}

function parseDuration(d: string): number {
  const [m, s] = d.split(':').map(Number)
  return m * 60 + s
}

function formatTime(secs: number): string {
  const m = Math.floor(secs / 60)
  const s = Math.floor(secs % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

const totalSecs = MOCK_RENDERS.reduce((a, r) => a + parseDuration(r.duration), 0)

export default function RendersPage() {
  const [active, setActive] = useState<Render | null>(null)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0) // 0–100
  const [volume, setVolume] = useState(80)
  const [toast, setToast] = useState<string | null>(null)

  const totalDuration = active ? parseDuration(active.duration) : 0
  const currentSec = (progress / 100) * totalDuration

  /* ── fake playback ── */
  useEffect(() => {
    if (!playing || !active) return
    const step = 100 / (totalDuration * 10)
    const id = setInterval(() => {
      setProgress((p) => {
        if (p + step >= 100) {
          setPlaying(false)
          return 100
        }
        return p + step
      })
    }, 100)
    return () => clearInterval(id)
  }, [playing, active, totalDuration])

  /* ── keyboard shortcuts ── */
  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      if (!active) return
      if (e.key === 'Escape') {
        setActive(null)
        setPlaying(false)
        setProgress(0)
      }
      if (e.key === ' ') {
        e.preventDefault()
        setPlaying((p) => !p)
      }
    },
    [active],
  )
  useEffect(() => {
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [handleKey])

  function openRender(r: Render) {
    setActive(r)
    setPlaying(false)
    setProgress(0)
  }
  function closePlayer() {
    setActive(null)
    setPlaying(false)
    setProgress(0)
  }
  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(null), 2800)
  }
  function handleShare() {
    navigator.clipboard
      ?.writeText(`https://memorycinema.com/r/${active?.id ?? ''}`)
      .catch(() => null)
    showToast('Link copied to clipboard!')
  }

  return (
    <main style={{ minHeight: '100vh', backgroundColor: '#0A0A0F' }}>
      <NavBar active="renders" />

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px 80px' }}>
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            marginBottom: 28,
            flexWrap: 'wrap',
            gap: 16,
          }}
        >
          <div>
            <h1
              style={{
                fontFamily: '"Playfair Display", Georgia, serif',
                color: '#F5F0E8',
                fontSize: 36,
                fontWeight: 700,
                margin: '0 0 6px 0',
              }}
            >
              Your Renders
            </h1>
            <p style={{ color: '#8A9BB0', fontSize: 14, margin: 0 }}>
              {MOCK_RENDERS.length} cinematic films · {Math.floor(totalSecs / 60)}m {totalSecs % 60}
              s total runtime
            </p>
          </div>
          <Link
            href="/memories"
            style={{
              backgroundColor: '#C9A84C',
              color: '#0A0A0F',
              padding: '10px 20px',
              borderRadius: 12,
              fontSize: 14,
              fontWeight: 600,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              boxShadow: '0 0 20px rgba(201,168,76,0.2)',
              whiteSpace: 'nowrap',
            }}
          >
            + Create Render
          </Link>
        </div>

        {/* Stats */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
            gap: 12,
            marginBottom: 36,
          }}
        >
          {[
            { label: 'Total Renders', value: String(MOCK_RENDERS.length), icon: '🎬' },
            {
              label: 'Total Runtime',
              value: `${Math.floor(totalSecs / 60)}m ${totalSecs % 60}s`,
              icon: '⏱',
            },
            {
              label: 'Styles Used',
              value: String(new Set(MOCK_RENDERS.map((r) => r.style)).size),
              icon: '🎨',
            },
            {
              label: 'Memories Rendered',
              value: String(new Set(MOCK_RENDERS.map((r) => r.memoryId)).size),
              icon: '✦',
            },
          ].map((s) => (
            <div
              key={s.label}
              style={{
                backgroundColor: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: 14,
                padding: '16px 18px',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <span style={{ fontSize: 22 }}>{s.icon}</span>
              <div>
                <p
                  style={{
                    color: '#F5F0E8',
                    fontSize: 18,
                    fontWeight: 700,
                    margin: '0 0 2px 0',
                    fontFamily: '"Playfair Display",Georgia,serif',
                  }}
                >
                  {s.value}
                </p>
                <p style={{ color: '#8A9BB0', fontSize: 12, margin: 0 }}>{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))',
            gap: 20,
          }}
        >
          {MOCK_RENDERS.map((render) => {
            const sb = STYLE_BADGE[render.style] ?? {
              bg: 'rgba(255,255,255,0.08)',
              color: '#8A9BB0',
            }
            return (
              <div
                key={render.id}
                className="mc-rc"
                style={{
                  borderRadius: 16,
                  border: '1px solid rgba(255,255,255,0.08)',
                  backgroundColor: 'rgba(255,255,255,0.03)',
                  overflow: 'hidden',
                  cursor: 'pointer',
                }}
                onClick={() => openRender(render)}
              >
                <div
                  style={{
                    background: render.thumbnailGradient,
                    height: 190,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 56,
                    position: 'relative',
                  }}
                >
                  <span style={{ filter: 'drop-shadow(0 2px 12px rgba(0,0,0,0.5))' }}>
                    {render.thumbnailEmoji}
                  </span>
                  <div
                    className="mc-play"
                    style={{
                      position: 'absolute',
                      width: 60,
                      height: 60,
                      borderRadius: '50%',
                      backgroundColor: 'rgba(201,168,76,0.92)',
                      border: '2px solid rgba(255,255,255,0.2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 20,
                      boxShadow: '0 0 30px rgba(201,168,76,0.35)',
                    }}
                  >
                    ▶
                  </div>
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 10,
                      right: 10,
                      backgroundColor: 'rgba(0,0,0,0.65)',
                      borderRadius: 6,
                      padding: '3px 8px',
                      color: '#F5F0E8',
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    {render.duration}
                  </div>
                </div>
                <div style={{ padding: '16px 18px 18px' }}>
                  <div style={{ marginBottom: 10 }}>
                    <h2
                      style={{
                        color: '#F5F0E8',
                        fontWeight: 600,
                        fontSize: 15,
                        margin: '0 0 6px 0',
                      }}
                    >
                      {render.memoryTitle}
                    </h2>
                    <span
                      style={{
                        fontSize: 11,
                        padding: '2px 9px',
                        borderRadius: 20,
                        backgroundColor: sb.bg,
                        color: sb.color,
                      }}
                    >
                      {render.style}
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginTop: 12,
                    }}
                  >
                    <span style={{ color: '#8A9BB0', fontSize: 12 }}>
                      {new Date(render.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                    <div style={{ display: 'flex', gap: 8 }} onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => {
                          setActive(render)
                          showToast('Link copied!')
                        }}
                        style={{
                          backgroundColor: 'rgba(201,168,76,0.1)',
                          color: '#C9A84C',
                          border: '1px solid rgba(201,168,76,0.2)',
                          borderRadius: 8,
                          padding: '6px 14px',
                          fontSize: 12,
                          cursor: 'pointer',
                          fontWeight: 600,
                        }}
                      >
                        Share
                      </button>
                      <button
                        style={{
                          backgroundColor: 'rgba(255,255,255,0.05)',
                          color: '#8A9BB0',
                          border: '1px solid rgba(255,255,255,0.1)',
                          borderRadius: 8,
                          padding: '6px 10px',
                          fontSize: 13,
                          cursor: 'pointer',
                        }}
                        title="Download"
                      >
                        ↓
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── Video Player Modal ── */}
      {active && (
        <div
          onClick={closePlayer}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.88)',
            backdropFilter: 'blur(16px)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            animation: 'mc-fade .2s ease',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 820,
              borderRadius: 20,
              overflow: 'hidden',
              border: '1px solid rgba(255,255,255,0.1)',
              boxShadow: '0 32px 80px rgba(0,0,0,0.7)',
              animation: 'mc-up .25s ease',
            }}
          >
            {/* Video area */}
            <div
              style={{
                background: active.thumbnailGradient,
                height: 400,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 96,
                position: 'relative',
                flexDirection: 'column',
                gap: 24,
              }}
            >
              <span
                style={{
                  filter: 'drop-shadow(0 8px 32px rgba(0,0,0,0.6))',
                  opacity: playing ? 0.4 : 1,
                  transition: 'opacity 0.3s',
                }}
              >
                {active.thumbnailEmoji}
              </span>

              {/* Big play/pause */}
              <button
                onClick={() => setPlaying((p) => !p)}
                style={{
                  position: 'absolute',
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  backgroundColor: playing ? 'rgba(0,0,0,0.6)' : 'rgba(201,168,76,0.92)',
                  border: playing
                    ? '2px solid rgba(255,255,255,0.3)'
                    : '2px solid rgba(201,168,76,0.5)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 28,
                  cursor: 'pointer',
                  boxShadow: '0 0 40px rgba(201,168,76,0.4)',
                  transition: 'all 0.2s',
                  color: playing ? '#F5F0E8' : '#0A0A0F',
                }}
              >
                {playing ? '⏸' : '▶'}
              </button>

              {/* Close button */}
              <button
                onClick={closePlayer}
                style={{
                  position: 'absolute',
                  top: 16,
                  right: 16,
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  backgroundColor: 'rgba(0,0,0,0.5)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  color: '#F5F0E8',
                  fontSize: 16,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backdropFilter: 'blur(8px)',
                }}
              >
                ✕
              </button>

              {/* Title overlay */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: '32px 24px 16px',
                  background: 'linear-gradient(transparent, rgba(0,0,0,0.75))',
                }}
              >
                <p
                  style={{
                    color: 'rgba(245,240,232,0.7)',
                    fontSize: 12,
                    margin: '0 0 4px 0',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                  }}
                >
                  {active.style}
                </p>
                <h2
                  style={{
                    color: '#F5F0E8',
                    fontFamily: '"Playfair Display",Georgia,serif',
                    fontSize: 22,
                    fontWeight: 700,
                    margin: 0,
                  }}
                >
                  {active.memoryTitle}
                </h2>
              </div>
            </div>

            {/* Controls */}
            <div style={{ backgroundColor: '#0D1117', padding: '16px 22px 20px' }}>
              {/* Progress bar */}
              <div style={{ marginBottom: 12 }}>
                <div
                  onClick={(e) => {
                    const rect = (e.target as HTMLElement).getBoundingClientRect()
                    const pct = ((e.clientX - rect.left) / rect.width) * 100
                    setProgress(Math.max(0, Math.min(100, pct)))
                  }}
                  style={{
                    height: 4,
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    borderRadius: 2,
                    cursor: 'pointer',
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${progress}%`,
                      backgroundColor: '#C9A84C',
                      borderRadius: 2,
                      transition: 'width 0.1s linear',
                      position: 'relative',
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        right: -6,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        backgroundColor: '#C9A84C',
                        boxShadow: '0 0 8px rgba(201,168,76,0.6)',
                      }}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
                  <span style={{ color: '#8A9BB0', fontSize: 11 }}>{formatTime(currentSec)}</span>
                  <span style={{ color: '#8A9BB0', fontSize: 11 }}>{active.duration}</span>
                </div>
              </div>

              {/* Buttons row */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    onClick={() => setProgress(Math.max(0, progress - 10))}
                    style={{
                      backgroundColor: 'rgba(255,255,255,0.06)',
                      color: '#8A9BB0',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 8,
                      padding: '8px 14px',
                      fontSize: 13,
                      cursor: 'pointer',
                    }}
                  >
                    ⏮ 10s
                  </button>
                  <button
                    onClick={() => setPlaying((p) => !p)}
                    style={{
                      backgroundColor: playing ? 'rgba(201,168,76,0.12)' : '#C9A84C',
                      color: playing ? '#C9A84C' : '#0A0A0F',
                      border: playing ? '1px solid rgba(201,168,76,0.3)' : 'none',
                      borderRadius: 8,
                      padding: '8px 22px',
                      fontSize: 14,
                      fontWeight: 600,
                      cursor: 'pointer',
                      minWidth: 80,
                    }}
                  >
                    {playing ? '⏸ Pause' : '▶ Play'}
                  </button>
                  <button
                    onClick={() => setProgress(Math.min(100, progress + 10))}
                    style={{
                      backgroundColor: 'rgba(255,255,255,0.06)',
                      color: '#8A9BB0',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 8,
                      padding: '8px 14px',
                      fontSize: 13,
                      cursor: 'pointer',
                    }}
                  >
                    10s ⏭
                  </button>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ color: '#8A9BB0', fontSize: 12 }}>🔊</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={volume}
                    onChange={(e) => setVolume(Number(e.target.value))}
                    style={{ width: 80, accentColor: '#C9A84C', cursor: 'pointer' }}
                  />
                  <button
                    onClick={handleShare}
                    style={{
                      backgroundColor: 'rgba(201,168,76,0.12)',
                      color: '#C9A84C',
                      border: '1px solid rgba(201,168,76,0.25)',
                      borderRadius: 8,
                      padding: '8px 16px',
                      fontSize: 13,
                      cursor: 'pointer',
                      fontWeight: 600,
                    }}
                  >
                    Share
                  </button>
                  <button
                    style={{
                      backgroundColor: 'rgba(255,255,255,0.06)',
                      color: '#8A9BB0',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 8,
                      padding: '8px 14px',
                      fontSize: 13,
                      cursor: 'pointer',
                    }}
                  >
                    ↓ Save
                  </button>
                </div>
              </div>

              {/* Hint */}
              <p
                style={{
                  color: 'rgba(138,155,176,0.4)',
                  fontSize: 11,
                  textAlign: 'center',
                  marginTop: 14,
                }}
              >
                Press Space to play/pause · Escape to close
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── Toast ── */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: 32,
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'rgba(45,212,191,0.12)',
            border: '1px solid rgba(45,212,191,0.3)',
            borderRadius: 12,
            padding: '12px 24px',
            color: '#2DD4BF',
            fontSize: 14,
            fontWeight: 500,
            zIndex: 200,
            backdropFilter: 'blur(8px)',
            whiteSpace: 'nowrap',
            animation: 'mc-fade .2s ease',
          }}
        >
          ✓ {toast}
        </div>
      )}

      <style>{`
        .mc-rc { transition: transform .18s ease, border-color .18s ease, box-shadow .18s ease; }
        .mc-rc:hover { transform: translateY(-3px); border-color: rgba(255,255,255,0.16); box-shadow: 0 8px 32px rgba(0,0,0,0.4); }
        .mc-rc:hover .mc-play { transform: scale(1.1); box-shadow: 0 0 44px rgba(201,168,76,0.55); }
        .mc-play { transition: transform .18s ease, box-shadow .18s ease; }
        @keyframes mc-fade { from { opacity:0 } to { opacity:1 } }
        @keyframes mc-up   { from { opacity:0; transform:translateY(16px) } to { opacity:1; transform:translateY(0) } }
      `}</style>
    </main>
  )
}
