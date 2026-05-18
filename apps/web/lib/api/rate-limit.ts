interface RateLimitOptions {
  key: string
  limit: number
  window: number // seconds
}

interface RateLimitResult {
  success: boolean
  remaining: number
  reset: number
}

async function upstashRequest(url: string, token: string, command: string[]): Promise<unknown> {
  const res = await fetch(`${url}/${command.map(encodeURIComponent).join('/')}`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  })
  const json = (await res.json()) as { result: unknown }
  return json.result
}

export async function rateLimit({
  key,
  limit,
  window,
}: RateLimitOptions): Promise<RateLimitResult> {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN

  if (!url || !token) {
    // Fail open in development / when Redis is not configured
    return { success: true, remaining: limit, reset: 0 }
  }

  const now = Math.floor(Date.now() / 1000)
  const windowStart = now - (now % window)
  const redisKey = `rate:${key}:${windowStart}`

  // INCR
  const count = (await upstashRequest(url, token, ['INCR', redisKey])) as number

  if (count === 1) {
    // Set TTL on first request in the window
    await upstashRequest(url, token, ['EXPIRE', redisKey, String(window)])
  }

  const reset = windowStart + window
  const remaining = Math.max(0, limit - count)

  return {
    success: count <= limit,
    remaining,
    reset,
  }
}
