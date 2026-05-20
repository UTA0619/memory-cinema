/* eslint-disable */
import Link from 'next/link'
import { NavBar } from '@/components/NavBar'
import {
  MOCK_MEMORIES,
  EMOTION_LABELS,
  EMOTION_BADGE,
  EMOTION_DOT,
  type Emotion,
} from '@/lib/mock-data'

const CHAPTERS = [
  {
    title: 'The Year of Love',
    range: 'Jun 2024',
    emotions: ['love', 'joy'] as Emotion[],
    icon: '💫',
    description: 'A period defined by connection and joy.',
  },
  {
    title: 'Summer of Wonder',
    range: 'Jul–Aug 2024',
    emotions: ['nostalgia', 'anticipation'] as Emotion[],
    icon: '🌟',
    description: 'Exploration, freedom, and open horizons.',
  },
  {
    title: 'Quiet Reflection',
    range: 'Jan 2024',
    emotions: ['melancholy'] as Emotion[],
    icon: '🌙',
    description: 'Grief, memory, and the love underneath.',
  },
]

// Count emotion distribution
function getEmotionCounts(memories: typeof MOCK_MEMORIES) {
  const counts: Partial<Record<Emotion, number>> = {}
  for (const m of memories) {
    counts[m.emotion] = (counts[m.emotion] ?? 0) + 1
  }
  return counts
}

