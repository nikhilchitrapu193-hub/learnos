// lib/rate-limit.ts
// Lightweight in-memory rate limiter (per-user, per-bucket). Security review
// F-7: protects the key endpoints from brute force / cost abuse.
//
// NOTE: in-memory means per-server-instance. On Vercel serverless this is
// best-effort (each instance has its own map), which is fine as a first layer
// for these low-frequency endpoints. For global limits later, back this with
// Upstash Redis - the call sites won't need to change.

type Bucket = { count: number; resetAt: number }
const buckets = new Map<string, Bucket>()

export type RateLimitResult = { allowed: boolean; retryAfterSec: number }

// allow `limit` actions per `windowSec` for a given key (e.g. `userId:save-key`)
export function rateLimit(key: string, limit: number, windowSec: number): RateLimitResult {
  const now = Date.now()
  const existing = buckets.get(key)

  if (!existing || now >= existing.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowSec * 1000 })
    return { allowed: true, retryAfterSec: 0 }
  }

  if (existing.count < limit) {
    existing.count++
    return { allowed: true, retryAfterSec: 0 }
  }

  return { allowed: false, retryAfterSec: Math.ceil((existing.resetAt - now) / 1000) }
}

// Opportunistic cleanup so the map cannot grow unbounded.
let lastSweep = Date.now()
export function maybeSweep() {
  const now = Date.now()
  if (now - lastSweep < 60_000) return
  lastSweep = now
  for (const [k, b] of buckets) {
    if (now >= b.resetAt) buckets.delete(k)
  }
}
