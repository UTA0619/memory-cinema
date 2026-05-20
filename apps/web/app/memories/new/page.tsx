/* eslint-disable */
'use client'
import { useState, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { NavBar } from '@/components/NavBar'
import { EMOTION_LABELS, EMOTION_BADGE, EMOTION_DOT, type Emotion } from '@/lib/mock-data'

type UploadState = 'idle' | 'uploading' | 'processing' | 'done'

const ALL_EMOTIONS: Emotion[] = ['joy', 'nostalgia', 'melancholy', 'love', 'wonder', 'anticipation']

const EMOTION_EMOJI: Record<Emotion, string> = {
  joy: '☀️',
  nostalgia: '🌿',
  melancholy: '🌧️',
  love: '💛',
  wonder: '✨',
  anticipation: '🌅',
}

export default function NewMemoryPage() {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [selectedEmotion, setSelectedEmotion] = useState<Emotion | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [state, setState] = useState<UploadState>('idle')
  const [step, setStep] = useState<1 | 2 | 3>(1)

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.type.startsWith('image/')) {
      setPreview(URL.createObjectURL(file))
    }
  }

  function canProceedStep1() {
    return title.trim().length >= 2
  }

  function canProceedStep2() {
    return selectedEmotion !== null
  }

  async function handleSubmit() {
    setState('uploading')
    await new Promise((r) => setTimeout(r, 1600))
    setState('processing')
    await new Promise((r) => setTimeout(r, 1800))
    setState('done')
    await new Promise((r) => setTimeout(r, 1200))
    router.push('/memories')
  }

  const progressPct = step === 1 ? 33 : step === 2 ? 66 : 100

  return (
    <main style={{ minHeight: '100vh', backgroundColor: '#0A0A0F' }}>
      <NavBar active="memories" />

      <div style={{ maxWidth: 560, margin: '0 auto', padding: '40px 24px 80px' }}>
        <Link
          href="/memories"
          style={{
            color: '#8A9BB0',
            textDecoration: 'none',
            fontSize: 14,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            marginBottom: 32,
          }}
        >
          ← Back
        </Link>

        <h1
          style={{
            fontFamily: '"Playfair Display", Georgia, serif',
            color: '#F5F0E8',
            fontSize: 30,
            fontWeight: 700,
            margin: '0 0 6px 0',
          }}
        >
          Add a Memory
        </h1>
        <p style={{ color: '#8A9BB0', fontSize: 14, margin: '0 0 28px 0' }}>
          Tell us about a moment that mattered.
        </p>

        {/* Progress bar */}
        <div style={{ marginBottom: 36 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            {(['Details', 'Emotion', 'Photo'] as const).map((label, i) => (
              <span
                key={label}
                style={{
                  fontSize: 12,
                  color: step > i ? '#C9A84C' : step === i + 1 ? '#F5F0E8' : '#8A9BB0',
                  fontWeight: step === i + 1 ? 600 : 400,
                }}
              >
                {label}
              </span>
            ))}
          </div>
          <div
            style={{
              height: 3,
              backgroundColor: 'rgba(255,255,255,0.08)',
              borderRadius: 2,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${progressPct}%`,
                backgroundColor: '#C9A84C',
                borderRadius: 2,
                transition: 'width 0.35s ease',
              }}
            />
          </div>
        </div>

        {/* Step 1: Details */}
        {step === 1 && (
          <div>
            <div style={{ marginBottom: 20 }}>
              <label
                style={{
                  color: '#8A9BB0',
                  fontSize: 13,
                  display: 'block',
                  marginBottom: 8,
                  fontWeight: 500,
                }}
              >
                Memory Title *
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Summer at Grandma's"
                autoFocus
                style={{
                  width: '100%',
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: 12,
                  padding: '13px 16px',
                  color: '#F5F0E8',
                  fontSize: 15,
                  outline: 'none',
                  boxSizing: 'border-box',
                  transition: 'border-color 0.15s',
                }}
              />
            </div>
            <div style={{ marginBottom: 28 }}>
              <label
                style={{
                  color: '#8A9BB0',
                  fontSize: 13,
                  display: 'block',
                  marginBottom: 8,
                  fontWeight: 500,
                }}
              >
                Description <span style={{ color: 'rgba(138,155,176,0.5)' }}>(optional)</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What made this moment special? What do you remember most vividly?"
                rows={4}
                style={{
                  width: '100%',
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: 12,
                  padding: '13px 16px',
                  color: '#F5F0E8',
                  fontSize: 14,
                  outline: 'none',
                  boxSizing: 'border-box',
                  resize: 'vertical',
                  lineHeight: 1.6,
                  fontFamily: 'inherit',
                }}
              />
              <p style={{ color: 'rgba(138,155,176,0.5)', fontSize: 12, marginTop: 6 }}>
                {description.length}/500
              </p>
            </div>
            <button
              onClick={() => setStep(2)}
              disabled={!canProceedStep1()}
              style={{
                width: '100%',
                backgroundColor: canProceedStep1() ? '#C9A84C' : 'rgba(201,168,76,0.25)',
                color: canProceedStep1() ? '#0A0A0F' : 'rgba(201,168,76,0.5)',
                padding: '14px',
                borderRadius: 14,
                fontSize: 15,
                fontWeight: 600,
                border: 'none',
                cursor: canProceedStep1() ? 'pointer' : 'not-allowed',
                transition: 'all 0.15s',
              }}
            >
              Continue →
            </button>
          </div>
        )}

        {/* Step 2: Emotion */}
        {step === 2 && (
          <div>
            <p style={{ color: '#F5F0E8', fontSize: 15, margin: '0 0 20px 0', lineHeight: 1.5 }}>
              What feeling does <strong>"{title}"</strong> bring up most strongly?
            </p>
            <div
              style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 28 }}
            >
              {ALL_EMOTIONS.map((emotion) => {
                const isSelected = selectedEmotion === emotion
                const badge = EMOTION_BADGE[emotion]
                const dot = EMOTION_DOT[emotion]
                return (
                  <button
                    key={emotion}
                    onClick={() => setSelectedEmotion(emotion)}
                    style={{
                      padding: '14px 16px',
                      borderRadius: 14,
                      border: isSelected ? `2px solid ${dot}` : '1px solid rgba(255,255,255,0.1)',
                      backgroundColor: isSelected ? badge.bg : 'rgba(255,255,255,0.03)',
                      cursor: 'pointer',
                      transition: 'all 0.15s',
                      textAlign: 'left',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <span style={{ fontSize: 22 }}>{EMOTION_EMOJI[emotion]}</span>
                    <div>
                      <p
                        style={{
                          color: isSelected ? badge.color : '#F5F0E8',
                          fontWeight: 600,
                          fontSize: 14,
                          margin: 0,
                        }}
                      >
                        {EMOTION_LABELS[emotion]}
                      </p>
                    </div>
                    {isSelected && (
                      <span style={{ marginLeft: 'auto', color: dot, fontSize: 16 }}>✓</span>
                    )}
                  </button>
                )
              })}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={() => setStep(1)}
                style={{
                  flex: 1,
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  color: '#8A9BB0',
                  padding: '13px',
                  borderRadius: 14,
                  fontSize: 14,
                  fontWeight: 500,
                  border: '1px solid rgba(255,255,255,0.1)',
                  cursor: 'pointer',
                }}
              >
                ← Back
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!canProceedStep2()}
                style={{
                  flex: 2,
                  backgroundColor: canProceedStep2() ? '#C9A84C' : 'rgba(201,168,76,0.25)',
                  color: canProceedStep2() ? '#0A0A0F' : 'rgba(201,168,76,0.5)',
                  padding: '13px',
                  borderRadius: 14,
                  fontSize: 15,
                  fontWeight: 600,
                  border: 'none',
                  cursor: canProceedStep2() ? 'pointer' : 'not-allowed',
                  transition: 'all 0.15s',
                }}
              >
                Continue →
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Photo */}
        {step === 3 && (
          <div>
            <p style={{ color: '#8A9BB0', fontSize: 14, margin: '0 0 16px 0' }}>
              Add a photo or video to bring your memory to life.{' '}
              <span style={{ color: 'rgba(138,155,176,0.5)' }}>(optional)</span>
            </p>

            <label
              htmlFor="file-upload"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: 200,
                borderRadius: 16,
                border: '2px dashed rgba(255,255,255,0.15)',
                backgroundColor: 'rgba(255,255,255,0.02)',
                cursor: 'pointer',
                overflow: 'hidden',
                marginBottom: 24,
                transition: 'border-color 0.15s',
              }}
            >
              {preview ? (
                <img
                  src={preview}
                  alt="preview"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <div style={{ textAlign: 'center' }}>
                  <span style={{ fontSize: 40, marginBottom: 10, display: 'block' }}>📸</span>
                  <span style={{ color: '#8A9BB0', fontSize: 14 }}>
                    Tap to choose a photo or video
                  </span>
                  <span
                    style={{
                      color: 'rgba(138,155,176,0.5)',
                      fontSize: 12,
                      display: 'block',
                      marginTop: 4,
                    }}
                  >
                    JPG, PNG, MP4 up to 100MB
                  </span>
                </div>
              )}
              <input
                id="file-upload"
                ref={fileRef}
                type="file"
                accept="image/*,video/*"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />
            </label>

            {/* Summary card */}
            <div
              style={{
                backgroundColor: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 14,
                padding: '16px 18px',
                marginBottom: 24,
              }}
            >
              <p
                style={{
                  color: '#8A9BB0',
                  fontSize: 12,
                  margin: '0 0 10px 0',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  fontWeight: 600,
                }}
              >
                Summary
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#8A9BB0', fontSize: 13 }}>Title</span>
                  <span style={{ color: '#F5F0E8', fontSize: 13, fontWeight: 500 }}>{title}</span>
                </div>
                {selectedEmotion && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#8A9BB0', fontSize: 13 }}>Emotion</span>
                    <span
                      style={{ color: EMOTION_DOT[selectedEmotion], fontSize: 13, fontWeight: 500 }}
                    >
                      {EMOTION_LABELS[selectedEmotion]}
                    </span>
                  </div>
                )}
                {description && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20 }}>
                    <span style={{ color: '#8A9BB0', fontSize: 13, flexShrink: 0 }}>Story</span>
                    <span
                      style={{
                        color: '#F5F0E8',
                        fontSize: 13,
                        textAlign: 'right',
                        lineHeight: 1.4,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        maxWidth: 280,
                      }}
                    >
                      {description}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Status */}
            {state !== 'idle' && (
              <div style={{ textAlign: 'center', marginBottom: 16 }}>
                <p
                  style={{
                    fontSize: 14,
                    color: state === 'done' ? '#2DD4BF' : '#8A9BB0',
                    marginBottom: 8,
                  }}
                >
                  {state === 'uploading'
                    ? '⬆ Uploading your memory…'
                    : state === 'processing'
                      ? '✦ Analysing emotion and story…'
                      : '✓ Memory created! Redirecting…'}
                </p>
                {state !== 'done' && (
                  <div
                    style={{
                      height: 3,
                      backgroundColor: 'rgba(255,255,255,0.06)',
                      borderRadius: 2,
                      maxWidth: 200,
                      margin: '0 auto',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        height: '100%',
                        backgroundColor: '#C9A84C',
                        borderRadius: 2,
                        animation: 'mc-prog 1.6s ease-in-out infinite alternate',
                        width: '45%',
                      }}
                    />
                  </div>
                )}
              </div>
            )}

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={() => setStep(2)}
                disabled={state !== 'idle'}
                style={{
                  flex: 1,
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  color: '#8A9BB0',
                  padding: '13px',
                  borderRadius: 14,
                  fontSize: 14,
                  fontWeight: 500,
                  border: '1px solid rgba(255,255,255,0.1)',
                  cursor: state !== 'idle' ? 'not-allowed' : 'pointer',
                  opacity: state !== 'idle' ? 0.5 : 1,
                }}
              >
                ← Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={state !== 'idle'}
                style={{
                  flex: 2,
                  backgroundColor: state !== 'idle' ? 'rgba(201,168,76,0.4)' : '#C9A84C',
                  color: '#0A0A0F',
                  padding: '13px',
                  borderRadius: 14,
                  fontSize: 15,
                  fontWeight: 700,
                  border: 'none',
                  cursor: state !== 'idle' ? 'not-allowed' : 'pointer',
                  transition: 'all 0.15s',
                  boxShadow: state !== 'idle' ? 'none' : '0 0 20px rgba(201,168,76,0.2)',
                }}
              >
                {state === 'idle' ? 'Create Memory ✦' : 'Creating…'}
              </button>
            </div>

            <Link
              href="/memories"
              style={{
                display: 'block',
                textAlign: 'center',
                color: '#8A9BB0',
                fontSize: 13,
                marginTop: 16,
                textDecoration: 'none',
              }}
            >
              I'll do this later
            </Link>
          </div>
        )}
      </div>

      <style>{`
        @keyframes mc-prog { from { margin-left: 0; } to { margin-left: 55%; } }
      `}</style>
    </main>
  )
}
