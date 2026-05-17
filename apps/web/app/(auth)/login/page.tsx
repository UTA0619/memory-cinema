'use client'

import { useState } from 'react'
import { signInWithMagicLink, signInWithGoogle, signInWithApple } from '@/lib/supabase/actions'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleMagicLink(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await signInWithMagicLink(email)
      setSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <div className="space-y-4 text-center">
        <div className="text-4xl">✉️</div>
        <h1 className="font-display text-2xl font-bold text-cinema-cream">Check your email</h1>
        <p className="text-cinema-silver">
          We sent a magic link to <span className="text-cinema-gold">{email}</span>
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="font-display text-3xl font-bold text-cinema-cream">Sign In</h1>
        <p className="mt-2 text-cinema-silver">Continue your memory journey</p>
      </div>

      <div className="space-y-3">
        <form action={signInWithGoogle}>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-3 rounded-sm border border-cinema-silver/20 bg-white/5 px-4 py-3 text-cinema-cream transition hover:bg-white/10"
          >
            <GoogleIcon />
            Continue with Google
          </button>
        </form>

        <form action={signInWithApple}>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-3 rounded-sm border border-cinema-silver/20 bg-white/5 px-4 py-3 text-cinema-cream transition hover:bg-white/10"
          >
            <AppleIcon />
            Continue with Apple
          </button>
        </form>
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-cinema-silver/20" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="bg-cinema-black px-2 text-cinema-silver">or</span>
        </div>
      </div>

      <form onSubmit={(e) => void handleMagicLink(e)} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm text-cinema-silver">
            Email address
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1 w-full rounded-sm border border-cinema-silver/20 bg-white/5 px-4 py-3 text-cinema-cream placeholder-cinema-silver/40 outline-none focus:border-cinema-gold focus:ring-1 focus:ring-cinema-gold"
          />
        </div>

        {error && <p className="text-sm text-emotion-grief">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-sm bg-cinema-gold px-4 py-3 font-semibold text-cinema-black transition hover:bg-cinema-gold/90 disabled:opacity-50"
        >
          {loading ? 'Sending…' : 'Send Magic Link'}
        </button>
      </form>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M17.64 9.2a10.34 10.34 0 0 0-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"
        fill="#4285F4"
      />
      <path
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.02-3.71H.96v2.33A9 9 0 0 0 9 18z"
        fill="#34A853"
      />
      <path
        d="M3.98 10.71a5.4 5.4 0 0 1 0-3.42V4.96H.96a9 9 0 0 0 0 8.08l3.02-2.33z"
        fill="#FBBC05"
      />
      <path
        d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.96L4 7.29C4.68 5.16 6.66 3.58 9 3.58z"
        fill="#EA4335"
      />
    </svg>
  )
}

function AppleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 814 1000" fill="currentColor" aria-hidden="true">
      <path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76.5 0-103.7 40.8-165.9 40.8s-105-57.8-155.5-127.4C46 790.7 0 665 0 545.7c0-169 111.6-251.1 220.1-251.1 56.4 0 103.3 37.1 138.4 37.1 33.2 0 85.7-39.5 148.5-39.5 23.9 0 108.4 2 166.5 78.1zm-170.7-78.5c-25.5 32.5-68 58-110.9 58-5.1 0-10.3-.3-15.5-1.2 1.6-36.1 16.3-72 38.8-97.9 22.5-26.2 65.5-50.6 101.5-53.4 1.6 5.2 2 10.7 2 15.5 0 35.4-14.2 74.1-15.9 79z" />
    </svg>
  )
}
