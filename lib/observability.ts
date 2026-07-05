// lib/observability.ts
// P1.1 Observability — completely rewritten to avoid Turbopack dynamic import warnings.
//
// The previous version used dynamic imports (await import('@sentry/nextjs')) which
// Turbopack tries to resolve at build time even inside try/catch blocks, producing
// "module not found" warnings in the terminal.
//
// This version uses process.env checks + require() wrapped in try/catch.
// require() is evaluated at runtime only when called, so Turbopack never tries
// to bundle the missing packages.
//
// DORMANT UNTIL KEYED — add these to .env.local to activate:
//   SENTRY_DSN=...
//   POSTHOG_API_KEY=...
//   NEXT_PUBLIC_POSTHOG_KEY=...
import 'server-only'

// ── Sentry (server-side error tracking) ──────────────────────────────────────
export async function captureError(
  error: unknown,
  context: Record<string, unknown> = {}
): Promise<void> {
  if (!process.env.SENTRY_DSN) return   // dormant
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Sentry = require('@sentry/nextjs')
    if (!Sentry.__learnos_init) {
      Sentry.init({ dsn: process.env.SENTRY_DSN, tracesSampleRate: 0.1, environment: process.env.NODE_ENV ?? 'development' })
      Sentry.__learnos_init = true
    }
    Sentry.captureException(error, { extra: context })
  } catch {
    // SDK not installed — stay dormant, never crash the caller
  }
}

// ── PostHog (server-side product analytics) ───────────────────────────────────
export async function trackEvent(params: {
  userId: string
  event: string
  properties?: Record<string, unknown>
}): Promise<void> {
  if (!process.env.POSTHOG_API_KEY) return   // dormant
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PostHog } = require('posthog-node')
    const ph = new PostHog(process.env.POSTHOG_API_KEY, {
      host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://app.posthog.com',
      flushAt: 1,
      flushInterval: 0,
    })
    ph.capture({ distinctId: params.userId, event: params.event, properties: params.properties ?? {} })
    await ph.shutdown()
  } catch {
    // SDK not installed — stay dormant
  }
}

// ── Status check ──────────────────────────────────────────────────────────────
export function observabilityStatus() {
  return {
    sentry: Boolean(process.env.SENTRY_DSN),
    posthog: Boolean(process.env.POSTHOG_API_KEY),
    sentryClient: Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN),
    posthogClient: Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY),
  }
}
