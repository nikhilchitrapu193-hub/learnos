// lib/interactive-spec.ts  <- REPLACE
// Interactive lesson widgets: the settings record stored per teaching entry
// (concept_teaching_entries.interactive_spec) and the pure maths the widgets
// run on. No AI call and no network: every value a student sees in a widget
// is computed here, in the browser, from a handful of numbers.
//
// This module is pure (no server-only import) so both the client widgets and
// the unit tests can use it.

export const WIDGET_KINDS = [
  'quadratic_graph',
  'polynomial_graph',
  'linear_pair',
  'prime_factors',
  'ap_sequence',
  'similar_triangles',
  'bpt',
  'right_triangle',
  'heights_distances',
  'coordinate_points',
  'circle_tangent',
  'sector',
  'solids',
  'grouped_data',
  'probability',
  'number_line',
  'fraction_bars',
  'angle_lines',
  'rect_grid',
  'plot_point',
  'function_plot',
  'venn_sets',
  'counting',
  'vectors_2d',
  'root_explorer',
  'factor_tree',
  // the laboratory widgets (lesson format 3): the student experiments first
  'chair_rows',
  'circle_track',
  'gear_pair',
  'bit_grid',
  'code_breaker',
  'pulse_ring',
  'cycle_sim',
  'paper_fold',
  'float_check',
  'pi_digits',
  'semitone_steps',
] as const

export type WidgetKind = (typeof WIDGET_KINDS)[number]

export type InteractiveSpec = {
  widget: WidgetKind
  // starting values for the controls; every widget has safe defaults
  initial?: Record<string, number>
  // optional variant switch, e.g. solids: 'cylinder_cone'; probability: 'die'
  variant?: string
  // one-line task shown above the widget ("Find a value of c that gives one root")
  task?: string
}

export type SpecCheck = { ok: true; spec: InteractiveSpec } | { ok: false; error: string }

// Validates an unknown value read from the database. Anything that fails is
// simply not rendered: a lesson never breaks because of a bad settings record.
export function validateInteractiveSpec(raw: unknown): SpecCheck {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, error: 'spec must be an object' }
  const r = raw as Record<string, unknown>
  if (typeof r.widget !== 'string' || !(WIDGET_KINDS as readonly string[]).includes(r.widget)) {
    return { ok: false, error: 'unknown widget' }
  }
  const spec: InteractiveSpec = { widget: r.widget as WidgetKind }
  if (r.initial !== undefined) {
    if (!r.initial || typeof r.initial !== 'object' || Array.isArray(r.initial)) {
      return { ok: false, error: 'initial must be an object of numbers' }
    }
    const init: Record<string, number> = {}
    for (const [k, v] of Object.entries(r.initial as Record<string, unknown>)) {
      if (typeof v !== 'number' || !Number.isFinite(v)) return { ok: false, error: `initial.${k} must be a finite number` }
      init[k] = v
    }
    spec.initial = init
  }
  if (r.variant !== undefined) {
    if (typeof r.variant !== 'string' || r.variant.length > 40) return { ok: false, error: 'variant must be a short string' }
    spec.variant = r.variant
  }
  if (r.task !== undefined) {
    if (typeof r.task !== 'string' || r.task.length > 300) return { ok: false, error: 'task must be a string up to 300 chars' }
    spec.task = r.task
  }
  return { ok: true, spec }
}

// ---------------------------------------------------------------------------
// Number helpers
// ---------------------------------------------------------------------------

export function round(n: number, places = 2): number {
  const f = Math.pow(10, places)
  const v = Math.round(n * f) / f
  return Object.is(v, -0) ? 0 : v
}

export function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n))
}

// ---------------------------------------------------------------------------
// Quadratics and polynomials
// ---------------------------------------------------------------------------

export type QuadraticResult =
  | { kind: 'not_quadratic' }
  | { kind: 'two_real'; discriminant: number; roots: [number, number] }
  | { kind: 'equal'; discriminant: 0; roots: [number] }
  | { kind: 'no_real'; discriminant: number; roots: [] }

