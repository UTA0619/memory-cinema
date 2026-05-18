/**
 * Abuse detection helpers for MemoryCinema API routes.
 *
 * Provides per-IP and per-user rate limiting using an in-memory store backed by
 * a sliding-window counter. For production, swap the in-memory store for
 * Upstash Redis (@upstash/ratelimit) to support multi-instance deployments.
 *
 * Usage:
 *   const result = await checkIpRateLimit(request)
 *   if (!result.allowed) return rateLimitResponse(result)
 */

import { NextRequest, NextResponse } from 'next/server'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface RateLimitResult {
  allowed: boolean
  /** Remaining requests in the current window */
  remaining: number
  /** Unix timestamp (ms) when the window resets */
  resetAt: number
  /** Limit for the current window */
  limit: number
}

// ---------------------------------------------------------------------------
// In-memory sliding window store (single-instance / local dev only)
// ---------------------------------------------------------------------------

interface WindowEntry {
  count: number
  windowStart: number
}

const store = new Map<string, WindowEntry>()

function slidingWindow(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now()
  const entry = store.get(key)

  if (!entry || now - entry.windowStart > windowMs) {
    // Start a new window
    store.set(key, { count: 1, windowStart: now })
    return { allowed: true, remaining: limit - 1, resetAt: now + windowMs, limit }
  }

  entry.count++
  const remaining = Math.max(0, limit - entry.count)
  const resetAt = entry.windowStart + windowMs

  return {
    allowed: entry.count <= limit,
    remaining,
    resetAt,
    limit,
  }
}

// Prune old entries every 5 minutes to avoid unbounded memory growth
setInterval(
  () => {
    const now = Date.now()
    for (const [key, entry] of store) {
      if (now - entry.windowStart > 60_000) store.delete(key)
    }
  },
  5 * 60 * 1000,
)

// ---------------------------------------------------------------------------
// Rate limit configs
// ---------------------------------------------------------------------------

const CONFIGS = {
  /** Default limit for authenticated API calls */
  api: { limit: 300, windowMs: 60_000 },
  /** Tighter limit for auth-related endpoints */
  auth: { limit: 10, windowMs: 60_000 },
  /** Limit for render job creation (expensive operation) */
  render: { limit: 20, windowMs: 60_000 },
  /** Limit for memory uploads */
  upload: { limit: 50, windowMs: 60_000 },
} as const

type LimitType = keyof typeof CONFIGS

// ---------------------------------------------------------------------------
// Public helpers
// ---------------------------------------------------------------------------

/**
 * Check rate limit by client IP address.
 */
export function checkIpRateLimit(request: NextRequest, type: LimitType = 'api'): RateLimitResult {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ??
    request.headers.get('x-real-ip') ??
    'unknown'
  const { limit, windowMs } = CONFIGS[type]
  return slidingWindow(`ip:${type}:${ip}`, limit, windowMs)
}

/**
 * Check rate limit by authenticated user ID.
 * Falls back to IP-based limiting if no user ID is available.
 */
export function checkUserRateLimit(request: NextRequest, type: LimitType = 'api'): RateLimitResult {
  const userId = request.headers.get('x-user-id')
  if (!userId) return checkIpRateLimit(request, type)
  const { limit, windowMs } = CONFIGS[type]
  return slidingWindow(`user:${type}:${userId}`, limit, windowMs)
}

/**
 * Build a 429 Too Many Requests response with standard rate-limit headers.
 */
export function rateLimitResponse(result: RateLimitResult): NextResponse {
  return NextResponse.json(
    { error: 'Too many requests. Please try again later.' },
    {
      status: 429,
      headers: {
        'X-RateLimit-Limit': String(result.limit),
        'X-RateLimit-Remaining': String(result.remaining),
        'X-RateLimit-Reset': String(Math.ceil(result.resetAt / 1000)),
        'Retry-After': String(Math.ceil((result.resetAt - Date.now()) / 1000)),
      },
    },
  )
}

/**
 * Convenience function: check + return error response or null.
 *
 * @example
 *   const denied = checkAndReject(request, 'render')
 *   if (denied) return denied
 */
export function checkAndReject(
  request: NextRequest,
  type: LimitType = 'api',
  by: 'ip' | 'user' = 'user',
): NextResponse | null {
  const result = by === 'ip' ? checkIpRateLimit(request, type) : checkUserRateLimit(request, type)
  return result.allowed ? null : rateLimitResponse(result)
}
