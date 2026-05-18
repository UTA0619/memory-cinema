'use client'
/* eslint-disable */

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface WelcomeStep {
  step: number
  title: string
  description: string
  illustration: string
}

const STEPS: WelcomeStep[] = [
  {
    step: 1,
    title: 'Welcome to Memory Cinema',
    description:
      "Transform your everyday moments into cinematic memories. Upload photos and videos, and we'll turn them into beautiful films you'll treasure forever.",
    illustration: '🎬',
  },
  {
    step: 2,
    title: 'Your memories, beautifully rendered',
    description:
      'Our AI analyses the emotion and story in your memories, then crafts a personalised cinematic render with music, narration, and stunning visuals.',
    illustration: '✨',
  },
  {
    step: 3,
    title: 'Share the moments that matter',
    description:
      'Share your cinematic memories privately with loved ones or showcase them to the world. Every render comes with a beautiful shareable link.',
    illustration: '🎁',
  },
]

export default function WelcomePage() {
  const [currentStep, setCurrentStep] = useState(0)
  const router = useRouter()

  const step = STEPS[currentStep]
  const isLast = currentStep === STEPS.length - 1

  function handleNext() {
    if (isLast) {
      router.push('/onboarding/first-memory')
    } else {
      setCurrentStep((s) => s + 1)
    }
  }

  function handleSkip() {
    router.push('/memories')
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-black px-6 text-white">
      {/* Progress dots */}
      <div className="mb-12 flex gap-2" role="tablist" aria-label="Onboarding progress">
        {STEPS.map((s, i) => (
          <div
            key={s.step}
            role="tab"
            aria-selected={i === currentStep}
            aria-label={`Step ${s.step}`}
            className={`h-2 rounded-full transition-all duration-300 ${
              i === currentStep ? 'w-8 bg-white' : 'w-2 bg-white/30'
            }`}
          />
        ))}
      </div>

      {/* Illustration */}
      <div className="mb-8 text-8xl" aria-hidden="true">
        {step.illustration}
      </div>

      {/* Content */}
      <div className="max-w-sm text-center">
        <h1 className="mb-4 text-3xl font-bold leading-tight">{step.title}</h1>
        <p className="text-lg leading-relaxed text-white/70">{step.description}</p>
      </div>

      {/* Actions */}
      <div className="mt-12 flex w-full max-w-sm flex-col gap-3">
        <button
          onClick={handleNext}
          className="w-full rounded-2xl bg-white py-4 text-base font-semibold text-black transition-opacity hover:opacity-90 active:opacity-80"
        >
          {isLast ? 'Get started' : 'Next'}
        </button>

        {!isLast && (
          <button
            onClick={handleSkip}
            className="w-full rounded-2xl py-4 text-base text-white/50 transition-colors hover:text-white/80"
          >
            Skip intro
          </button>
        )}
      </div>
    </main>
  )
}
