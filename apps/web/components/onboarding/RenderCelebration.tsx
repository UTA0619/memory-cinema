'use client'
/* eslint-disable */

import { useEffect, useRef } from 'react'

interface RenderCelebrationProps {
  /** Title of the completed render */
  renderTitle: string
  /** Public share URL for the render */
  shareUrl: string
  /** Called when the user dismisses the celebration */
  onDismiss: () => void
}

/**
 * RenderCelebration
 *
 * Displayed when a user's first (or any) render completes.
 * Shows a confetti animation and prompts the user to share their cinematic memory.
 */
export function RenderCelebration({ renderTitle, shareUrl, onDismiss }: RenderCelebrationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Lightweight canvas confetti — no external dependency
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const pieces: Confetti[] = Array.from({ length: 120 }, () => new Confetti(canvas))

    let animationId: number
    let stopped = false

    function animate() {
      if (stopped) return
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height)
      let allDone = true
      for (const p of pieces) {
        p.update()
        p.draw(ctx!)
        if (!p.done) allDone = false
      }
      if (!allDone) {
        animationId = requestAnimationFrame(animate)
      }
    }

    animationId = requestAnimationFrame(animate)

    return () => {
      stopped = true
      cancelAnimationFrame(animationId)
    }
  }, [])

  async function handleShare() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: renderTitle,
          text: `Watch my cinematic memory: ${renderTitle}`,
          url: shareUrl,
        })
      } catch {
        // User cancelled or share failed — fall through to clipboard
        await copyToClipboard()
      }
    } else {
      await copyToClipboard()
    }
  }

  async function copyToClipboard() {
    try {
      await navigator.clipboard.writeText(shareUrl)
      alert('Link copied to clipboard!')
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebration-title"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/80 px-6 backdrop-blur-sm"
    >
      {/* Confetti canvas */}
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* Card */}
      <div className="relative z-10 w-full max-w-sm rounded-3xl bg-white p-8 text-center shadow-2xl">
        <div className="mb-4 text-5xl" aria-hidden="true">
          🎬
        </div>

        <h2 id="celebration-title" className="mb-2 text-2xl font-bold text-gray-900">
          Your memory is ready!
        </h2>
        <p className="mb-2 text-base font-medium text-gray-700">{renderTitle}</p>
        <p className="mb-8 text-sm text-gray-500">
          Your cinematic render is ready to watch and share with the people you love.
        </p>

        <div className="flex flex-col gap-3">
          <button
            onClick={handleShare}
            className="w-full rounded-2xl bg-black py-4 text-base font-semibold text-white transition-opacity hover:opacity-80"
          >
            Share this memory
          </button>

          <button
            onClick={onDismiss}
            className="w-full rounded-2xl py-4 text-base text-gray-500 transition-colors hover:text-gray-700"
          >
            View my collection
          </button>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Minimal confetti particle
// ---------------------------------------------------------------------------

const COLORS = ['#FF6B6B', '#FFE66D', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD']

class Confetti {
  x: number
  y: number
  vx: number
  vy: number
  color: string
  size: number
  rotation: number
  rotationSpeed: number
  opacity: number
  done = false

  constructor(canvas: HTMLCanvasElement) {
    this.x = Math.random() * canvas.width
    this.y = -10
    this.vx = (Math.random() - 0.5) * 4
    this.vy = Math.random() * 3 + 2
    this.color = COLORS[Math.floor(Math.random() * COLORS.length)]
    this.size = Math.random() * 8 + 4
    this.rotation = Math.random() * Math.PI * 2
    this.rotationSpeed = (Math.random() - 0.5) * 0.2
    this.opacity = 1
  }

  update() {
    this.x += this.vx
    this.y += this.vy
    this.vy += 0.05 // gravity
    this.rotation += this.rotationSpeed
    if (this.y > (canvasHeight ?? 800)) {
      this.opacity -= 0.05
      if (this.opacity <= 0) this.done = true
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save()
    ctx.globalAlpha = Math.max(0, this.opacity)
    ctx.translate(this.x, this.y)
    ctx.rotate(this.rotation)
    ctx.fillStyle = this.color
    ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size * 0.6)
    ctx.restore()
  }
}

// Capture canvas height for boundary check
let canvasHeight: number | null = null
if (typeof window !== 'undefined') {
  canvasHeight = window.innerHeight
}
