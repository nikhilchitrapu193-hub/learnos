// lib/answer-check.ts  <- NEW
// Checks an answer a student typed, in the browser, with fixed rules. No AI
// call and no network. A lesson file says what is expected (the "check" of an
// exercise question); these functions compare and reply with one sentence that
// fits the mistake that was made.
//
// Pure: used by the lesson player and by the unit tests.

export type NumberField = { label: string; value: number; tolerance?: number }
// trap: a wrong answer the author expects, with the reply it deserves.
export type NumberTrap = { field: number; value: number; say: string }

// ask: what the student is asked to enter, when that is not the question itself
// (for a proof: its key step).
export type AnswerCheck = (
  | { kind: 'primes'; n: number }
  | { kind: 'numbers'; fields: NumberField[]; traps?: NumberTrap[] }
  | { kind: 'choice'; options: string[]; answer: number; why?: string[] }
) & { ask?: string }

// unread: nothing was judged (an empty box, or text that is not a number), so
// the reply is a request, and it does not count as an attempt.
export type CheckResult = { ok: boolean; say: string; unread?: true }

const TIMES = '\u00d7'

export function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false
  for (let p = 2; p * p <= n; p++) if (n % p === 0) return false
  return true
}

const SUPERSCRIPT: Record<string, string> = {
  '\u2070': '0', '\u00b9': '1', '\u00b2': '2', '\u00b3': '3', '\u2074': '4',
  '\u2075': '5', '\u2076': '6', '\u2077': '7', '\u2078': '8', '\u2079': '9',
}

// '2 x 2 x 5 x 7', '2^2 * 5 * 7', '140 = 2, 2, 5, 7' -> [2, 2, 5, 7].
// null when it cannot be read as whole numbers multiplied together.
export function readFactors(input: string): number[] | null {
  let s = input.trim()
  if (s === '') return null
  // raised figures typed or pasted: 2 with a raised 2 becomes 2^2
  s = s.replace(/[\u2070\u00b9\u00b2\u00b3\u2074-\u2079]+/g, run => '^' + run.split('').map(c => SUPERSCRIPT[c]).join(''))
  // "140 = ..." : keep what follows the equals sign
  if (s.includes('=')) s = s.slice(s.lastIndexOf('=') + 1)
  const parts = s.replace(/[xX*,\u00d7\u00b7]/g, ' ').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return null
  const out: number[] = []
  for (const part of parts) {
    const m = /^(\d{1,9})(?:\^(\d{1,2}))?$/.exec(part)
    if (!m) return null
    const base = Number(m[1])
    const power = m[2] === undefined ? 1 : Number(m[2])
    if (power < 1 || power > 40 || base < 1) return null
    for (let k = 0; k < power; k++) out.push(base)
    if (out.length > 200) return null
  }
  return out
}

export function checkPrimes(n: number, input: string): CheckResult {
  if (input.trim() === '') return { ok: false, say: 'Type your answer first.', unread: true }
  const factors = readFactors(input)
  if (!factors) return { ok: false, say: 'Write whole numbers with x between them, for example 2 x 3 x 5.', unread: true }
  if (factors.includes(1)) return { ok: false, say: 'Leave 1 out: it is not a prime.' }
  let product = 1
  for (const f of factors) {
    product *= f
    if (product > 1e15) return { ok: false, say: `These multiply to far more than ${n}. Check the multiplication.` }
  }
  if (product !== n) return { ok: false, say: `These multiply to ${product}, not ${n}. Check the multiplication.` }
  const composite = factors.find(f => !isPrime(f))
  if (composite !== undefined) {
    let a = 2
    while (composite % a !== 0) a++
    return { ok: false, say: `${composite} is not prime: it still splits into ${a} ${TIMES} ${composite / a}. Keep going.` }
  }
  return { ok: true, say: `Right. Every factor is prime and together they multiply to ${n}.` }
}

// '36', '23,460', '1.5', '3/4', '36 minutes' -> a number. null when no number is found.
export function readNumber(input: string): number | null {
  const s = input.trim().replace(/(\d),(?=\d)/g, '$1').replace(/\u2212/g, '-')
  const m = /^(-?\d+(?:\.\d+)?)(?:\s*\/\s*(\d+(?:\.\d+)?))?(?:\s*[a-zA-Z%\u00b0].*)?$/.exec(s)
  if (!m) return null
  const top = Number(m[1])
  if (m[2] === undefined) return top
  const bottom = Number(m[2])
  return bottom === 0 ? null : top / bottom
}

const near = (a: number, b: number, tolerance: number) => Math.abs(a - b) <= tolerance + 1e-9

