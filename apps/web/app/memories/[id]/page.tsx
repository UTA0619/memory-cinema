/* eslint-disable */
'use client'
import { use, useState } from 'react'
import Link from 'next/link'
import { NavBar } from '@/components/NavBar'
import { MOCK_MEMORIES, MOCK_RENDERS, EMOTION_LABELS, EMOTION_BADGE } from '@/lib/mock-data'

export default function MemoryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const memory = MOCK_MEMORIES.find((m) => m.id === id)
  const render = MOCK_RENDERS.find((r) => r.memoryId === id)

  const [creating, setCreating] = useState(false)
  const [created, setCreated] = useState(false)
  const [mockRender, setMockRender] = useState(render ?? null)

  if (!memory)
    return (
      <main
        style={{
          minHeight: '100vh',
          backgroundColor: '#0A0A0F',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div style={{ textAlign: 'center', color: '#8A9BB0' }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>🎞️</div>
          <h2
            style={{
              color: '#F5F0E8',
              fontFamily: '"Playfair Display", Georgia, serif',
              fontSize: 22,
              fontWeight: 700,
              margin: '0 0 8px 0',
            }}
          >
            Memory not found
          </h2>
          <p style={{ fontSize: 14, margin: '0 0 20px 0' }}>
            This memory may have been removed or doesn't exist.
          </p>
          <Link href="/memories" style={{ color: '#C9A84C', textDecoration: 'none', fontSize: 14 }}>
            ← Back to Memories
          </Link>
        </div>
      </main>
    )

  const badge = EMOTION_BADGE[memory.emotion]

  async function handleCreateRender() {
    setCreating(true)
    await new Promise((r) => setTimeout(r, 2800))
    const styles = [
      'Cinematic Trailer',
      'Nostalgic Documentary',
      'Epic Montage',
      'Quiet Memoir',
      'Emotional Short',
    ]
    setMockRender({
      id: 'new-' + Date.now(),
      memoryId: memory!.id,
      memoryTitle: memory!.title,
      style: styles[Math.floor(Math.random() * styles.length)],
      duration: `${Math.floor(Math.random() * 3) + 1}:${String(Math.floor(Math.random() * 59)).padStart(2, '0')}`,
      createdAt: new Date().toISOString().split('T')[0],
      thumbnailEmoji: memory!.coverEmoji,
      thumbnailGradient: memory!.coverGradient,
    })
    setCreating(false)
    setCreated(true)
  }

  return (
    <main style={{ minHeight: '100vh', backgroundColor: '#0A0A0F' }}>
      <NavBar active="memories" />

      <div style={{ maxWidth: 860, margin: '0 auto', padding: '32px 24px 80px' }}>
        {/* Back */}
        <Link
          href="/memories"
          style={{
            color: '#8A9BB0',
            textDecoration: 'none',
            fontSize: 14,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            marginBottom: 28,
          }}
        >
          ← All Memories
        </Link>

        {/* Hero cover */}
        <div
          style={{ borderRadius: 20, overflow: 'hidden', marginBottom: 32, position: 'relative' }}
        >
          <div
            style={{
              background: memory.coverGradient,
              height: 260,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span style={{ fontSize: 80, filter: 'drop-shadow(0 4px 24px rgba(0,0,0,0.4))' }}>
              {memory.coverEmoji}
            </span>
          </div>
          {/* Overlay gradient for title readability */}
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: 80,
              background: 'linear-gradient(transparent, rgba(10,10,15,0.8))',
            }}
          />
        </div>

        {/* Title + meta */}
        <div style={{ marginBottom: 12 }}>
          <h1
            style={{
              fontFamily: '"Playfair Display", Georgia, serif',
              color: '#F5F0E8',
              fontSize: 34,
              fontWeight: 700,
              margin: '0 0 14px 0',
              lineHeight: 1.25,
            }}
          >
            {memory.title}
          </h1>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
              marginBottom: 16,
            }}
          >
            <span
              style={{
                display: 'inline-block',
                fontSize: 13,
                padding: '4px 12px',
                borderRadius: 20,
                backgroundColor: badge.bg,
                color: badge.color,
                border: `1px solid ${badge.border}`,
              }}
            >
              {EMOTION_LABELS[memory.emotion]}
            </span>
            <span style={{ color: '#8A9BB0', fontSize: 13 }}>
              {new Date(memory.createdAt).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
            {memory.hasRender && (
              <span
                style={{
                  fontSize: 12,
                  padding: '3px 10px',
                  borderRadius: 20,
                  backgroundColor: 'rgba(201,168,76,0.12)',
                  color: '#C9A84C',
                  border: '1px solid rgba(201,168,76,0.25)',
                }}
              >
                ▶ Rendered
              </span>
            )}
          </div>
          <p style={{ color: 'rgba(245,240,232,0.72)', fontSize: 16, lineHeight: 1.75, margin: 0 }}>
            {memory.description}
          </p>
        </div>

        {/* AI Summary */}
        {memory.aiSummary && (
          <div
            style={{
              backgroundColor: 'rgba(201,168,76,0.06)',
              border: '1px solid rgba(201,168,76,0.18)',
              borderRadius: 14,
              padding: '16px 20px',
              marginTop: 24,
              marginBottom: 8,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span style={{ fontSize: 14 }}>✦</span>
              <span
                style={{
                  color: '#C9A84C',
                  fontSize: 12,
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                }}
              >
                AI Insight
              </span>
            </div>
            <p
              style={{ color: 'rgba(245,240,232,0.75)', fontSize: 14, lineHeight: 1.65, margin: 0 }}
            >
              {memory.aiSummary}
            </p>
          </div>
        )}

        {/* Tags */}
        {memory.tags && memory.tags.length > 0 && (
          <div
            style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 20, marginBottom: 36 }}
          >
            {memory.tags.map((tag) => (
              <span
                key={tag}
                style={{
                  fontSize: 13,
                  padding: '5px 12px',
                  borderRadius: 20,
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  color: '#8A9BB0',
                  border: '1px solid rgba(255,255,255,0.09)',
                }}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.07)', marginBottom: 36 }} />

        {/* AI Scene Analysis */}
        {memory.scenes && memory.scenes.length > 0 && (
          <div style={{ marginBottom: 40 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <h2
                style={{
                  fontFamily: '"Playfair Display", Georgia, serif',
                  color: '#F5F0E8',
                  fontSize: 22,
                  fontWeight: 700,
                  margin: 0,
                }}
              >
                Scene Analysis
              </h2>
              <span
                style={{
                  fontSize: 11,
                  padding: '3px 10px',
                  borderRadius: 20,
                  backgroundColor: 'rgba(201,168,76,0.1)',
                  color: '#C9A84C',
                  border: '1px solid rgba(201,168,76,0.2)',
                  letterSpacing: '0.06em',
                  fontWeight: 600,
                }}
              >
                AI GENERATED
              </span>
            </div>
            <p style={{ color: '#8A9BB0', fontSize: 14, margin: '0 0 24px 0' }}>
              Our AI broke your memory into {memory.scenes.length} distinct emotional scenes.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {memory.scenes.map((scene) => (
                <div
                  key={scene.number}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 16,
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.07)',
                    borderRadius: 14,
                    padding: '18px 20px',
                    transition: 'border-color 0.2s',
                  }}
                >
                  {/* Scene number + color dot */}
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 8,
                      flexShrink: 0,
                    }}
                  >
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        backgroundColor: scene.color + '22',
                        border: `2px solid ${scene.color}55`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: scene.color,
                        fontSize: 13,
                        fontWeight: 700,
                      }}
                    >
                      {scene.number}
                    </div>
                    {scene.number < (memory.scenes?.length ?? 0) && (
                      <div
                        style={{
                          width: 2,
                          height: 24,
                          backgroundColor: 'rgba(255,255,255,0.07)',
                          borderRadius: 1,
                        }}
                      />
                    )}
                  </div>
                  {/* Scene content */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 8,
                        marginBottom: 8,
                      }}
                    >
                      <h3 style={{ color: '#F5F0E8', fontSize: 15, fontWeight: 600, margin: 0 }}>
                        {scene.title}
                      </h3>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <span
                          style={{
                            fontSize: 11,
                            padding: '2px 8px',
                            borderRadius: 20,
                            backgroundColor: scene.color + '18',
                            color: scene.color,
                            border: `1px solid ${scene.color}30`,
                          }}
                        >
                          {scene.mood}
                        </span>
                        <span style={{ color: '#8A9BB0', fontSize: 11 }}>{scene.timestamp}</span>
                      </div>
                    </div>
                    <p
                      style={{
                        color: 'rgba(245,240,232,0.6)',
                        fontSize: 13,
                        lineHeight: 1.65,
                        margin: 0,
                      }}
                    >
                      {scene.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.07)', marginBottom: 36 }} />

        {/* Cinematic Renders */}
        <div>
          <h2
            style={{
              fontFamily: '"Playfair Display", Georgia, serif',
              color: '#F5F0E8',
              fontSize: 22,
              fontWeight: 700,
              margin: '0 0 6px 0',
            }}
          >
            Cinematic Render
          </h2>
          <p style={{ color: '#8A9BB0', fontSize: 14, margin: '0 0 24px 0' }}>
            AI-generated film with original music, narration, and visuals.
          </p>

          {mockRender ? (
            <div>
              {created && (
                <div
                  style={{
                    backgroundColor: 'rgba(45,212,191,0.08)',
                    border: '1px solid rgba(45,212,191,0.25)',
                    borderRadius: 12,
                    padding: '12px 18px',
                    marginBottom: 16,
                    color: '#2DD4BF',
                    fontSize: 14,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  ✓ Your cinematic render has been created! It will be ready to watch shortly.
                </div>
              )}
              <div
                style={{
                  borderRadius: 16,
                  border: '1px solid rgba(255,255,255,0.1)',
                  backgroundColor: 'rgba(255,255,255,0.04)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    background: mockRender.thumbnailGradient,
                    height: 220,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 64,
                    position: 'relative',
                  }}
                >
                  <span style={{ filter: 'drop-shadow(0 4px 16px rgba(0,0,0,0.5))' }}>
                    {mockRender.thumbnailEmoji}
                  </span>
                  <div
                    style={{
                      position: 'absolute',
                      width: 64,
                      height: 64,
                      borderRadius: '50%',
                      backgroundColor: 'rgba(201,168,76,0.92)',
                      border: '2px solid rgba(201,168,76,0.5)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 20,
                      cursor: 'pointer',
                      boxShadow: '0 0 30px rgba(201,168,76,0.4)',
                    }}
                  >
                    ▶
                  </div>
                </div>
                <div
                  style={{
                    padding: '18px 22px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 12,
                  }}
                >
                  <div>
                    <p
                      style={{
                        color: '#F5F0E8',
                        fontWeight: 600,
                        fontSize: 16,
                        margin: '0 0 4px 0',
                      }}
                    >
                      {mockRender.style}
                    </p>
                    <p style={{ color: '#8A9BB0', fontSize: 13, margin: 0 }}>
                      {mockRender.duration} · Created{' '}
                      {new Date(mockRender.createdAt).toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button
                      style={{
                        backgroundColor: 'rgba(201,168,76,0.12)',
                        color: '#C9A84C',
                        border: '1px solid rgba(201,168,76,0.25)',
                        borderRadius: 10,
                        padding: '10px 18px',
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
                        color: '#F5F0E8',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: 10,
                        padding: '10px 18px',
                        fontSize: 13,
                        cursor: 'pointer',
                      }}
                    >
                      Download
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div
              style={{
                borderRadius: 16,
                border: '2px dashed rgba(255,255,255,0.12)',
                backgroundColor: 'rgba(255,255,255,0.02)',
                padding: '48px 32px',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  backgroundColor: 'rgba(201,168,76,0.1)',
                  border: '1px solid rgba(201,168,76,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 28,
                  margin: '0 auto 16px',
                }}
              >
                🎬
              </div>
              <h3 style={{ color: '#F5F0E8', fontWeight: 600, fontSize: 17, margin: '0 0 8px 0' }}>
                No render yet
              </h3>
              <p
                style={{
                  color: '#8A9BB0',
                  fontSize: 14,
                  margin: '0 0 28px 0',
                  lineHeight: 1.65,
                  maxWidth: 360,
                  marginLeft: 'auto',
                  marginRight: 'auto',
                }}
              >
                Transform this memory into a cinematic film with AI-generated music, narration, and
                visuals.
              </p>
              <button
                onClick={handleCreateRender}
                disabled={creating}
                style={{
                  backgroundColor: '#C9A84C',
                  color: '#0A0A0F',
                  padding: '13px 32px',
                  borderRadius: 12,
                  fontSize: 15,
                  fontWeight: 700,
                  border: 'none',
                  cursor: creating ? 'not-allowed' : 'pointer',
                  opacity: creating ? 0.75 : 1,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  boxShadow: creating ? 'none' : '0 0 28px rgba(201,168,76,0.25)',
                }}
              >
                {creating ? (
                  <>
                    <span
                      style={{
                        display: 'inline-block',
                        width: 15,
                        height: 15,
                        borderRadius: '50%',
                        border: '2.5px solid rgba(10,10,15,0.25)',
                        borderTopColor: '#0A0A0F',
                        animation: 'mc-spin 0.75s linear infinite',
                      }}
                    />
                    Creating render…
                  </>
                ) : (
                  '✦ Create Cinematic Render'
                )}
              </button>
              {creating && (
                <div style={{ marginTop: 20 }}>
                  <p style={{ color: '#8A9BB0', fontSize: 13, marginBottom: 8 }}>
                    Analysing emotion · Composing music · Generating visuals…
                  </p>
                  <div
                    style={{
                      height: 3,
                      backgroundColor: 'rgba(255,255,255,0.06)',
                      borderRadius: 2,
                      maxWidth: 240,
                      margin: '0 auto',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        height: '100%',
                        width: '60%',
                        backgroundColor: '#C9A84C',
                        borderRadius: 2,
                        animation: 'mc-progress 2.8s ease-in-out forwards',
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes mc-spin { to { transform: rotate(360deg); } }
        @keyframes mc-progress { from { width: 0%; } to { width: 95%; } }
      `}</style>
    </main>
  )
}
