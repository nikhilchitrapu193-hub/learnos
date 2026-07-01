// lib/rate-limit-redis.ts
// Distributed rate limiting via Upstash Redis.
// Clients and limiters are cached at module level — one instance per route,
// not one per request. This is the critical fix: creating a new limiter per
// request means the ephemeralCache never persists and Redis counters
// accumulate without the local cache absorbing burst traffic.
import 'server-only'

export type RateLimitResult = {
  allowed: boolean
  remaining: number
  retryAfterSec: number
}

// ─── Per-route limits (matching original rate-limit.ts values) ───────────────
const ROUTE_LIMITS: Record<string, { requests: number; windowSec: number }> = {
  chat:    { requests: 30,  windowSec: 60  },
  quiz:    { requests: 20,  windowSec: 60  },
  rag:     { requests: 10,  windowSec: 60  },
  upload:  { requests: 5,   windowSec: 60  },
  gaps:    { requests: 5,   windowSec: 300 },
  default: { requests: 60,  windowSec: 60  },
}

// ─── Module-level cache: one limiter per route key ───────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const _limiters = new Map<string, any>()
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let _redis: any = null

async function getRedis() {
  if (_redis) return _redis
  const url   = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return null
  const { Redis } = await import('@upstash/redis')
  _redis = new Redis({ url, token })
  return _redis
}

async function getLimiter(routePart: string, requests: number, windowSec: number) {
  const cacheKey = `${routePart}:${requests}:${windowSec}`
  if (_limiters.has(cacheKey)) return _limiters.get(cacheKey)

  const redis = await getRedis()
  if (!redis) return null

  const { Ratelimit } = await import('@upstash/ratelimit')
  // Single shared ephemeralCache per limiter instance — persists across requests
  const limiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(requests, `${windowSec} s`),
    ephemeralCache: new Map(),
    prefix: 'learnos:rl',
    analytics: false,
  })
  _limiters.set(cacheKey, limiter)
  return limiter
}

// ─── Main export ─────────────────────────────────────────────────────────────
export async function rateLimit(
  key: string,
  requests?: number,
  windowSec?: number
): Promise<RateLimitResult> {
  // Global on/off switch — set RATE_LIMITING_ENABLED=false in .env.local to disable
  // Useful during development/testing. Always true in production (default).
  if (process.env.RATE_LIMITING_ENABLED === 'false') {
    return { allowed: true, remaining: 999, retryAfterSec: 0 }
  }
  try {
    const routePart = key.split(':')[1] ?? 'default'
    const config    = ROUTE_LIMITS[routePart] ?? ROUTE_LIMITS.default
    const r = requests  ?? config.requests
    const w = windowSec ?? config.windowSec

    const limiter = await getLimiter(routePart, r, w)
    if (!limiter) {
      console.warn('[rate-limit-redis] Upstash not configured — rate limiting disabled')
      return { allowed: true, remaining: 999, retryAfterSec: 0 }
    }

    const { success, remaining, reset } = await limiter.limit(key)
    const retryAfterSec = success ? 0 : Math.max(0, Math.ceil((reset - Date.now()) / 1000))
    return { allowed: success, remaining, retryAfterSec }
  } catch (err) {
    // Redis unavailable — fail open so a Redis outage never breaks the app
    console.error('[rate-limit-redis] error — failing open:', err instanceof Error ? err.message : err)
    return { allowed: true, remaining: 0, retryAfterSec: 0 }
  }
}

// No-op — Redis TTLs replace in-memory sweep
export function maybeSweep(): void {}
