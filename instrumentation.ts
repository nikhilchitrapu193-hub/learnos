// instrumentation.ts
// P1.1 Next.js instrumentation hook. Runs once on server startup.
// Initialises Sentry when SENTRY_DSN is present; otherwise a no-op.
// Next.js calls register() automatically when this file exists at the root.
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    try {
      const { initSentry } = await import('./lib/observability')
      await initSentry()
    } catch {
      // dormant / SDK not installed
    }
  }
}
