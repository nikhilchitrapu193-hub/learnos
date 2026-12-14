// lib/observability.ts  <- REPLACE
// Optional error tracking (Sentry) and product analytics (PostHog), server side.
//
// DORMANT UNTIL KEYED. Add these to .env.local to activate, and install the
// packages (npm install @sentry/nextjs posthog-node):
//   SENTRY_DSN=...
//   POSTHOG_API_KEY=...
//   NEXT_PUBLIC_POSTHOG_KEY=...
//
// The two packages are not in package.json. Each require() below carries a
// "turbopackIgnore" comment so the bundler does not try to resolve a package
// that is not installed (that used to print a "Module not found" warning for
// every page and API route in the dev log). The require runs only when the key
// is set, and a missing package is caught and ignored.
import 'server-only'

// -- Sentry (server-side error tracking) --------------------------------------
export async function captureError(
  error: unknown,
  context: Record<string, unknown> = {}
): Promise<void> {
  if (!process.env.SENTRY_DSN) return   // dormant
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Sentry = require(/* turbopackIgnore: true */ '@sentry/nextjs')
    if (!Sentry.__learnos_init) {
      Sentry.init({ dsn: process.env.SENTRY_DSN, tracesSampleRate: 0.1, environment: process.env.NODE_ENV ?? 'development' })
      Sentry.__learnos_init = true
    }
    Sentry.captureException(error, { extra: context })
  } catch {
    // SDK not installed - stay dormant, never crash the caller
  }
}

// -- PostHog (server-side product analytics) -----------------------------------
export async function trackEvent(params: {
  userId: string
  event: string
  properties?: Record<string, unknown>
}): Promise<void> {
  if (!process.env.POSTHOG_API_KEY) return   // dormant
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PostHog } = require(/* turbopackIgnore: true */ 'posthog-node')
    const ph = new PostHog(process.env.POSTHOG_API_KEY, {
      host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://app.posthog.com',
      flushAt: 1,
      flushInterval: 0,
    })
    ph.capture({ distinctId: params.userId, event: params.event, properties: params.properties ?? {} })
    await ph.shutdown()
  } catch {
    // SDK not installed - stay dormant
  }
}

// -- Status check --------------------------------------------------------------
export function observabilityStatus() {
  return {
    sentry: Boolean(process.env.SENTRY_DSN),
    posthog: Boolean(process.env.POSTHOG_API_KEY),
    sentryClient: Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN),
    posthogClient: Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY),
  }
}