export function solveQuadratic(a: number, b: number, c: number): QuadraticResult {
  if (a === 0) return { kind: 'not_quadratic' }
  const d = b * b - 4 * a * c
  if (d > 0) {
    const s = Math.sqrt(d)
    const r1 = (-b - s) / (2 * a)
    const r2 = (-b + s) / (2 * a)
    return { kind: 'two_real', discriminant: d, roots: [Math.min(r1, r2), Math.max(r1, r2)] }
  }
  if (d === 0) return { kind: 'equal', discriminant: 0, roots: [-b / (2 * a)] }
  return { kind: 'no_real', discriminant: d, roots: [] }
}

// coefficients highest power first: [p, q, r, s] means p*x^3 + q*x^2 + r*x + s
export function evalPoly(coeffs: number[], x: number): number {
  let y = 0
  for (const k of coeffs) y = y * x + k
  return y
}

// Counts the places where the graph meets the x-axis inside [lo, hi].
// Sampling based: good for the slider ranges the widget allows.
export function countRealZeros(coeffs: number[], lo = -10, hi = 10, steps = 4000): number {
  if (coeffs.every(k => k === 0)) return 0
  let count = 0
  let prev = evalPoly(coeffs, lo)
  if (prev === 0) count++
  for (let i = 1; i <= steps; i++) {
    const x = lo + ((hi - lo) * i) / steps
    const y = evalPoly(coeffs, x)
    if (y === 0) count++
    else if (prev !== 0 && (prev < 0) !== (y < 0)) count++
    prev = y
  }
  return count
}

// ---------------------------------------------------------------------------
// Pair of linear equations  a1 x + b1 y = c1 ,  a2 x + b2 y = c2
// ---------------------------------------------------------------------------

export type LinearPairResult =
  | { kind: 'intersecting'; x: number; y: number }
  | { kind: 'parallel' }
  | { kind: 'coincident' }
  | { kind: 'invalid' }

export function solveLinearPair(a1: number, b1: number, c1: number, a2: number, b2: number, c2: number): LinearPairResult {
  if ((a1 === 0 && b1 === 0) || (a2 === 0 && b2 === 0)) return { kind: 'invalid' }
  const det = a1 * b2 - a2 * b1
  if (det !== 0) return { kind: 'intersecting', x: (c1 * b2 - c2 * b1) / det, y: (a1 * c2 - a2 * c1) / det }
  // lines are parallel or the same line
  const same = a1 * c2 - a2 * c1 === 0 && b1 * c2 - b2 * c1 === 0
  return same ? { kind: 'coincident' } : { kind: 'parallel' }
}

// ---------------------------------------------------------------------------
// Real numbers
// ---------------------------------------------------------------------------

// Every way to split n into two factors bigger than 1, smaller factor first.
// An empty list means n is prime (or too small to split).
export function factorPairs(n: number): [number, number][] {
  const out: [number, number][] = []
  const m = Math.floor(Math.abs(n))
  for (let a = 2; a * a <= m; a++) if (m % a === 0) out.push([a, m / a])
  return out
}

// ---------------------------------------------------------------------------
// Laboratory helpers (pure, so the unit tests can check every one)
// ---------------------------------------------------------------------------

// A small deterministic random generator, so a challenge with the same seed is
// the same challenge (and the tests can know the answer).
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function isPrimeInt(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false
  for (let p = 2; p * p <= n; p++) if (n % p === 0) return false
  return true
}

// The code-breaker challenge: two different primes, sized by level 1 to 4.
export function pickTwoPrimes(level: number, seed: number): [number, number] {
  const lo = [2, 10, 100, 1000][clamp(Math.floor(level), 1, 4) - 1]
  const hi = [9, 99, 999, 9999][clamp(Math.floor(level), 1, 4) - 1]
  const rng = mulberry32(seed)
  const draw = () => {
    for (;;) {
      const n = lo + Math.floor(rng() * (hi - lo + 1))
      if (isPrimeInt(n)) return n
    }
  }
  const p = draw()
  let q = draw()
  while (q === p) q = draw()
  return p < q ? [p, q] : [q, p]
}

