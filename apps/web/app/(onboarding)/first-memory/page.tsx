/* eslint-disable */
'use client'
import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'

type UploadState = 'idle' | 'uploading' | 'processing' | 'done'

export default function FirstMemoryPage() {
  const [state, setState] = useState<UploadState>('idle')
  const [preview, setPreview] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.type.startsWith('image/')) setPreview(URL.createObjectURL(file))
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (!file) return
    if (file.type.startsWith('image/')) setPreview(URL.createObjectURL(file))
  }

  async function handleCreate() {
    setState('uploading')
    await new Promise((r) => setTimeout(r, 1600))
    setState('processing')
    await new Promise((r) => setTimeout(r, 1800))
    setState('done')
    setTimeout(() => router.push('/memories'), 1400)
  }

  const busy = state === 'uploading' || state === 'processing'

  const statusMsg =
    state === 'uploading'
      ? '⬆ Uploading your memory…'
      : state === 'processing'
        ? '✦ Generating your first cinematic render…'
        : state === 'done'
          ? '✓ Your first memory is ready!'
          : ''

  return (
    <main
      style={{
        minHeight: '100vh',
        backgroundColor: '#0A0A0F',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 24px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Ambient glow */}
      <div
        style={{
          position: 'absolute',
          top: '40%',
          left: '50%',
          transform: 'translate(-50%,-50%)',
          width: 500,
          height: 300,
          borderRadius: '50%',
          background: 'rgba(201,168,76,0.06)',
          filter: 'blur(120px)',
          pointerEvents: 'none',
        }}
      />

      {/* Film grain */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0.04,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          backgroundSize: '128px 128px',
          zIndex: 9999,
        }}
      />

      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 420 }}>
        {/* Back indicator */}
        <p
          style={{
            color: 'rgba(138,155,176,0.5)',
            fontSize: 12,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            textAlign: 'center',
            marginBottom: 32,
            fontFamily: 'Inter, system-ui, sans-serif',
          }}
        >
          Final step · Add your first memory
        </p>

        {/* Headline */}
        <h1
          style={{
            fontFamily: '"Playfair Display", Georgia, serif',
            color: '#F5F0E8',
            fontSize: 30,
            fontWeight: 700,
            lineHeight: 1.25,
            textAlign: 'center',
            margin: '0 0 10px 0',
          }}
        >
          Add a photo or video
        </h1>
        <p
          style={{
            color: 'rgba(245,240,232,0.55)',
            fontSize: 15,
            textAlign: 'center',
            lineHeight: 1.6,
            margin: '0 0 32px 0',
            fontFamily: 'Inter, system-ui, sans-serif',
          }}
        >
          Pick something you love. We'll turn it into a cinematic film.
        </p>

        {/* Drop zone */}
        <label
          htmlFor="first-memory-upload"
          onDragOver={(e) => {
            e.preventDefault()
            setDragOver(true)
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: 220,
            borderRadius: 20,
            border: `2px dashed ${dragOver ? 'rgba(201,168,76,0.6)' : 'rgba(255,255,255,0.14)'}`,
            backgroundColor: dragOver ? 'rgba(201,168,76,0.05)' : 'rgba(255,255,255,0.02)',
            cursor: busy ? 'default' : 'pointer',
            overflow: 'hidden',
            marginBottom: 22,
            transition: 'border-color 0.2s, background 0.2s',
          }}
        >
          {preview ? (
            <img
              src={preview}
              alt="Memory preview"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: '50%',
                  backgroundColor: 'rgba(201,168,76,0.1)',
                  border: '1px solid rgba(201,168,76,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 26,
                  margin: '0 auto 14px',
                }}
              >
                📸
              </div>
              <span
                style={{
                  color: '#8A9BB0',
                  fontSize: 14,
                  display: 'block',
                  marginBottom: 4,
                  fontFamily: 'Inter, system-ui, sans-serif',
                }}
              >
                Tap to choose or drag a file here
              </span>
              <span
                style={{
                  color: 'rgba(138,155,176,0.5)',
                  fontSize: 12,
                  fontFamily: 'Inter, system-ui, sans-serif',
                }}
              >
                JPG, PNG, MOV, MP4 — up to 100 MB
              </span>
            </div>
          )}
          <input
            id="first-memory-upload"
            ref={fileRef}
            type="file"
            accept="image/*,video/*"
            style={{ display: 'none' }}
            onChange={handleFileChange}
            disabled={busy}
          />
        </label>

        {/* Status */}
        {state !== 'idle' && (
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <p
              style={{
                fontSize: 14,
                color: state === 'done' ? '#2DD4BF' : '#8A9BB0',
                marginBottom: 10,
                fontFamily: 'Inter, system-ui, sans-serif',
              }}
            >
              {statusMsg}
            </p>
            {busy && (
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
                    animation: 'mc-bar 1.6s ease-in-out infinite alternate',
                    width: '40%',
                  }}
                />
              </div>
            )}
          </div>
        )}

        {/* Primary CTA */}
        <button
          onClick={handleCreate}
          disabled={busy || state === 'done'}
          style={{
            width: '100%',
            backgroundColor: busy || state === 'done' ? 'rgba(201,168,76,0.35)' : '#C9A84C',
            color: '#0A0A0F',
            padding: '15px',
            borderRadius: 14,
            fontSize: 15,
            fontWeight: 700,
            border: 'none',
            cursor: busy ? 'not-allowed' : 'pointer',
            boxShadow: busy ? 'none' : '0 0 28px rgba(201,168,76,0.25)',
            transition: 'all 0.2s',
            marginBottom: 12,
            fontFamily: 'Inter, system-ui, sans-serif',
          }}
        >
          {busy ? 'Creating…' : state === 'done' ? '✓ Done!' : 'Create my first memory ✦'}
        </button>

        <button
          onClick={() => router.push('/memories')}
          disabled={busy}
          style={{
            width: '100%',
            backgroundColor: 'transparent',
            color: 'rgba(245,240,232,0.35)',
            padding: '13px',
            borderRadius: 14,
            fontSize: 14,
            border: 'none',
            cursor: busy ? 'not-allowed' : 'pointer',
            fontFamily: 'Inter, system-ui, sans-serif',
          }}
        >
          Skip — I'll do this later
        </button>
      </div>

      <style>{`@keyframes mc-bar { from { margin-left:0 } to { margin-left:60% } }`}</style>
    </main>
  )
}
