'use client'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 text-center">
      <p className="font-mono text-sm uppercase tracking-widest text-emotion-grief">Error</p>
      <h1 className="font-display text-4xl font-bold text-cinema-cream">Something went wrong</h1>
      <p className="max-w-md text-cinema-silver">{error.message}</p>
      <button
        onClick={reset}
        className="mt-4 rounded-sm bg-cinema-gold px-6 py-2 font-semibold text-cinema-black"
      >
        Try again
      </button>
    </div>
  )
}
