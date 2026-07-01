// lib/error-logger.ts
// Root-cause error logging for LearnOS.
//
// IMPORTANT: This writes to the app_logs table using its REAL schema:
//   columns = (category, event, project_id, data)
// The previous version wrote (level, message, stack_trace, metadata) which
// do NOT exist on app_logs, so every error insert silently failed and not a
// single error was ever recorded. This version is schema-correct.
//
// It also adds root-cause tracing: it walks the Error.cause chain, extracts
// the originating file:line from the stack, and classifies the failure into a
// category so you can see at a glance WHERE and WHY something broke.

import { getSupabaseAdmin } from './supabase-admin'

export type ErrorContext = {
  route?: string
  projectId?: string
  userId?: string
  action?: string
  extra?: Record<string, unknown>
}

// Failure classes let you filter app_logs by the KIND of root cause.
export type FailureClass =
  | 'db'           // Supabase / Postgres / RLS
  | 'ai_provider'  // LLM API failure (rate limit, timeout, empty)
  | 'embedding'    // embedding provider failure
  | 'auth'         // missing/invalid session
  | 'validation'   // bad input
  | 'network'      // fetch/timeout/abort
  | 'storage'      // file storage
  | 'unknown'

// Patterns that map an error message to a failure class. Order matters:
// the first match wins.
const CLASS_PATTERNS: { cls: FailureClass; re: RegExp }[] = [
  { cls: 'auth',         re: /unauthor|not authenticated|requireUser|no session|jwt|401/i },
  { cls: 'db',           re: /supabase|postgres|relation .* does not exist|rls|row-level|violates|duplicate key|search_path|column .* does not exist|pgrst/i },
  { cls: 'ai_provider',  re: /sambanova|groq|cerebras|gemini|openrouter|ollama|rate limit|all ai providers|max_tokens|completion/i },
  { cls: 'embedding',    re: /embedding|jina|voyage|nvidia|pgvector|dimension|768/i },
  { cls: 'storage',      re: /storage|bucket|project-files|upload failed|file too large/i },
  { cls: 'network',      re: /fetch failed|econnrefused|etimedout|abort|network|timeout|enotfound/i },
  { cls: 'validation',   re: /required|invalid|must be|expected|malformed|bad request|400/i },
]

function classify(message: string): FailureClass {
  for (const { cls, re } of CLASS_PATTERNS) {
    if (re.test(message)) return cls
  }
  return 'unknown'
}

// Extract the first app-owned frame (skips node_modules / internal) from a
// stack trace so you get the real file:line that triggered the failure.
function rootFrame(stack?: string): string | null {
  if (!stack) return null
  const lines = stack.split('\n').slice(1) // skip the message line
  for (const line of lines) {
    const trimmed = line.trim()
    // Prefer frames inside the app (lib/, app/) and skip framework internals.
    if (
      /\b(lib|app)[\\/]/.test(trimmed) &&
      !/node_modules|node:internal|webpack-internal/.test(trimmed)
    ) {
      // Pull "(/path/file.ts:line:col)" or "at file.ts:line:col"
      const m = trimmed.match(/\(?([^()\s]+\.tsx?:\d+:\d+)\)?/)
      if (m) return m[1].replace(/^.*[\\/](lib|app)[\\/]/, '$1/')
    }
  }
  // Fallback: first frame with any file:line
  for (const line of lines) {
    const m = line.match(/\(?([^()\s]+\.[a-z]+:\d+:\d+)\)?/i)
    if (m) return m[1]
  }
  return null
}

// Walk the Error.cause chain to find the deepest underlying error.
function unwrapCause(error: unknown): { message: string; stack?: string; depth: number } {
  let current: any = error
  let depth = 0
  let lastError: any = error
  while (current && typeof current === 'object' && 'cause' in current && current.cause) {
    current = current.cause
    lastError = current
    depth++
    if (depth > 8) break // guard against cycles
  }
  if (lastError instanceof Error) {
    return { message: lastError.message, stack: lastError.stack, depth }
  }
  return { message: String(lastError), depth }
}

