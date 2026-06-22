// lib/logger.ts
// Hardened: redacts secrets before anything is written to app_logs.
// Security finding F-1: previously an arbitrary `data` object was written
// verbatim, so a careless caller could leak an API key into the database.
// Now every value is scrubbed first. Defense-in-depth: even if a future edit
// passes a request body in, keys never reach storage.
import { getSupabaseAdmin } from './supabase-admin'

export type LogCategory = 'upload' | 'chat' | 'quiz' | 'error' | 'auth' | 'system'

// Field names whose values should always be masked.
const SENSITIVE_KEY = /key|token|secret|password|authorization|api[-_]?key/i

// Value patterns that look like real provider keys (mask regardless of field).
const SECRET_VALUE_PATTERNS: RegExp[] = [
  /sk-[A-Za-z0-9]{10,}/g,          // OpenAI / OpenRouter style
  /jina_[A-Za-z0-9]{10,}/g,        // Jina
  /nvapi-[A-Za-z0-9_-]{10,}/g,     // NVIDIA
  /AIza[A-Za-z0-9_-]{20,}/g,       // Google / Gemini
  /pa-[A-Za-z0-9_-]{10,}/g,        // Voyage
  /gsk_[A-Za-z0-9]{10,}/g,         // Groq
  /csk-[A-Za-z0-9]{10,}/g,         // Cerebras
]

function maskString(s: string): string {
  let out = s
  for (const re of SECRET_VALUE_PATTERNS) out = out.replace(re, '[REDACTED]')
  return out
}

// Recursively redact an arbitrary value before logging. Caps depth to avoid
// pathological objects.
export function redact(value: any, depth = 0): any {
  if (depth > 6) return '[TRUNCATED]'
  if (value == null) return value
  if (typeof value === 'string') return maskString(value)
  if (typeof value === 'number' || typeof value === 'boolean') return value
  if (Array.isArray(value)) return value.map(v => redact(v, depth + 1))
  if (typeof value === 'object') {
    const out: Record<string, any> = {}
    for (const [k, v] of Object.entries(value)) {
      if (SENSITIVE_KEY.test(k)) {
        out[k] = '[REDACTED]'
      } else {
        out[k] = redact(v, depth + 1)
      }
    }
    return out
  }
  return '[UNLOGGABLE]'
}

export async function logEvent(
  category: LogCategory,
  event: string,
  data?: any,
  projectId?: string
) {
  try {
    const supabase = getSupabaseAdmin()
    await supabase.from('app_logs').insert({
      category,
      event: typeof event === 'string' ? maskString(event) : event,
      project_id: projectId ?? null,
      data: data == null ? null : redact(data),
    })
  } catch (err) {
    console.error('Logger failed silently:', err)
  }
}
