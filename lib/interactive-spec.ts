// lib/interactive-spec.ts  <- NEW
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

// "2^3 x 3 x 5" style, with a caller-supplied multiplication sign
export function formatFactorisation(n: number, times = ' x '): string {
  const f = primeFactors(n)
  if (f.length === 0) return String(Math.floor(Math.abs(n)))
  const groups: string[] = []
  let i = 0
  while (i < f.length) {
    let j = i
    while (j < f.length && f[j] === f[i]) j++
    const power = j - i
    groups.push(power === 1 ? String(f[i]) : `${f[i]}^${power}`)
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