// Our own message for the bit-grid laboratory: 1679 = 23 x 73 bits drawn by us
// (the number 10, a rocket and a factor tree). It is NOT the Arecibo message;
// only the length and the idea are borrowed.
export const MESSAGE_LENGTH = 1679
const MESSAGE_HEX = '000000000000000000387f8070ff01618600c30c018618030c300618600c30c018618030ff01f9fe00000000000000000000000000400001c00007c0001fc0003f80007f0000fe0001fc0003f8000630000c600018c000318000630000fe0001fc0003f80007f0000fe0001fc0003f8000ff8003ff800fff803e0f807c1f000280000a80000a000008000000000020000000000000000000000000000e00001c00003800008800020800380e00701c00e038000088000208001c1c0038380070700000000000004101008202000000000000'
export function messageBit(i: number): 0 | 1 {
  if (i < 0 || i >= MESSAGE_LENGTH) return 0
  const nibble = parseInt(MESSAGE_HEX[i >> 2], 16)
  return ((nibble >> (3 - (i & 3))) & 1) as 0 | 1
}

// The years (or ticks) up to span at which two cycles coincide.
export function coincidences(a: number, b: number, span: number): number[] {
  const step = lcm(Math.max(1, Math.floor(a)), Math.max(1, Math.floor(b)))
  const out: number[] = []
  for (let t = step; t <= span && step > 0; t += step) out.push(t)
  return out
}

// pi truncated to a number of decimal places (for the "how many digits does a
// spacecraft need" laboratory).
const PI_30 = '3.141592653589793238462643383279'
export function truncatedPi(digits: number): number {
  return Number(PI_30.slice(0, 2 + clamp(Math.floor(digits), 1, 15)))
}

// The error, in metres, of a circumference computed from truncated pi.
export function circumferenceError(radiusMetres: number, digits: number): number {
  return 2 * radiusMetres * Math.abs(Math.PI - truncatedPi(digits))
}

// A length in metres written in a unit a student can picture.
export function humanLength(metres: number): string {
  const abs = Math.abs(metres)
  if (abs >= 1000) return `${round(metres / 1000, 1)} km`
  if (abs >= 1) return `${round(metres, 2)} m`
  if (abs >= 0.01) return `${round(metres * 100, 2)} cm`
  if (abs >= 0.001) return `${round(metres * 1000, 2)} mm`
  if (abs >= 1e-6) return `${round(metres * 1e6, 2)} micrometres (a hair is about 70)`
  return `${round(metres * 1e9, 2)} nanometres (an atom is about 0.1)`
}

export function primeFactors(n: number): number[] {
  const out: number[] = []
  let m = Math.floor(Math.abs(n))
  if (m < 2) return out
  for (let p = 2; p * p <= m; p++) {
    while (m % p === 0) {
      out.push(p)
      m = m / p
    }
  }
  if (m > 1) out.push(m)
  return out
}

export function hcf(a: number, b: number): number {
  let x = Math.floor(Math.abs(a))
  let y = Math.floor(Math.abs(b))
  while (y !== 0) {
    const t = x % y
    x = y
    y = t
  }
  return x
}

export function lcm(a: number, b: number): number {
  const h = hcf(a, b)
  return h === 0 ? 0 : Math.abs(Math.floor(a) * Math.floor(b)) / h
}

// The figures 0 to 9 as raised figures (character codes, so that this file
// stays plain ASCII).
const RAISED = [0x2070, 0xb9, 0xb2, 0xb3, 0x2074, 0x2075, 0x2076, 0x2077, 0x2078, 0x2079]

// 12 -> the figures 1 and 2 raised, the way a power is written in the textbook
export function raisedFigures(n: number): string {
  return String(Math.floor(Math.abs(n))).split('').map(d => String.fromCharCode(RAISED[Number(d)])).join('')
}

// "2^3 x 3 x 5" style, with a caller-supplied multiplication sign. With
// raised = true the powers are written as raised figures instead of ^3.
export function formatFactorisation(n: number, times = ' x ', raised = false): string {
  const f = primeFactors(n)
  if (f.length === 0) return String(Math.floor(Math.abs(n)))
  const groups: string[] = []
  let i = 0
  while (i < f.length) {
    let j = i
    while (j < f.length && f[j] === f[i]) j++
    const power = j - i
    groups.push(power === 1 ? String(f[i]) : raised ? `${f[i]}${raisedFigures(power)}` : `${f[i]}^${power}`)
    i = j
  }
  return groups.join(times)
}