export function checkNumbers(fields: NumberField[], inputs: string[], traps: NumberTrap[] = []): CheckResult {
  if (fields.some((_, i) => (inputs[i] ?? '').trim() === '')) {
    return { ok: false, say: fields.length === 1 ? 'Type your answer first.' : 'Fill in every box first.', unread: true }
  }
  const values = fields.map((_, i) => readNumber(inputs[i]))
  const unread = values.findIndex(v => v === null)
  if (unread >= 0) return { ok: false, say: `${fields[unread].label}: write a number.`, unread: true }
  const got = values as number[]
  const right = fields.map((f, i) => near(got[i], f.value, f.tolerance ?? 0))
  if (right.every(Boolean)) return { ok: true, say: 'Right.' }
  if (fields.length === 2 && near(got[0], fields[1].value, fields[1].tolerance ?? 0) && near(got[1], fields[0].value, fields[0].tolerance ?? 0)) {
    return { ok: false, say: 'Those are the right two numbers, in the wrong boxes.' }
  }
  for (const trap of traps) {
    if (!right[trap.field] && got[trap.field] !== undefined && near(got[trap.field], trap.value, 0)) return { ok: false, say: trap.say }
  }
  const wrong = fields.filter((_, i) => !right[i]).map(f => f.label)
  const okOnes = fields.filter((_, i) => right[i]).map(f => f.label)
  const list = (names: string[]) => (names.length <= 1 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1])
  if (fields.length === 1) return { ok: false, say: 'Not yet. Check your working, or take a hint.' }
  return { ok: false, say: `${list(wrong)} ${wrong.length === 1 ? 'is' : 'are'} not right yet.${okOnes.length > 0 ? ` ${list(okOnes)} ${okOnes.length === 1 ? 'is' : 'are'} right.` : ''}` }
}

export function checkChoice(check: { options: string[]; answer: number; why?: string[] }, picked: number): CheckResult {
  const ok = picked === check.answer
  const own = check.why?.[picked]
  return { ok, say: own ?? (ok ? 'Right.' : 'Not this one. Think again, or take a hint.') }
}

const isText = (v: unknown, max: number): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= max

// Validates the "check" of an exercise question read from a lesson file.
export function answerCheckError(raw: unknown, label: string): string | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return `${label}: check must be an object`
  const r = raw as Record<string, unknown>
  if (r.ask !== undefined && !isText(r.ask, 240)) return `${label}: check.ask is empty or too long`
  if (r.kind === 'primes') {
    if (!Number.isInteger(r.n) || (r.n as number) < 4 || (r.n as number) > 1e12 || isPrime(r.n as number)) return `${label}: check.n must be a composite whole number`
    return null
  }
  if (r.kind === 'numbers') {
    if (!Array.isArray(r.fields) || r.fields.length < 1 || r.fields.length > 4) return `${label}: check needs 1 to 4 boxes`
    for (const f of r.fields) {
      const field = (f ?? {}) as Record<string, unknown>
      if (!isText(field.label, 40) || typeof field.value !== 'number' || !Number.isFinite(field.value)) return `${label}: every box needs a label and a value`
      if (field.tolerance !== undefined && (typeof field.tolerance !== 'number' || field.tolerance < 0)) return `${label}: tolerance must be 0 or more`
    }
    if (r.traps !== undefined) {
      if (!Array.isArray(r.traps) || r.traps.length > 8) return `${label}: at most 8 traps`
      for (const t of r.traps) {
        const trap = (t ?? {}) as Record<string, unknown>
        if (!Number.isInteger(trap.field) || (trap.field as number) < 0 || (trap.field as number) >= r.fields.length) return `${label}: a trap names a box that does not exist`
        if (typeof trap.value !== 'number' || !isText(trap.say, 300)) return `${label}: a trap needs a value and a reply`
        if (near(trap.value, (r.fields[trap.field as number] as NumberField).value, 0)) return `${label}: a trap has the right answer as its value`
      }
    }
    return null
  }
  if (r.kind === 'choice') {
    if (!Array.isArray(r.options) || r.options.length < 2 || r.options.length > 5 || !r.options.every(o => isText(o, 200))) return `${label}: check needs 2 to 5 options`
    if (!Number.isInteger(r.answer) || (r.answer as number) < 0 || (r.answer as number) >= r.options.length) return `${label}: check.answer is not one of the options`
    if (new Set(r.options as string[]).size !== r.options.length) return `${label}: two options of the check are the same`
    if (r.why !== undefined && (!Array.isArray(r.why) || r.why.length !== r.options.length || !r.why.every(w => isText(w, 400)))) return `${label}: every option needs its own reply`
    return null
  }
  return `${label}: unknown kind of check`
}
