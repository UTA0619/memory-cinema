/* eslint-disable */
'use client'
import { useState } from 'react'
import Link from 'next/link'
import { NavBar } from '@/components/NavBar'
import {
  MOCK_MEMORIES,
  EMOTION_LABELS,
  EMOTION_BADGE,
  EMOTION_DOT,
  type Emotion,
} from '@/lib/mock-data'

const ALL_EMOTIONS: Emotion[] = ['joy', 'nostalgia', 'melancholy', 'love', 'wonder', 'anticipation']

export default function MemoriesPage() {
  const [activeFilter, setActiveFilter] = useState<Emotion | 'all'>('all')
  const [toast, setToast] = useState<string | null>(null)

  const filtered =
    activeFilter === 'all' ? MOCK_MEMORIES : MOCK_MEMORIES.filter((m) => m.emotion === activeFilter)

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(null), 2800)
  }

  return (
    <main style={{ minHeight: '100vh', backgroundColor: '#0A0A0F' }}>
      <NavBar active="memories" />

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
              Your Memories
            </h1>
            <p style={{ color: '#8A9BB0', fontSize: 14, margin: 0 }}>
              {filtered.length}{' '}
              {activeFilter === 'all'
                ? 'memories'
                : `${EMOTION_LABELS[activeFilter as Emotion].toLowerCase()} memories`}{' '}
              in your collection
            </p>
          </div>
          <Link
            href="/memories/new"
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
            + Add Memory
          </Link>
        </div>

        {/* Emotion filter tabs */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 32 }}>
          <button
            onClick={() => setActiveFilter('all')}
            style={{
              padding: '7px 16px',
              borderRadius: 20,
              fontSize: 13,
              fontWeight: 600,
              border: 'none',
              cursor: 'pointer',
              backgroundColor: activeFilter === 'all' ? '#C9A84C' : 'rgba(255,255,255,0.06)',
              color: activeFilter === 'all' ? '#0A0A0F' : '#8A9BB0',
              transition: 'all 0.15s',
            }}
          >
            All · {MOCK_MEMORIES.length}
          </button>
          {ALL_EMOTIONS.map((emotion) => {
            const isActive = activeFilter === emotion
            const badge = EMOTION_BADGE[emotion]
            const dot = EMOTION_DOT[emotion]
            const count = MOCK_MEMORIES.filter((m) => m.emotion === emotion).length
            if (count === 0) return null
            return (
              <button
                key={emotion}
                onClick={() => setActiveFilter(emotion)}
                style={{
                  padding: '7px 16px',
                  borderRadius: 20,
                  fontSize: 13,
                  fontWeight: 500,
                  border: isActive
                    ? `1px solid ${badge.border}`
                    : '1px solid rgba(255,255,255,0.08)',
                  cursor: 'pointer',
                  backgroundColor: isActive ? badge.bg : 'rgba(255,255,255,0.04)',
                  color: isActive ? badge.color : '#8A9BB0',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  transition: 'all 0.15s',
                }}
              >
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    backgroundColor: isActive ? dot : 'rgba(255,255,255,0.2)',
                    display: 'inline-block',
                  }}
                />
                {EMOTION_LABELS[emotion]} · {count}
              </button>
            )
          })}
        </div>

        {/* Empty state */}
        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '80px 24px' }}>
            <div style={{ fontSize: 48, marginBottom: 14 }}>✨</div>
            <h3 style={{ color: '#F5F0E8', fontWeight: 600, fontSize: 16, margin: '0 0 8px 0' }}>
              No {EMOTION_LABELS[activeFilter as Emotion]} memories yet
            </h3>
            <p style={{ color: '#8A9BB0', fontSize: 14, margin: '0 0 20px 0' }}>
              Add a memory and capture this feeling.
            </p>
            <Link
              href="/memories/new"
              style={{ color: '#C9A84C', textDecoration: 'none', fontSize: 14, fontWeight: 600 }}
            >
              + Add Memory →
            </Link>
          </div>
        )}

        {/* Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 20,
          }}
        >
          {filtered.map((memory) => {
            const badge = EMOTION_BADGE[memory.emotion]
            const sceneCount = memory.scenes?.length ?? 0
            return (
              <div
                key={memory.id}
                className="mc-card"
                style={{
                  borderRadius: 16,
                  border: '1px solid rgba(255,255,255,0.08)',
                  backgroundColor: 'rgba(255,255,255,0.04)',
                  overflow: 'hidden',
                  position: 'relative',
                }}
              >
                {/* Cover — clickable */}
                <Link
                  href={`/memories/${memory.id}`}
                  style={{ textDecoration: 'none', display: 'block' }}
                >
                  <div
                    style={{
                      background: memory.coverGradient,
                      height: 164,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 56,
                      position: 'relative',
                    }}
                  >
                    <span style={{ filter: 'drop-shadow(0 2px 12px rgba(0,0,0,0.4))' }}>
                      {memory.coverEmoji}
                    </span>
                    {memory.hasRender && (
                      <div
                        style={{
                          position: 'absolute',
                          top: 10,
                          right: 10,
                          background: 'rgba(201,168,76,0.92)',
                          borderRadius: 20,
                          padding: '3px 9px',
                          fontSize: 11,
                          fontWeight: 600,
                          color: '#0A0A0F',
                        }}
                      >
                        ▶ Render
                      </div>
                    )}
                    {sceneCount > 0 && (
                      <div
                        style={{
                          position: 'absolute',
                          bottom: 10,
                          left: 10,
                          background: 'rgba(0,0,0,0.55)',
                          borderRadius: 8,
                          padding: '3px 8px',
                          fontSize: 11,
                          color: 'rgba(245,240,232,0.7)',
                          backdropFilter: 'blur(4px)',
                        }}
                      >
                        {sceneCount} scenes
                      </div>
                    )}
                  </div>
                </Link>

                {/* Content */}
                <div style={{ padding: '14px 16px 16px' }}>
                  <Link href={`/memories/${memory.id}`} style={{ textDecoration: 'none' }}>
                    <h2
                      style={{
                        color: '#F5F0E8',
                        fontWeight: 600,
                        fontSize: 15,
                        margin: '0 0 7px 0',
                        lineHeight: 1.4,
                      }}
                    >
                      {memory.title}
                    </h2>
                    <p
                      style={{
                        color: '#8A9BB0',
                        fontSize: 13,
                        margin: '0 0 12px 0',
                        lineHeight: 1.55,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {memory.description}
                    </p>
                  </Link>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-block',
                        fontSize: 12,
                        padding: '3px 10px',
                        borderRadius: 20,
                        backgroundColor: badge.bg,
                        color: badge.color,
                        border: `1px solid ${badge.border}`,
                      }}
                    >
                      {EMOTION_LABELS[memory.emotion]}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ color: '#8A9BB0', fontSize: 12 }}>
                        {new Date(memory.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                      <button
                        onClick={() => showToast(`Link copied for "${memory.title}"`)}
                        style={{
                          backgroundColor: 'transparent',
                          border: 'none',
                          color: 'rgba(138,155,176,0.5)',
                          fontSize: 13,
                          cursor: 'pointer',
                          padding: '2px 4px',
                          borderRadius: 4,
                          lineHeight: 1,
                        }}
                        title="Share"
                      >
                        ⬡
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: 32,
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'rgba(45,212,191,0.1)',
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
        .mc-card { transition: transform .18s ease, border-color .18s ease, box-shadow .18s ease; }
        .mc-card:hover { transform: translateY(-3px); border-color: rgba(255,255,255,0.16); box-shadow: 0 8px 32px rgba(0,0,0,0.4); }
        @keyframes mc-fade { from { opacity:0; transform:translateX(-50%) translateY(6px) } to { opacity:1; transform:translateX(-50%) translateY(0) } }
      `}</style>
    </main>
  )
}