// ---------------------------------------------------------------------------
// Arithmetic progressions
// ---------------------------------------------------------------------------

export function apTerm(a: number, d: number, n: number): number {
  return a + (n - 1) * d
}

export function apSum(a: number, d: number, n: number): number {
  return (n / 2) * (2 * a + (n - 1) * d)
}

// ---------------------------------------------------------------------------
// Coordinate geometry
// ---------------------------------------------------------------------------

export function distance(x1: number, y1: number, x2: number, y2: number): number {
  return Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1))
}

// point dividing the join of (x1,y1) and (x2,y2) internally in the ratio m:n
export function sectionPoint(x1: number, y1: number, x2: number, y2: number, m: number, n: number): { x: number; y: number } | null {
  if (m + n === 0) return null
  return { x: (m * x2 + n * x1) / (m + n), y: (m * y2 + n * y1) / (m + n) }
}

// ---------------------------------------------------------------------------
// Circles
// ---------------------------------------------------------------------------

// number of tangents from a point at distance d from the centre of a circle of radius r
export function tangentCount(d: number, r: number): 0 | 1 | 2 {
  if (d < r) return 0
  if (d === r) return 1
  return 2
}

export function tangentLength(d: number, r: number): number | null {
  return d >= r ? Math.sqrt(d * d - r * r) : null
}

export function sectorArea(r: number, angleDeg: number): number {
  return (angleDeg / 360) * Math.PI * r * r
}

export function arcLength(r: number, angleDeg: number): number {
  return (angleDeg / 360) * 2 * Math.PI * r
}

// minor segment for angles up to 180 degrees: sector minus the triangle
export function segmentArea(r: number, angleDeg: number): number {
  const rad = (angleDeg * Math.PI) / 180
  return sectorArea(r, angleDeg) - 0.5 * r * r * Math.sin(rad)
}

// ---------------------------------------------------------------------------
// Solids
// ---------------------------------------------------------------------------

export type SolidShape = 'cylinder' | 'cone' | 'sphere' | 'hemisphere' | 'cylinder_cone' | 'cylinder_hemisphere'

export const SOLID_SHAPES: SolidShape[] = ['cylinder', 'cone', 'sphere', 'hemisphere', 'cylinder_cone', 'cylinder_hemisphere']

// h is the cylinder height (or cone height for 'cone'); h2 is the cone height
// in 'cylinder_cone'. Surface area is the OUTSIDE surface of the solid as it
// stands: joined faces are not counted.
export function solidMeasures(shape: SolidShape, r: number, h: number, h2 = h): { surface: number; volume: number } {
  const pi = Math.PI
  switch (shape) {
    case 'cylinder':
      return { surface: 2 * pi * r * (r + h), volume: pi * r * r * h }
    case 'cone': {
      const l = Math.sqrt(r * r + h * h)
      return { surface: pi * r * (r + l), volume: (pi * r * r * h) / 3 }
    }
    case 'sphere':
      return { surface: 4 * pi * r * r, volume: (4 / 3) * pi * r * r * r }
    case 'hemisphere':
      return { surface: 3 * pi * r * r, volume: (2 / 3) * pi * r * r * r }
    case 'cylinder_cone': {
      const l = Math.sqrt(r * r + h2 * h2)
      // base circle + curved cylinder + curved cone
      return { surface: pi * r * r + 2 * pi * r * h + pi * r * l, volume: pi * r * r * h + (pi * r * r * h2) / 3 }
    }
    case 'cylinder_hemisphere':
      // base circle + curved cylinder + curved hemisphere
      return { surface: pi * r * r + 2 * pi * r * h + 2 * pi * r * r, volume: pi * r * r * h + (2 / 3) * pi * r * r * r }
  }
}

// ---------------------------------------------------------------------------
// Grouped data (equal class width, continuous classes)
// ---------------------------------------------------------------------------

export type GroupedStats = {
  total: number
  mean: number | null
  median: number | null
  mode: number | null
  cumulative: number[]
}