export default function TimelinePage() {
  const sorted = [...MOCK_MEMORIES].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  )

  const grouped = sorted.reduce<Record<string, typeof sorted>>((acc, m) => {
    const key = new Date(m.createdAt).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    })
    if (!acc[key]) acc[key] = []
    acc[key].push(m)
    return acc
  }, {})

  const emotionCounts = getEmotionCounts(MOCK_MEMORIES)
  const total = MOCK_MEMORIES.length

  return (
    <main style={{ minHeight: '100vh', backgroundColor: '#0A0A0F' }}>
      <NavBar active="timeline" />

      <div style={{ maxWidth: 1040, margin: '0 auto', padding: '40px 24px 80px' }}>
        {/* Header */}
        <div style={{ marginBottom: 36 }}>
          <h1
            style={{
              fontFamily: '"Playfair Display", Georgia, serif',
              color: '#F5F0E8',
              fontSize: 36,
              fontWeight: 700,
              margin: '0 0 6px 0',
            }}
          >
            Your Emotional Journey
          </h1>
          <p style={{ color: '#8A9BB0', fontSize: 15, margin: 0 }}>
            {total} memories captured across {Object.keys(grouped).length} months.
          </p>
        </div>

        {/* Emotion distribution bar */}
        <div
          style={{
            backgroundColor: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 20,
            padding: '24px 28px',
            marginBottom: 28,
          }}
        >
          <p
            style={{
              color: '#8A9BB0',
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              margin: '0 0 14px 0',
            }}
          >
            Emotion Profile
          </p>
          <div
            style={{
              display: 'flex',
              gap: 3,
              height: 10,
              borderRadius: 10,
              overflow: 'hidden',
              marginBottom: 16,
            }}
          >
            {(Object.entries(emotionCounts) as [Emotion, number][]).map(([emotion, count]) => (
              <div
                key={emotion}
                style={{
                  flex: count,
                  backgroundColor: EMOTION_DOT[emotion],
                  borderRadius: 0,
                  transition: 'flex 0.3s',
                }}
                title={`${EMOTION_LABELS[emotion]}: ${count}`}
              />
            ))}
          </div>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            {(Object.entries(emotionCounts) as [Emotion, number][]).map(([emotion, count]) => (
              <div key={emotion} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: EMOTION_DOT[emotion],
                  }}
                />
                <span style={{ color: '#8A9BB0', fontSize: 12 }}>{EMOTION_LABELS[emotion]}</span>
                <span style={{ color: '#F5F0E8', fontSize: 12, fontWeight: 600 }}>
                  {Math.round((count / total) * 100)}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Horizontal timeline dots */}
        <div
          style={{
            backgroundColor: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 20,
            padding: '28px 32px',
            marginBottom: 32,
            overflowX: 'auto',
          }}
        >
          <p
            style={{
              color: '#8A9BB0',
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              margin: '0 0 20px 0',
            }}
          >
            Chronological View
          </p>
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              minWidth: 500,
              position: 'relative',
            }}
          >
            {sorted.map((m, i) => {
              const dot = EMOTION_DOT[m.emotion]
              return (
                <div
                  key={m.id}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    position: 'relative',
                  }}
                >
                  {/* Line */}
                  {i < sorted.length - 1 && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 12,
                        left: '50%',
                        right: '-50%',
                        height: 2,
                        backgroundColor: 'rgba(255,255,255,0.07)',
                        zIndex: 0,
                      }}
                    />
                  )}
                  {/* Dot */}
                  <Link
                    href={`/memories/${m.id}`}
                    style={{ textDecoration: 'none' }}
                    title={m.title}
                  >
                    <div
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: '50%',
                        backgroundColor: dot,
                        boxShadow: `0 0 14px ${dot}70`,
                        zIndex: 1,
                        position: 'relative',
                        cursor: 'pointer',
                        marginBottom: 10,
                        border: `2px solid ${dot}40`,
                        transition: 'transform 0.15s',
                      }}
                      className="mc-dot"
                    />
                  </Link>
                  <span
                    style={{
                      color: '#8A9BB0',
                      fontSize: 10,
                      textAlign: 'center',
                      maxWidth: 64,
                      lineHeight: 1.3,
                    }}
                  >
                    {new Date(m.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                  <span
                    style={{
                      color: 'rgba(245,240,232,0.5)',
                      fontSize: 10,
                      textAlign: 'center',
                      maxWidth: 64,
                      lineHeight: 1.3,
                      marginTop: 2,
                    }}
                  >
                    {m.coverEmoji}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Two-col: monthly list + chapters */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 280px',
            gap: 24,
            alignItems: 'start',
          }}
        >
          {/* Monthly list */}
          <div>
            {Object.entries(grouped)
              .reverse()
              .map(([month, memories]) => (
                <div key={month} style={{ marginBottom: 32 }}>
                  <h3
                    style={{
                      color: '#C9A84C',
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      margin: '0 0 12px 0',
                    }}
                  >
                    {month}
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {memories.map((m) => {
                      const badge = EMOTION_BADGE[m.emotion]
                      return (
                        <Link
                          key={m.id}
                          href={`/memories/${m.id}`}
                          style={{ textDecoration: 'none' }}
                          className="mc-row"
                        >
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 14,
                              backgroundColor: 'rgba(255,255,255,0.03)',
                              border: '1px solid rgba(255,255,255,0.07)',
                              borderRadius: 14,
                              padding: '13px 16px',
                              transition: 'border-color 0.15s, background 0.15s',
                            }}
                          >
                            <div
                              style={{
                                width: 44,
                                height: 44,
                                borderRadius: 10,
                                background: m.coverGradient,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 22,
                                flexShrink: 0,
                              }}
                            >
                              {m.coverEmoji}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <p
                                style={{
                                  color: '#F5F0E8',
                                  fontWeight: 600,
                                  fontSize: 14,
                                  margin: '0 0 4px 0',
                                }}
                              >
                                {m.title}
                              </p>
                              <p
                                style={{
                                  color: '#8A9BB0',
                                  fontSize: 12,
                                  margin: 0,
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {m.description}
                              </p>
                            </div>
                            <div
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'flex-end',
                                gap: 6,
                                flexShrink: 0,
                              }}
                            >
                              <span
                                style={{
                                  fontSize: 11,
                                  padding: '3px 9px',
                                  borderRadius: 20,
                                  backgroundColor: badge.bg,
                                  color: badge.color,
                                  border: `1px solid ${badge.border}`,
                                }}
                              >
                                {EMOTION_LABELS[m.emotion]}
                              </span>
                              {m.hasRender && (
                                <span style={{ fontSize: 10, color: '#C9A84C' }}>▶ Rendered</span>
                              )}
                            </div>
                          </div>
                        </Link>
                      )
                    })}
                  </div>
                </div>
              ))}
          </div>

          {/* Life Chapters */}
          <div style={{ position: 'sticky', top: 90 }}>
            <h3 style={{ color: '#F5F0E8', fontSize: 15, fontWeight: 600, margin: '0 0 16px 0' }}>
              Life Chapters
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {CHAPTERS.map((ch, i) => (
                <div
                  key={i}
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.07)',
                    borderRadius: 14,
                    padding: '16px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <span style={{ fontSize: 20 }}>{ch.icon}</span>
                    <div>
                      <p
                        style={{
                          color: '#F5F0E8',
                          fontWeight: 600,
                          fontSize: 13,
                          margin: '0 0 2px 0',
                        }}
                      >
                        {ch.title}
                      </p>
                      <p style={{ color: '#8A9BB0', fontSize: 11, margin: 0 }}>{ch.range}</p>
                    </div>
                  </div>
                  <p
                    style={{
                      color: 'rgba(245,240,232,0.55)',
                      fontSize: 12,
                      lineHeight: 1.5,
                      margin: '0 0 10px 0',
                    }}
                  >
                    {ch.description}
                  </p>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {ch.emotions.map((e) => (
                      <span
                        key={e}
                        style={{
                          fontSize: 10,
                          padding: '2px 8px',
                          borderRadius: 20,
                          backgroundColor: EMOTION_BADGE[e].bg,
                          color: EMOTION_BADGE[e].color,
                          border: `1px solid ${EMOTION_BADGE[e].border}`,
                        }}
                      >
                        {EMOTION_LABELS[e]}
                      </span>
                    ))}
                  </div>
                </div>
              ))}

              {/* Insight card */}
              <div
                style={{
                  backgroundColor: 'rgba(201,168,76,0.06)',
                  border: '1px solid rgba(201,168,76,0.18)',
                  borderRadius: 14,
                  padding: '16px',
                }}
              >
                <p
                  style={{
                    color: '#C9A84C',
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    margin: '0 0 8px 0',
                  }}
                >
                  ✦ AI Insight
                </p>
                <p
                  style={{
                    color: 'rgba(245,240,232,0.7)',
                    fontSize: 12,
                    lineHeight: 1.6,
                    margin: 0,
                  }}
                >
                  Your strongest emotional theme is{' '}
                  <strong style={{ color: '#F59E0B' }}>Nostalgia</strong>. You tend to capture
                  memories in summer, and your most emotional recordings happen on weekends.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .mc-dot:hover { transform: scale(1.3); }
        .mc-row > div:hover {
          border-color: rgba(255,255,255,0.16);
          background: rgba(255,255,255,0.05) !important;
        }
      `}</style>
    </main>
  )
}
