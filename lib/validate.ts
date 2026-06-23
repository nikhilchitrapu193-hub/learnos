// lib/validate.ts
// Zero-dependency request body validation. Returns a clean 400 instead of
// letting a missing/wrong-typed field blow up downstream as a 500.
//
// Usage:
//   const parsed = validateBody(body, {
//     projectId: 'uuid',
//     question: 'string',
//     mode: 'string?',        // trailing ? = optional
//   })
//   if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 })
//   const { projectId, question, mode } = parsed.value

type FieldType = 'string' | 'uuid' | 'number' | 'boolean' | 'string?' | 'uuid?' | 'number?' | 'boolean?'
type Schema = Record<string, FieldType>

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string }

export function validateBody<T = Record<string, unknown>>(
  body: unknown,
  schema: Schema
): ValidationResult<T> {
  if (typeof body !== 'object' || body === null) {
    return { ok: false, error: 'Request body must be a JSON object.' }
  }
  const obj = body as Record<string, unknown>
  const out: Record<string, unknown> = {}

  for (const [field, rawType] of Object.entries(schema)) {
    const optional = rawType.endsWith('?')
    const type = (optional ? rawType.slice(0, -1) : rawType) as 'string' | 'uuid' | 'number' | 'boolean'
    const val = obj[field]

    if (val === undefined || val === null) {
      if (optional) continue
      return { ok: false, error: `Missing required field: ${field}` }
    }

    switch (type) {
      case 'string':
        if (typeof val !== 'string' || val.trim() === '') {
          return { ok: false, error: `Field ${field} must be a non-empty string.` }
        }
        break
      case 'uuid':
        if (typeof val !== 'string' || !UUID_RE.test(val)) {
          return { ok: false, error: `Field ${field} must be a valid id.` }
        }
        break
      case 'number':
        if (typeof val !== 'number' || Number.isNaN(val)) {
          return { ok: false, error: `Field ${field} must be a number.` }
        }
        break
      case 'boolean':
        if (typeof val !== 'boolean') {
          return { ok: false, error: `Field ${field} must be a boolean.` }
        }
        break
    }
    out[field] = val
  }

  return { ok: true, value: out as T }
}
