export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

interface LogEntry {
  ts: string
  level: LogLevel
  msg: string
  route?: string
  method?: string
  status?: number
  durationMs?: number
  userId?: string
  [key: string]: unknown
}

function log(level: LogLevel, msg: string, fields?: Record<string, unknown>): void {
  const entry: LogEntry = {
    ts: new Date().toISOString(),
    level,
    msg,
    ...fields,
  }
  const line = JSON.stringify(entry)
  if (level === 'error' || level === 'warn') {
    console.error(line)
  } else {
    console.log(line)
  }
}

export const logger = {
  debug: (msg: string, fields?: Record<string, unknown>) => log('debug', msg, fields),
  info: (msg: string, fields?: Record<string, unknown>) => log('info', msg, fields),
  warn: (msg: string, fields?: Record<string, unknown>) => log('warn', msg, fields),
  error: (msg: string, fields?: Record<string, unknown>) => log('error', msg, fields),
}

/**
 * Wraps a Next.js App Router route handler with structured request logging.
 *
 * Usage:
 *   export const GET = withLogger('memories/list', async (req) => { ... })
 */
export function withLogger<_T>(
  route: string,
  handler: (request: Request) => Promise<Response>,
): (request: Request) => Promise<Response> {
  return async (request: Request): Promise<Response> => {
    const start = Date.now()
    const method = request.method
    let status = 200
    try {
      const response = await handler(request)
      status = response.status
      logger.info('request completed', { route, method, status, durationMs: Date.now() - start })
      return response
    } catch (err) {
      status = 500
      logger.error('request failed', {
        route,
        method,
        status,
        durationMs: Date.now() - start,
        error: err instanceof Error ? err.message : String(err),
      })
      throw err
    }
  }
}