export function groupedStats(freqs: number[], start: number, width: number): GroupedStats {
  const total = freqs.reduce((s, f) => s + f, 0)
  const cumulative: number[] = []
  let run = 0
  for (const f of freqs) {
    run += f
    cumulative.push(run)
  }
  if (total === 0 || width <= 0) return { total, mean: null, median: null, mode: null, cumulative }

  // mean: sum of f * class mark / sum of f
  let sum = 0
  freqs.forEach((f, i) => {
    sum += f * (start + i * width + width / 2)
  })
  const mean = sum / total

  // median: l + ((n/2 - cf) / f) * h
  let median: number | null = null
  const half = total / 2
  for (let i = 0; i < freqs.length; i++) {
    if (cumulative[i] >= half && freqs[i] > 0) {
      const cfBefore = i === 0 ? 0 : cumulative[i - 1]
      median = start + i * width + ((half - cfBefore) / freqs[i]) * width
      break
    }
  }

  // mode: l + ((f1 - f0) / (2 f1 - f0 - f2)) * h, modal class = first highest
  let mode: number | null = null
  let mi = 0
  for (let i = 1; i < freqs.length; i++) if (freqs[i] > freqs[mi]) mi = i
  const f1 = freqs[mi]
  const f0 = mi === 0 ? 0 : freqs[mi - 1]
  const f2 = mi === freqs.length - 1 ? 0 : freqs[mi + 1]
  const denom = 2 * f1 - f0 - f2
  if (denom !== 0) mode = start + mi * width + ((f1 - f0) / denom) * width

  return { total, mean, median, mode, cumulative }
}

// ---------------------------------------------------------------------------
// Probability
// ---------------------------------------------------------------------------

export type ProbabilityVariant = 'coin' | 'die' | 'two_coins' | 'balls'

export const PROBABILITY_VARIANTS: ProbabilityVariant[] = ['coin', 'die', 'two_coins', 'balls']

// theoretical probability as favourable / total, for the event each variant uses:
//   coin: a head | die: a number greater than `threshold` | two_coins: exactly one head
//   balls: a red ball from `red` red and `other` other balls
export function theoretical(variant: ProbabilityVariant, p: { threshold?: number; red?: number; other?: number } = {}): { favourable: number; total: number } {
  switch (variant) {
    case 'coin':
      return { favourable: 1, total: 2 }
    case 'die': {
      const t = clamp(Math.floor(p.threshold ?? 4), 0, 6)
      return { favourable: 6 - t, total: 6 }
    }
    case 'two_coins':
      return { favourable: 2, total: 4 }
    case 'balls': {
      const red = Math.max(0, Math.floor(p.red ?? 3))
      const other = Math.max(0, Math.floor(p.other ?? 5))
      return { favourable: red, total: red + other }
    }
  }
}

// One trial. `rand` is injected so tests are deterministic.
export function trialSucceeds(variant: ProbabilityVariant, rand: () => number, p: { threshold?: number; red?: number; other?: number } = {}): boolean {
  switch (variant) {
    case 'coin':
      return rand() < 0.5
    case 'die': {
      const face = 1 + Math.floor(rand() * 6)
      return face > clamp(Math.floor(p.threshold ?? 4), 0, 6)
    }
    case 'two_coins': {
      const a = rand() < 0.5
      const b = rand() < 0.5
      return a !== b
    }
    case 'balls': {
      const t = theoretical('balls', p)
      return t.total > 0 && rand() * t.total < t.favourable
    }
  }
}

// ---------------------------------------------------------------------------
// Fractions (Classes 6 and 7)
// ---------------------------------------------------------------------------
export type Fraction = { n: number; d: number }

// Lowest terms, with the sign carried by the numerator. A zero denominator
// is returned unchanged so the caller can show "not defined".
export function simplifyFraction(n: number, d: number): Fraction {
  if (d === 0) return { n, d }
  const g = hcf(Math.abs(n), Math.abs(d)) || 1
  const sign = d < 0 ? -1 : 1
  return { n: (sign * n) / g, d: (sign * d) / g }
}