/**
 * logError - records a structured, root-cause-classified error to app_logs
 * AND to the console. Never throws (logging must not crash the app).
 *
 * Usage in a route catch block:
 *   await logError(err, { route: '/api/project-chat', projectId, userId, action: 'CHAT_FAILED' })
 */
export async function logError(
  error: unknown,
  context: ErrorContext = {}
): Promise<void> {
  const topMessage = error instanceof Error ? error.message : String(error)
  const topStack = error instanceof Error ? error.stack : undefined

  const root = unwrapCause(error)
  const failureClass = classify(root.message || topMessage)
  const originFrame = rootFrame(root.stack || topStack)

  // Build a compact, secret-free payload. We deliberately do NOT store full
  // stacks in the DB (they can be large and leak paths); we store the single
  // most useful frame plus the classification.
  const payload = {
    failureClass,
    route: context.route ?? null,
    userId: context.userId ?? null,
    originFrame,            // e.g. "lib/retrieval.ts:88:21"
    causeDepth: root.depth, // how many .cause hops to the root
    rootMessage: root.message !== topMessage ? root.message.slice(0, 300) : undefined,
    message: topMessage.slice(0, 500),
    ...(context.extra || {}),
  }

  // Console first (always visible in dev, captured by host in prod).
  console.error(`[LearnOS:${failureClass}]`, {
    action: context.action || 'UNHANDLED_ERROR',
    route: context.route,
    origin: originFrame,
    message: topMessage,
    ...(root.message !== topMessage ? { rootCause: root.message } : {}),
  })

  // Forward to Sentry when configured (dormant no-op otherwise).
  try {
    const { captureError } = await import('./observability')
    await captureError(error, { failureClass, route: context.route, action: context.action })
  } catch {
    // never let telemetry crash the request
  }

  // Persist to app_logs using the REAL schema: (category, event, project_id, data)
  try {
    const supabase = getSupabaseAdmin()
    await supabase.from('app_logs').insert({
      category: 'error',
      event: context.action || 'UNHANDLED_ERROR',
      project_id: context.projectId || null,
      data: payload,
    })
  } catch (loggingErr) {
    // Never let logging crash the request. Surface it only on the console.
    console.error('[LearnOS] error-logger failed to persist:', loggingErr)
  }
}

export function logWarning(message: string, context: ErrorContext = {}): void {
  console.warn('[LearnOS:warn]', { message, ...context, timestamp: new Date().toISOString() })
}

export function logInfo(message: string, context: ErrorContext = {}): void {
  if (process.env.NODE_ENV === 'development') {
    console.log('[LearnOS:info]', { message, ...context })
  }
}

/**
 * withErrorLogging - wraps an async handler so any thrown error is logged
 * with full root-cause context before being re-thrown.
 */
export function withErrorLogging<T>(
  fn: () => Promise<T>,
  context: ErrorContext
): Promise<T> {
  return fn().catch(async (err) => {
    await logError(err, context)
    throw err
  })
}

/**
 * safeMessage - returns a client-safe error string. Internal details
 * (DB internals, stack frames, provider names) are mapped to generic
 * messages so routes stop leaking implementation details to the client.
 */
export function safeMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error)
  const cls = classify(raw)
  switch (cls) {
    case 'auth':        return 'You need to sign in to do that.'
    case 'db':          return 'A data error occurred. Please try again.'
    case 'ai_provider': return 'The AI service is temporarily unavailable. Please retry in a moment.'
    case 'embedding':   return 'Could not process the document embeddings. Please retry.'
    case 'storage':     return 'A file storage error occurred.'
    case 'network':     return 'A network error occurred. Please retry.'
    case 'validation':  return raw.slice(0, 200) // validation messages are safe to show
    default:            return 'Something went wrong. Please try again.'
  }
}
