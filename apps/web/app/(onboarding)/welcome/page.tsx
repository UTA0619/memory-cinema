/* eslint-disable */
'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

const STEPS = [
  {
    step: 1,
    title: 'Welcome to Memory Cinema',
    description:
      "Transform everyday moments into cinematic memories. Upload photos and videos, and we'll turn them into beautiful films you'll treasure forever.",
    illustration: '🎬',
    accent: '#C9A84C',
  },
  {
    step: 2,
    title: 'Your memories, beautifully rendered',
    description:
      'Our AI analyses the emotion and story in your memories, then crafts a personalised cinematic render with original music, narration, and stunning visuals.',
    illustration: '✨',
    accent: '#818CF8',
  },
  {
    step: 3,
    title: 'Share the moments that matter',
    description:
      'Share your cinematic memories privately with loved ones, or let the world see your story. Every render comes with a beautiful shareable link.',
    illustration: '🎁',
    accent: '#2DD4BF',
  },
]

export default function WelcomePage() {
  const [current, setCurrent] = useState(0)
  const router = useRouter()
  const step = STEPS[current]
  const isLast = current === STEPS.length - 1

  function handleNext() {
    if (isLast) router.push('/first-memory')
    else setCurrent((c) => c + 1)
  }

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
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <div
          style={{
            position: 'absolute',
            top: '35%',
            left: '50%',
            transform: 'translate(-50%,-50%)',
            width: 500,
            height: 300,
            borderRadius: '50%',
            background: `${step.accent}12`,
            filter: 'blur(100px)',
            transition: 'background 0.6s',
          }}
        />
      </div>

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

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          maxWidth: 400,
          textAlign: 'center',
        }}
      >
        {/* Progress dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 48 }}>
          {STEPS.map((_, i) => (
            <div
              key={i}
              style={{
                height: 6,
                borderRadius: 3,
                backgroundColor: i === current ? step.accent : 'rgba(255,255,255,0.15)',
                width: i === current ? 28 : 8,
                transition: 'all 0.35s ease',
                cursor: 'pointer',
              }}
              onClick={() => setCurrent(i)}
            />
          ))}
        </div>

        {/* Illustration */}
        <div
          style={{
            width: 100,
            height: 100,
            borderRadius: '50%',
            backgroundColor: `${step.accent}14`,
            border: `1px solid ${step.accent}30`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 52,
            margin: '0 auto 32px',
            transition: 'all 0.4s ease',
          }}
        >
          {step.illustration}
        </div>

        {/* Text */}
        <h1
          style={{
            fontFamily: '"Playfair Display", Georgia, serif',
            color: '#F5F0E8',
            fontSize: 28,
            fontWeight: 700,
            lineHeight: 1.3,
            margin: '0 0 14px 0',
          }}
        >
          {step.title}
        </h1>
        <p
          style={{
            color: 'rgba(245,240,232,0.6)',
            fontSize: 16,
            lineHeight: 1.7,
            margin: '0 0 48px 0',
            fontFamily: 'Inter, system-ui, sans-serif',
          }}
        >
          {step.description}
        </p>

        {/* Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <button
            onClick={handleNext}
            style={{
              width: '100%',
              backgroundColor: step.accent,
              color: step.accent === '#C9A84C' ? '#0A0A0F' : '#0A0A0F',
              padding: '15px',
              borderRadius: 14,
              fontSize: 15,
              fontWeight: 700,
              border: 'none',
              cursor: 'pointer',
              boxShadow: `0 0 28px ${step.accent}30`,
              transition: 'all 0.3s',
              fontFamily: 'Inter, system-ui, sans-serif',
            }}
          >
            {isLast ? 'Get started ✦' : 'Next →'}
          </button>
          {!isLast && (
            <button
              onClick={() => router.push('/memories')}
              style={{
                width: '100%',
                backgroundColor: 'transparent',
                color: 'rgba(245,240,232,0.4)',
                padding: '14px',
                borderRadius: 14,
                fontSize: 14,
                fontWeight: 400,
                border: 'none',
                cursor: 'pointer',
                fontFamily: 'Inter, system-ui, sans-serif',
              }}
            >
              Skip intro
            </button>
          )}
        </div>

        {/* Step counter */}
        <p
          style={{
            color: 'rgba(138,155,176,0.4)',
            fontSize: 12,
            marginTop: 28,
            fontFamily: 'Inter, system-ui, sans-serif',
          }}
        >
          {current + 1} of {STEPS.length}
        </p>
      </div>
    </main>
  )
}
