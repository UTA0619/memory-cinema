/**
 * Sentry monitoring helpers for MemoryCinema web app.
 *
 * Usage:
 *   import { captureException, captureMessage } from '@/lib/monitoring'
 *
 * Sentry is initialised lazily so the module is safe to import in any context
 * (Server Components, API routes, Edge middleware) without throwing when the
 * DSN is absent in local development.
 */

interface SentryClient {
  captureException: (err: unknown, context?: Record<string, unknown>) => string
  captureMessage: (message: string, level?: 'info' | 'warning' | 'error') => string
  setUser: (user: { id: string; email?: string } | null) => void
  addBreadcrumb: (crumb: {
    message: string
    category?: string
    data?: Record<string, unknown>
  }) => void
}

let _sentry: SentryClient | null = null

async function getSentry(): Promise<SentryClient | null> {
  if (_sentry) return _sentry

  const dsn = process.env.SENTRY_DSN ?? process.env.NEXT_PUBLIC_SENTRY_DSN
  if (!dsn) return null

  try {
    // Dynamic import so Sentry is only bundled when the DSN is available
    const Sentry = await import('@sentry/nextjs')
    _sentry = {
      captureException: (err, context) => {
        if (context) Sentry.setContext('extra', context)
        return Sentry.captureException(err) ?? ''
      },
      captureMessage: (message, level = 'info') => {
        return Sentry.captureMessage(message, level) ?? ''
      },
      setUser: (user) => Sentry.setUser(user),
      addBreadcrumb: (crumb) => Sentry.addBreadcrumb(crumb),
    }
    return _sentry
  } catch {
    // @sentry/nextjs not installed — fail silently in development
    return null
  }
}

/**
 * Capture an exception and send to Sentry.
 * Falls back to console.error when Sentry is unavailable.
 */
export async function captureException(
  err: unknown,
  context?: Record<string, unknown>,
): Promise<void> {
  const sentry = await getSentry()
  if (sentry) {
    sentry.captureException(err, context)
  } else {
    console.error('[monitoring] captureException', err, context)
  }
}

/**
 * Capture a custom message and send to Sentry.
 * Falls back to console.log/warn/error when Sentry is unavailable.
 */
export async function captureMessage(
  message: string,
  level: 'info' | 'warning' | 'error' = 'info',
): Promise<void> {
  const sentry = await getSentry()
  if (sentry) {
    sentry.captureMessage(message, level)
  } else {
    const fn = level === 'error' ? console.error : level === 'warning' ? console.warn : console.log
    fn(`[monitoring] ${message}`)
  }
}

/**
 * Identify the current user for error reports.
 * Pass `null` to clear the user (e.g. on sign-out).
 */
export async function setMonitoringUser(
  user: { id: string; email?: string } | null,
): Promise<void> {
  const sentry = await getSentry()
  sentry?.setUser(user)
}

/**
 * Add a breadcrumb to the current Sentry event trail.
 */
export async function addBreadcrumb(
  message: string,
  category?: string,
  data?: Record<string, unknown>,
): Promise<void> {
  const sentry = await getSentry()
  sentry?.addBreadcrumb({ message, category, data })
}