export function addFractions(a: Fraction, b: Fraction): Fraction {
  return simplifyFraction(a.n * b.d + b.n * a.d, a.d * b.d)
}

export function multiplyFractions(a: Fraction, b: Fraction): Fraction {
  return simplifyFraction(a.n * b.n, a.d * b.d)
}

// -1 when a is smaller, 0 when equal, 1 when a is larger (positive denominators)
export function compareFractions(a: Fraction, b: Fraction): -1 | 0 | 1 {
  const left = a.n * b.d
  const right = b.n * a.d
  return left < right ? -1 : left > right ? 1 : 0
}

// 7/4 -> 1 and 3/4. Expects a non-negative numerator and a positive denominator.
export function mixedNumber(n: number, d: number): { whole: number; n: number; d: number } {
  const whole = Math.floor(n / d)
  const rest = simplifyFraction(n - whole * d, d)
  return { whole, n: rest.n, d: rest.d }
}

// ---------------------------------------------------------------------------
// Angles (Classes 6, 7 and 11)
// ---------------------------------------------------------------------------
export type AngleKind = 'zero' | 'acute' | 'right' | 'obtuse' | 'straight' | 'reflex' | 'complete'

export function classifyAngle(deg: number): AngleKind {
  if (deg <= 0) return 'zero'
  if (deg < 90) return 'acute'
  if (deg === 90) return 'right'
  if (deg < 180) return 'obtuse'
  if (deg === 180) return 'straight'
  if (deg < 360) return 'reflex'
  return 'complete'
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180
}

// Third angle of a triangle, or null when the two given angles leave no room.
export function thirdAngle(a: number, b: number): number | null {
  const c = 180 - a - b
  return a > 0 && b > 0 && c > 0 ? c : null
}

// ---------------------------------------------------------------------------
// Coordinates (Class 9)
// ---------------------------------------------------------------------------
export type Quadrant = 'I' | 'II' | 'III' | 'IV' | 'x-axis' | 'y-axis' | 'origin'

export function quadrantOf(x: number, y: number): Quadrant {
  if (x === 0 && y === 0) return 'origin'
  if (y === 0) return 'x-axis'
  if (x === 0) return 'y-axis'
  if (x > 0) return y > 0 ? 'I' : 'IV'
  return y > 0 ? 'II' : 'III'
}

// ---------------------------------------------------------------------------
// Graphs of standard functions (Classes 9, 11 and 12)
// ---------------------------------------------------------------------------
export const FUNCTION_KINDS = [
  'linear', 'square', 'cubic', 'modulus', 'signum', 'floor', 'reciprocal',
  'sine', 'cosine', 'tangent', 'exp', 'log', 'arcsin', 'arctan',
] as const

export type FunctionKind = (typeof FUNCTION_KINDS)[number]

// Value of the chosen function at x. Returns NaN outside the domain.
// 'linear' is y = m x + c; 'cubic' is y = x^3 - 3x (it has one maximum and one minimum).
export function evalFunction(kind: FunctionKind, x: number, m = 1, c = 0): number {
  switch (kind) {
    case 'linear': return m * x + c
    case 'square': return x * x
    case 'cubic': return x * x * x - 3 * x
    case 'modulus': return Math.abs(x)
    case 'signum': return x > 0 ? 1 : x < 0 ? -1 : 0
    case 'floor': return Math.floor(x)
    case 'reciprocal': return x === 0 ? NaN : 1 / x
    case 'sine': return Math.sin(x)
    case 'cosine': return Math.cos(x)
    case 'tangent': return Math.abs(Math.cos(x)) < 1e-9 ? NaN : Math.tan(x)
    case 'exp': return Math.exp(x)
    case 'log': return x > 0 ? Math.log(x) : NaN
    case 'arcsin': return x < -1 || x > 1 ? NaN : Math.asin(x)
    case 'arctan': return Math.atan(x)
    default: return NaN
  }
}

// Slope of the graph at x by a central difference. NaN where f is not defined nearby.
export function numericSlope(f: (x: number) => number, x: number, h = 1e-4): number {
  const up = f(x + h)
  const down = f(x - h)
  if (!Number.isFinite(up) || !Number.isFinite(down)) return NaN
  return (up - down) / (2 * h)
}

