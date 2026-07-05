// instrumentation.ts
// Next.js server startup hook. Warms up the observability module on boot.
// If SENTRY_DSN is not set, captureError() is a no-op — nothing breaks.
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    try {
      // Trigger a no-op call to initialise the module — safe if keys absent
      const { captureError } = await import('./lib/observability')
      captureError  // reference only, no call needed
    } catch {
      // dormant
    }
  }
}
