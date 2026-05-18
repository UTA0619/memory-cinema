'use client'

import * as Sentry from '@sentry/nextjs'
import { useEffect } from 'react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    Sentry.captureException(error)
  }, [error])

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center gap-4 bg-cinema-black text-center text-cinema-cream">
        <p className="font-mono text-sm uppercase tracking-widest text-emotion-grief">
          Critical Error
        </p>
        <h1 className="font-display text-4xl font-bold">Something went wrong</h1>
        <button
          onClick={reset}
          className="mt-4 rounded-sm bg-cinema-gold px-6 py-2 font-semibold text-cinema-black"
        >
          Try again
        </button>
      </body>
    </html>
  )
}
