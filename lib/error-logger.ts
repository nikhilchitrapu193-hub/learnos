// lib/error-logger.ts
// Structured error logging - every failure recorded with full context
// Logs to console in dev, and to app_logs table in Supabase

import { getSupabaseAdmin } from './supabase-admin'

export type ErrorContext = {
  route?: string
  projectId?: string
  userId?: string
  action?: string
  extra?: Record<string, unknown>
}

export async function logError(
  error: unknown,
  context: ErrorContext = {}
): Promise<void> {
  const message = error instanceof Error ? error.message : String(error)
  const stack = error instanceof Error ? error.stack : undefined

  // Always log to console with full context
  console.error('[LearnOS Error]', {
    message,
    ...context,
    timestamp: new Date().toISOString(),
  })

  // Log to Supabase app_logs table if available
  try {
    const supabase = getSupabaseAdmin()
    await supabase.from('app_logs').insert({
      level: 'error',
      event: context.action || 'UNHANDLED_ERROR',
      message,
      stack_trace: stack,
      project_id: context.projectId || null,
      metadata: { ...context.extra, route: context.route },
    })
  } catch {
    // Never let logging itself crash the app
  }
}

export function logWarning(message: string, context: ErrorContext = {}): void {
  console.warn('[LearnOS Warning]', { message, ...context, timestamp: new Date().toISOString() })
}

export function logInfo(message: string, context: ErrorContext = {}): void {
  if (process.env.NODE_ENV === 'development') {
    console.log('[LearnOS]', { message, ...context })
  }
}

// Wrap any async route handler with structured error catching
export function withErrorLogging<T>(
  fn: () => Promise<T>,
  context: ErrorContext
): Promise<T> {
  return fn().catch(async (err) => {
    await logError(err, context)
    throw err
  })
}