// Signed area between the graph and the x-axis from a to b (Simpson's rule).
// NaN when the function is not defined somewhere on the interval.
export function numericIntegral(f: (x: number) => number, a: number, b: number, steps = 400): number {
  if (a === b) return 0
  const n = steps % 2 === 0 ? steps : steps + 1
  const h = (b - a) / n
  let sum = f(a) + f(b)
  for (let i = 1; i < n; i++) sum += f(a + i * h) * (i % 2 === 0 ? 2 : 4)
  const out = (sum * h) / 3
  return Number.isFinite(out) ? out : NaN
}

// ---------------------------------------------------------------------------
// Sets (Class 11) and events (Classes 11 and 12)
// ---------------------------------------------------------------------------
export function multiplesUpTo(k: number, n: number): number[] {
  const out: number[] = []
  if (k < 1) return out
  for (let v = k; v <= n; v += k) out.push(v)
  return out
}

export type SetRegions = {
  union: number[]; intersection: number[]; aOnly: number[]; bOnly: number[]; complementA: number[]; neither: number[]
}

export function setRegions(a: number[], b: number[], universe: number[]): SetRegions {
  const inA = new Set(a)
  const inB = new Set(b)
  return {
    union: universe.filter(v => inA.has(v) || inB.has(v)),
    intersection: universe.filter(v => inA.has(v) && inB.has(v)),
    aOnly: universe.filter(v => inA.has(v) && !inB.has(v)),
    bOnly: universe.filter(v => inB.has(v) && !inA.has(v)),
    complementA: universe.filter(v => !inA.has(v)),
    neither: universe.filter(v => !inA.has(v) && !inB.has(v)),
  }
}

// ---------------------------------------------------------------------------
// Counting (Class 11)
// ---------------------------------------------------------------------------
export function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0) return NaN
  let out = 1
  for (let i = 2; i <= n; i++) out *= i
  return out
}

export function nPr(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || r < 0 || r > n) return 0
  let out = 1
  for (let i = 0; i < r; i++) out *= n - i
  return out
}

export function nCr(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || r < 0 || r > n) return 0
  const k = Math.min(r, n - r)
  let out = 1
  for (let i = 1; i <= k; i++) out = (out * (n - k + i)) / i
  return Math.round(out)
}

export function pascalRow(n: number): number[] {
  const row: number[] = []
  for (let r = 0; r <= n; r++) row.push(nCr(n, r))
  return row
}

// ---------------------------------------------------------------------------
// Vectors and 2 x 2 matrices (Class 12)
// ---------------------------------------------------------------------------
export function dot(ax: number, ay: number, bx: number, by: number): number {
  return ax * bx + ay * by
}

// Determinant of the matrix whose columns are a and b. Its size is the area
// of the parallelogram on a and b.
export function det2(ax: number, ay: number, bx: number, by: number): number {
  return ax * by - bx * ay
}

// Angle between two vectors in degrees, or null when either is the zero vector.
export function angleBetween(ax: number, ay: number, bx: number, by: number): number | null {
  const la = Math.hypot(ax, ay)
  const lb = Math.hypot(bx, by)
  if (la === 0 || lb === 0) return null
  return (Math.acos(clamp(dot(ax, ay, bx, by) / (la * lb), -1, 1)) * 180) / Math.PI
}

// ---------------------------------------------------------------------------
// Square roots: rational or irrational (Class 10)
// ---------------------------------------------------------------------------
export function isPerfectSquare(n: number): boolean {
  if (!Number.isInteger(n) || n < 0) return false
  const r = Math.round(Math.sqrt(n))
  return r * r === n
}

// Decimals with 1, 2, 3, ... places that sit just below the square root of n,
// each with its square. For a number that is not a perfect square the squares
// creep up towards n and never reach it.
export function rootApproximations(n: number, places = 4): { value: number; square: number }[] {
  const out: { value: number; square: number }[] = []
  for (let p = 1; p <= places; p++) {
    const k = 10 ** p
    const value = Math.floor(Math.sqrt(n) * k + 1e-9) / k
    out.push({ value, square: round(value * value, 2 * p) })
  }
  return out
}
