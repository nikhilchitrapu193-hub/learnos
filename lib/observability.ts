// lib/observability.ts
// P1.1 Observability. Sentry (errors) + PostHog (product analytics).
//
// DORMANT UNTIL KEYED: every function is a safe no-op when the relevant env
// var is absent. Add keys to .env.local to activate — no code changes needed:
//
//   SENTRY_DSN=...                     (server error tracking)
//   NEXT_PUBLIC_SENTRY_DSN=...         (client error tracking)
//   POSTHOG_API_KEY=...                (server-side events)
//   NEXT_PUBLIC_POSTHOG_KEY=...        (client-side events)
//   NEXT_PUBLIC_POSTHOG_HOST=https://app.posthog.com  (optional, default US cloud)
//
// We intentionally use dynamic imports so the SDKs are only loaded when their
// keys exist — no bundle cost and no boot errors when unconfigured.
import 'server-only'

let sentryInited = false
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let sentry: any = null

// ── Sentry (server) ───────────────────────────────────────────────────────────
export async function initSentry(): Promise<void> {
  if (sentryInited) return
  sentryInited = true
  const dsn = process.env.SENTRY_DSN
  if (!dsn) return   // dormant
  try {
    // @ts-expect-error - optional dependency, only present once installed
    sentry = await import('@sentry/nextjs')
    sentry.init({
      dsn,
      tracesSampleRate: 0.1,
      environment: process.env.NODE_ENV ?? 'development',
    })
  } catch {
    // SDK not installed yet — stay dormant
    sentry = null
  }
}

export async function captureError(error: unknown, context: Record<string, unknown> = {}): Promise<void> {
  if (!process.env.SENTRY_DSN) return
  try {
    if (!sentry) await initSentry()
    if (sentry) sentry.captureException(error, { extra: context })
  } catch {
    // never let telemetry crash the caller
  }
}

// ── PostHog (server-side events) ──────────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let posthog: any = null
let posthogInited = false

async function getPosthog() {
  if (posthogInited) return posthog
  posthogInited = true
  const key = process.env.POSTHOG_API_KEY
  if (!key) return null   // dormant
  try {
    // @ts-expect-error - optional dependency, only present once installed
    const { PostHog } = await import('posthog-node')
    posthog = new PostHog(key, {
      host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://app.posthog.com',
      flushAt: 1,
      flushInterval: 0,
    })
  } catch {
    posthog = null
  }
  return posthog
}

export async function trackEvent(params: {
  userId: string
  event: string
  properties?: Record<string, unknown>
}): Promise<void> {
  if (!process.env.POSTHOG_API_KEY) return   // dormant
  try {
    const ph = await getPosthog()
    if (!ph) return
    ph.capture({
      distinctId: params.userId,
      event: params.event,
      properties: params.properties ?? {},
    })
  } catch {
    // never let telemetry crash the caller
  }
}

// Whether observability is active (useful for a health/status check)
export function observabilityStatus() {
  return {
    sentry: Boolean(process.env.SENTRY_DSN),
    posthog: Boolean(process.env.POSTHOG_API_KEY),
    sentryClient: Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN),
    posthogClient: Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY),
  }
}
