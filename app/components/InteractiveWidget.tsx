'use client'

// app/components/InteractiveWidget.tsx  <- NEW
// The interactive part of an NCERT lesson. A lesson stores only a small
// settings record (see lib/interactive-spec.ts); this file turns that record
// into a live figure the student can change. Everything is calculated in the
// browser: no AI call, no network request, nothing to wait for.
//
// One reusable widget serves many concepts. Adding a concept to a widget is a
// database row, not new code.

import { useState, type ChangeEvent, type CSSProperties, type ReactNode } from 'react'
import {
  apSum, apTerm, arcLength, clamp, countRealZeros, distance, evalPoly, formatFactorisation, groupedStats,
  hcf, lcm, PROBABILITY_VARIANTS, round, sectionPoint, sectorArea, segmentArea, SOLID_SHAPES, solidMeasures,
  solveLinearPair, solveQuadratic, tangentCount, tangentLength, theoretical, trialSucceeds,
  type InteractiveSpec, type ProbabilityVariant, type SolidShape,
} from '@/lib/interactive-spec'

// ---------------------------------------------------------------------------
// Symbols (kept as escapes so this file stays ASCII) and number formatting
// ---------------------------------------------------------------------------
const MINUS = '\u2212'
const TIMES = '\u00d7'
const SQ = '\u00b2'
const CUBE = '\u00b3'
const DEG = '\u00b0'
const PI = '\u03c0'
const THETA = '\u03b8'
const NE = '\u2260'
const APPROX = '\u2248'
const PARALLEL = '\u2225'

function fmt(n: number, places = 2): string {
  return String(round(n, places)).replace('-', MINUS)
}

// "2x^2 - 3x + 1" style text from coefficients, highest power first
function polyText(coeffs: number[]): string {
  const deg = coeffs.length - 1
  let out = ''
  coeffs.forEach((k, i) => {
    if (k === 0) return
    const p = deg - i
    const mag = Math.abs(k)
    const v = p === 0 ? '' : p === 1 ? 'x' : p === 2 ? 'x' + SQ : 'x' + CUBE
    const body = (mag === 1 && p !== 0 ? '' : fmt(mag)) + v
    if (out === '') out = (k < 0 ? MINUS : '') + body
    else out += (k < 0 ? ` ${MINUS} ` : ' + ') + body
  })
  return out === '' ? '0' : out
}

// ---------------------------------------------------------------------------
// Shared building blocks
// ---------------------------------------------------------------------------
const C = {
  line: 'var(--accent)',
  line2: 'var(--amber)',
  point: 'var(--green)',
  warn: 'var(--red)',
  grid: 'var(--border)',
  axis: 'var(--text-muted)',
  text: 'var(--text-secondary)',
}

const sx: Record<string, CSSProperties> = {
  controls: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px 20px', marginBottom: 14 },
  control: { display: 'flex', alignItems: 'center', gap: 10 },
  label: { fontSize: 13, color: 'var(--text-secondary)', minWidth: 78 },
  value: { fontSize: 13, fontWeight: 600, minWidth: 44, textAlign: 'right', color: 'var(--text-primary)' },
  stats: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, marginTop: 14 },
  stat: { background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px' },
  statLabel: { fontSize: 12, color: 'var(--text-muted)' },
  statValue: { fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', marginTop: 2, wordBreak: 'break-word' },
  note: { fontSize: 14, color: 'var(--text-secondary)', marginTop: 12, lineHeight: 1.55 },
  svg: { display: 'block', width: '100%', height: 'auto', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 10 },
  select: { background: 'var(--bg-elevated)', color: 'var(--text-primary)', border: '1px solid var(--border)', borderRadius: 8, padding: '6px 10px', fontSize: 13 },
  button: { background: 'var(--bg-elevated)', color: 'var(--text-primary)', border: '1px solid var(--border)', borderRadius: 8, padding: '7px 14px', fontSize: 13, cursor: 'pointer' },
  number: { background: 'var(--bg-elevated)', color: 'var(--text-primary)', border: '1px solid var(--border)', borderRadius: 8, padding: '6px 10px', fontSize: 14, width: 110 },
}

function Slider(p: { label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (v: number) => void }) {
  return (
    <label style={sx.control}>
      <span style={sx.label}>{p.label}</span>
      <input
        type="range" min={p.min} max={p.max} step={p.step ?? 1} value={p.value}
        onChange={e => p.onChange(Number(e.target.value))}
        style={{ flex: 1, accentColor: 'var(--accent)' }}
        aria-label={p.label}
      />
      <span style={sx.value}>{fmt(p.value)}{p.unit ?? ''}</span>
    </label>
  )
}

function Stat(p: { label: string; value: string }) {
  return (
    <div style={sx.stat}>
      <div style={sx.statLabel}>{p.label}</div>
      <div style={sx.statValue}>{p.value}</div>
    </div>
  )
}

function init(spec: InteractiveSpec, key: string, fallback: number): number {
  const v = spec.initial?.[key]
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback
}

// Coordinate plane, 680 x 340, origin in the middle.
const W = 680
const H = 340
function plane(xr: number, yr: number) {
  return {
    px: (x: number) => W / 2 + (x * (W / 2)) / xr,
    py: (y: number) => H / 2 - (y * (H / 2)) / yr,
  }
}

function PlaneFrame(p: { xr: number; yr: number; xStep?: number; yStep?: number; label: string; children: ReactNode }) {
  const { px, py } = plane(p.xr, p.yr)
  const xs: number[] = []
  const ys: number[] = []
  const xStep = p.xStep ?? 1
  const yStep = p.yStep ?? 2
  for (let x = -Math.floor(p.xr / xStep) * xStep; x <= p.xr; x += xStep) if (x !== 0) xs.push(x)
  for (let y = -Math.floor(p.yr / yStep) * yStep; y <= p.yr; y += yStep) if (y !== 0) ys.push(y)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={sx.svg} role="img" aria-label={p.label}>
      {xs.map(x => (
        <g key={'x' + x}>
          <line x1={px(x)} y1={0} x2={px(x)} y2={H} style={{ stroke: C.grid, strokeWidth: 1 }} />
          <text x={px(x)} y={H / 2 + 14} textAnchor="middle" style={{ fontSize: 11, fill: C.axis }}>{fmt(x)}</text>
        </g>
      ))}
      {ys.map(y => (
        <g key={'y' + y}>
          <line x1={0} y1={py(y)} x2={W} y2={py(y)} style={{ stroke: C.grid, strokeWidth: 1 }} />
          <text x={W / 2 - 6} y={py(y) + 4} textAnchor="end" style={{ fontSize: 11, fill: C.axis }}>{fmt(y)}</text>
        </g>
      ))}
      <line x1={0} y1={H / 2} x2={W} y2={H / 2} style={{ stroke: C.axis, strokeWidth: 1.2 }} />
      <line x1={W / 2} y1={0} x2={W / 2} y2={H} style={{ stroke: C.axis, strokeWidth: 1.2 }} />
      {p.children}
    </svg>
  )
}

function curvePath(f: (x: number) => number, xr: number, yr: number): string {
  const { py } = plane(xr, yr)
  let d = ''
  for (let i = 0; i <= W; i += 4) {
    const x = ((i - W / 2) * xr) / (W / 2)
    const y = clamp(py(f(x)), -60, H + 60)
    d += (i === 0 ? 'M' : 'L') + i + ' ' + y.toFixed(1) + ' '
  }
  return d
}

// ---------------------------------------------------------------------------
// 1. Quadratic graph: y = ax^2 + bx + c
// ---------------------------------------------------------------------------
function QuadraticGraph({ spec }: { spec: InteractiveSpec }) {
  const [a, setA] = useState(init(spec, 'a', 1))
  const [b, setB] = useState(init(spec, 'b', -2))
  const [c, setC] = useState(init(spec, 'c', -3))
  const XR = 6.8
  const YR = 10
  const { px, py } = plane(XR, YR)
  const r = solveQuadratic(a, b, c)
  let rootsText = ''
  let note = ''
  if (r.kind === 'not_quadratic') {
    rootsText = 'Not a quadratic'
    note = `With a = 0 the x${SQ} term disappears and the graph is a straight line. This is why a quadratic equation needs a ${NE} 0.`
  } else if (r.kind === 'two_real') {
    rootsText = `x = ${fmt(r.roots[0])} and ${fmt(r.roots[1])}`
    note = 'The discriminant is positive: the curve crosses the x-axis twice, so there are two distinct real roots.'
  } else if (r.kind === 'equal') {
    rootsText = `x = ${fmt(r.roots[0])} (two equal roots)`
    note = 'The discriminant is zero: the curve only touches the x-axis, so the two roots are equal.'
  } else {
    rootsText = 'No real roots'
    note = 'The discriminant is negative: the curve never reaches the x-axis, so there are no real roots.'
  }
  const roots: number[] = r.kind === 'two_real' || r.kind === 'equal' ? [...r.roots] : []
  return (
    <div>
      <div style={sx.controls}>
        <Slider label="a" value={a} min={-3} max={3} step={0.5} onChange={setA} />
        <Slider label="b" value={b} min={-8} max={8} onChange={setB} />
        <Slider label="c" value={c} min={-8} max={8} onChange={setC} />
      </div>
      <PlaneFrame xr={XR} yr={YR} yStep={4} label="Graph of the quadratic polynomial">
        <path d={curvePath(x => a * x * x + b * x + c, XR, YR)} fill="none" style={{ stroke: C.line, strokeWidth: 2.5 }} />
        {roots.filter(x => Math.abs(x) <= XR).map((x, i) => (
          <circle key={i} cx={px(x)} cy={py(0)} r={6} style={{ fill: C.point }} />
        ))}
      </PlaneFrame>
      <div style={sx.stats}>
        <Stat label="Equation" value={`${polyText([a, b, c])} = 0`} />
        <Stat label={`Discriminant b${SQ} ${MINUS} 4ac`} value={r.kind === 'not_quadratic' ? MINUS : fmt(r.discriminant)} />
        <Stat label="Roots" value={rootsText} />
        {a !== 0 && <Stat label={`Sum of zeroes ${MINUS}b/a`} value={fmt(-b / a)} />}
        {a !== 0 && <Stat label="Product of zeroes c/a" value={fmt(c / a)} />}
      </div>
      <p style={sx.note}>{note}</p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 2. Polynomial graph: zeroes are where the graph meets the x-axis
// ---------------------------------------------------------------------------
function PolynomialGraph({ spec }: { spec: InteractiveSpec }) {
  const [p3, setP3] = useState(init(spec, 'p', 0))
  const [p2, setP2] = useState(init(spec, 'q', 1))
  const [p1, setP1] = useState(init(spec, 'r', 0))
  const [p0, setP0] = useState(init(spec, 's', -4))
  const XR = 6.8
  const YR = 10
  const coeffs = [p3, p2, p1, p0]
  const degree = p3 !== 0 ? 3 : p2 !== 0 ? 2 : p1 !== 0 ? 1 : 0
  const zeros = countRealZeros(coeffs, -XR, XR)
  const names = ['constant', 'linear', 'quadratic', 'cubic']
  return (
    <div>
      <div style={sx.controls}>
        <Slider label={`x${CUBE} coefficient`} value={p3} min={-2} max={2} step={0.5} onChange={setP3} />
        <Slider label={`x${SQ} coefficient`} value={p2} min={-3} max={3} step={0.5} onChange={setP2} />
        <Slider label="x coefficient" value={p1} min={-8} max={8} onChange={setP1} />
        <Slider label="constant" value={p0} min={-8} max={8} onChange={setP0} />
      </div>
      <PlaneFrame xr={XR} yr={YR} yStep={4} label="Graph of the polynomial">
        <path d={curvePath(x => evalPoly(coeffs, x), XR, YR)} fill="none" style={{ stroke: C.line, strokeWidth: 2.5 }} />
      </PlaneFrame>
      <div style={sx.stats}>
        <Stat label="Polynomial" value={`p(x) = ${polyText(coeffs)}`} />
        <Stat label="Degree" value={`${degree} (${names[degree]})`} />
        <Stat label="Times the graph meets the x-axis here" value={String(zeros)} />
      </div>
      <p style={sx.note}>
        Each point where the graph meets the x-axis is a zero of the polynomial. A polynomial of degree {degree} can have at most {degree} zero{degree === 1 ? '' : 'es'}; this one shows {zeros} in the part of the graph you can see.
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 3. Pair of linear equations: a1 x + b1 y = c1 and a2 x + b2 y = c2
// ---------------------------------------------------------------------------
function lineEnds(a: number, b: number, c: number, xr: number, yr: number): [number, number, number, number] | null {
  if (a === 0 && b === 0) return null
  if (b === 0) return [c / a, -yr, c / a, yr]
  return [-xr, (c + a * xr) / b, xr, (c - a * xr) / b]
}

function LinearPair({ spec }: { spec: InteractiveSpec }) {
  const [a1, setA1] = useState(init(spec, 'a1', 1))
  const [b1, setB1] = useState(init(spec, 'b1', 1))
  const [c1, setC1] = useState(init(spec, 'c1', 5))
  const [a2, setA2] = useState(init(spec, 'a2', 2))
  const [b2, setB2] = useState(init(spec, 'b2', -1))
  const [c2, setC2] = useState(init(spec, 'c2', 4))
  const XR = 10
  const YR = 10
  const { px, py } = plane(XR, YR)
  const r = solveLinearPair(a1, b1, c1, a2, b2, c2)
  const l1 = lineEnds(a1, b1, c1, XR, YR)
  const l2 = lineEnds(a2, b2, c2, XR, YR)
  const eq = (a: number, b: number, c: number) => {
    const left = [a !== 0 ? `${a === 1 ? '' : a === -1 ? MINUS : fmt(a)}x` : '', b !== 0 ? `${b < 0 ? MINUS : a !== 0 ? '+' : ''} ${Math.abs(b) === 1 ? '' : fmt(Math.abs(b))}y` : '']
      .filter(Boolean).join(' ')
    return `${left || '0'} = ${fmt(c)}`
  }
  const ratio = (m: number, n: number) => (n === 0 ? 'not defined' : fmt(m / n, 3))
  const result =
    r.kind === 'intersecting' ? `One solution: x = ${fmt(r.x)}, y = ${fmt(r.y)}`
    : r.kind === 'parallel' ? 'No solution'
    : r.kind === 'coincident' ? 'Infinitely many solutions'
    : 'Not a pair of lines'
  const note =
    r.kind === 'intersecting' ? `The ratios a${'\u2081'}/a${'\u2082'} and b${'\u2081'}/b${'\u2082'} are different, so the lines cross at exactly one point. The pair is consistent.`
    : r.kind === 'parallel' ? 'The first two ratios are equal but the third is different, so the lines are parallel and never meet. The pair is inconsistent.'
    : r.kind === 'coincident' ? 'All three ratios are equal, so both equations describe the same line. The pair is dependent and consistent.'
    : 'Each equation needs at least one of x or y.'
  return (
    <div>
      <div style={sx.controls}>
        <Slider label={`a${'\u2081'}`} value={a1} min={-5} max={5} onChange={setA1} />
        <Slider label={`b${'\u2081'}`} value={b1} min={-5} max={5} onChange={setB1} />
        <Slider label={`c${'\u2081'}`} value={c1} min={-12} max={12} onChange={setC1} />
        <Slider label={`a${'\u2082'}`} value={a2} min={-5} max={5} onChange={setA2} />
        <Slider label={`b${'\u2082'}`} value={b2} min={-5} max={5} onChange={setB2} />
        <Slider label={`c${'\u2082'}`} value={c2} min={-12} max={12} onChange={setC2} />
      </div>
      <PlaneFrame xr={XR} yr={YR} xStep={2} label="Graphs of the two linear equations">
        {l1 && <line x1={px(l1[0])} y1={py(l1[1])} x2={px(l1[2])} y2={py(l1[3])} style={{ stroke: C.line, strokeWidth: 2.5 }} />}
        {l2 && <line x1={px(l2[0])} y1={py(l2[1])} x2={px(l2[2])} y2={py(l2[3])} style={{ stroke: C.line2, strokeWidth: 2.5, strokeDasharray: r.kind === 'coincident' ? '8 6' : undefined }} />}
        {r.kind === 'intersecting' && Math.abs(r.x) <= XR && Math.abs(r.y) <= YR && (
          <circle cx={px(r.x)} cy={py(r.y)} r={6} style={{ fill: C.point }} />
        )}
      </PlaneFrame>
      <div style={sx.stats}>
        <Stat label="Equation 1 (blue)" value={eq(a1, b1, c1)} />
        <Stat label="Equation 2 (amber)" value={eq(a2, b2, c2)} />
        <Stat label={`a${'\u2081'}/a${'\u2082'} , b${'\u2081'}/b${'\u2082'} , c${'\u2081'}/c${'\u2082'}`} value={`${ratio(a1, a2)} , ${ratio(b1, b2)} , ${ratio(c1, c2)}`} />
        <Stat label="Result" value={result} />
      </div>
      <p style={sx.note}>{note}</p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 4. Prime factorisation, HCF and LCM
// ---------------------------------------------------------------------------
function PrimeFactors({ spec }: { spec: InteractiveSpec }) {
  const single = spec.variant === 'single'
  const [m, setM] = useState(init(spec, 'm', 96))
  const [n, setN] = useState(init(spec, 'n', 404))
  const [err, setErr] = useState('')
  const take = (set: (v: number) => void) => (e: ChangeEvent<HTMLInputElement>) => {
    const v = Math.floor(Number(e.target.value))
    if (!Number.isFinite(v) || v < 2 || v > 99999) {
      setErr('Enter a whole number from 2 to 99999.')
      return
    }
    setErr('')
    set(v)
  }
  const times = ` ${TIMES} `
  const h = hcf(m, n)
  const l = lcm(m, n)
  return (
    <div>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <label style={sx.control}><span style={sx.label}>{single ? 'Number' : 'First number'}</span>
          <input type="number" min={2} max={99999} defaultValue={m} onChange={take(setM)} style={sx.number} /></label>
        {!single && (
          <label style={sx.control}><span style={sx.label}>Second number</span>
            <input type="number" min={2} max={99999} defaultValue={n} onChange={take(setN)} style={sx.number} /></label>
        )}
      </div>
      {err && <p style={{ ...sx.note, color: C.warn, marginTop: 8 }}>{err}</p>}
      <div style={sx.stats}>
        <Stat label={`Prime factors of ${m}`} value={formatFactorisation(m, times)} />
        {!single && <Stat label={`Prime factors of ${n}`} value={formatFactorisation(n, times)} />}
        {!single && <Stat label="HCF (smallest power of each common prime)" value={String(h)} />}
        {!single && <Stat label="LCM (greatest power of every prime)" value={String(l)} />}
        {!single && <Stat label={`HCF ${TIMES} LCM`} value={`${h} ${TIMES} ${l} = ${h * l}`} />}
        {!single && <Stat label="Product of the two numbers" value={`${m} ${TIMES} ${n} = ${m * n}`} />}
      </div>
      <p style={sx.note}>
        {single
          ? 'However you start splitting the number, you always end with the same primes. Only their order can change.'
          : `For any two positive integers, HCF ${TIMES} LCM equals the product of the two numbers. Change the numbers and check that the last two boxes always agree.`}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 5. Arithmetic progression
// ---------------------------------------------------------------------------
function ApSequence({ spec }: { spec: InteractiveSpec }) {
  const [a, setA] = useState(init(spec, 'a', 2))
  const [d, setD] = useState(init(spec, 'd', 3))
  const [n, setN] = useState(init(spec, 'n', 10))
  const terms = Array.from({ length: n }, (_, i) => apTerm(a, d, i + 1))
  const peak = Math.max(1, ...terms.map(t => Math.abs(t)))
  const bw = (W - 40) / n
  const mid = H / 2
  return (
    <div>
      <div style={sx.controls}>
        <Slider label="First term a" value={a} min={-10} max={10} onChange={setA} />
        <Slider label="Difference d" value={d} min={-5} max={5} onChange={setD} />
        <Slider label="Terms n" value={n} min={2} max={20} onChange={setN} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={sx.svg} role="img" aria-label="Terms of the arithmetic progression as bars">
        <line x1={0} y1={mid} x2={W} y2={mid} style={{ stroke: C.axis, strokeWidth: 1.2 }} />
        {terms.map((t, i) => {
          const hgt = (Math.abs(t) / peak) * (mid - 30)
          const x = 20 + i * bw
          return (
            <g key={i}>
              <rect x={x + 3} y={t >= 0 ? mid - hgt : mid} width={Math.max(4, bw - 6)} height={hgt} rx={3} style={{ fill: i === n - 1 ? C.point : C.line }} />
              {n <= 14 && <text x={x + bw / 2} y={t >= 0 ? mid - hgt - 6 : mid + hgt + 14} textAnchor="middle" style={{ fontSize: 11, fill: C.text }}>{fmt(t)}</text>}
            </g>
          )
        })}
      </svg>
      <div style={sx.stats}>
        <Stat label="Progression" value={`${terms.slice(0, 4).map(t => fmt(t)).join(', ')}, ...`} />
        <Stat label={`nth term a + (n ${MINUS} 1)d`} value={`${fmt(a)} + (${n} ${MINUS} 1) ${TIMES} ${fmt(d)} = ${fmt(apTerm(a, d, n))}`} />
        <Stat label={`Sum of ${n} terms`} value={`${n}/2 ${TIMES} [2 ${TIMES} ${fmt(a)} + (${n} ${MINUS} 1) ${TIMES} ${fmt(d)}] = ${fmt(apSum(a, d, n))}`} />
      </div>
      <p style={sx.note}>
        {d === 0 ? 'With d = 0 every term is the same. It is still an AP: the common difference is zero.'
          : `Each bar is ${fmt(Math.abs(d))} ${d > 0 ? 'more' : 'less'} than the one before it. That fixed step is the common difference d.`}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 6. Similar triangles: one scale factor for sides, its square for areas
// ---------------------------------------------------------------------------
function SimilarTriangles({ spec }: { spec: InteractiveSpec }) {
  const [k, setK] = useState(init(spec, 'k', 1.5))
  const base = { ab: 4, bc: 5, ca: 6 }
  const u = 30
  // triangle with sides AB=4, BC=5, CA=6: A at origin, B on the x-axis
  const cx0 = (base.ab * base.ab + base.ca * base.ca - base.bc * base.bc) / (2 * base.ab)
  const cy0 = Math.sqrt(base.ca * base.ca - cx0 * cx0)
  const tri = (ox: number, oy: number, s: number) =>
    `${ox},${oy} ${ox + base.ab * u * s},${oy} ${ox + cx0 * u * s},${oy - cy0 * u * s}`
  const area = 0.5 * base.ab * cy0
  return (
    <div>
      <div style={sx.controls}>
        <Slider label="Scale factor" value={k} min={0.5} max={2} step={0.25} onChange={setK} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={sx.svg} role="img" aria-label="Two similar triangles">
        <polygon points={tri(40, 310, 1)} style={{ fill: 'none', stroke: C.line, strokeWidth: 2.5 }} />
        <polygon points={tri(260, 310, k)} style={{ fill: 'none', stroke: C.line2, strokeWidth: 2.5 }} />
        <text x={40} y={330} style={{ fontSize: 12, fill: C.text }}>Triangle ABC</text>
        <text x={260} y={330} style={{ fontSize: 12, fill: C.text }}>Triangle DEF</text>
      </svg>
      <div style={sx.stats}>
        <Stat label="Sides of ABC" value={`${base.ab}, ${base.bc}, ${base.ca}`} />
        <Stat label="Sides of DEF" value={`${fmt(base.ab * k)}, ${fmt(base.bc * k)}, ${fmt(base.ca * k)}`} />
        <Stat label="Ratio of corresponding sides" value={`${fmt(k)} for every pair`} />
        <Stat label="Ratio of areas" value={`${fmt(area * k * k)} / ${fmt(area)} = ${fmt(k * k)} = (${fmt(k)})${SQ}`} />
      </div>
      <p style={sx.note}>
        The angles do not change when you scale the triangle; only the size does. All three pairs of sides keep the same ratio, and the areas are in the ratio of the square of that number.
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 7. Basic Proportionality Theorem
// ---------------------------------------------------------------------------
function Bpt({ spec }: { spec: InteractiveSpec }) {
  const [t, setT] = useState(init(spec, 't', 0.4))
  const A = { x: 300, y: 30 }
  const B = { x: 90, y: 310 }
  const Cc = { x: 600, y: 310 }
  const D = { x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t }
  const E = { x: A.x + (Cc.x - A.x) * t, y: A.y + (Cc.y - A.y) * t }
  const unit = 35
  const len = (p: { x: number; y: number }, q: { x: number; y: number }) => Math.hypot(q.x - p.x, q.y - p.y) / unit
  const ad = len(A, D), db = len(D, B), ae = len(A, E), ec = len(E, Cc)
  const lbl: CSSProperties = { fontSize: 13, fill: 'var(--text-primary)', fontWeight: 600 }
  return (
    <div>
      <div style={sx.controls}>
        <Slider label="Position of D on AB" value={t} min={0.1} max={0.9} step={0.05} onChange={setT} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={sx.svg} role="img" aria-label="Triangle ABC with DE parallel to BC">
        <polygon points={`${A.x},${A.y} ${B.x},${B.y} ${Cc.x},${Cc.y}`} style={{ fill: 'none', stroke: C.line, strokeWidth: 2.5 }} />
        <line x1={D.x} y1={D.y} x2={E.x} y2={E.y} style={{ stroke: C.line2, strokeWidth: 2.5 }} />
        <circle cx={D.x} cy={D.y} r={5} style={{ fill: C.point }} />
        <circle cx={E.x} cy={E.y} r={5} style={{ fill: C.point }} />
        <text x={A.x - 4} y={A.y - 8} style={lbl}>A</text>
        <text x={B.x - 18} y={B.y + 4} style={lbl}>B</text>
        <text x={Cc.x + 8} y={Cc.y + 4} style={lbl}>C</text>
        <text x={D.x - 18} y={D.y + 4} style={lbl}>D</text>
        <text x={E.x + 8} y={E.y + 4} style={lbl}>E</text>
      </svg>
      <div style={sx.stats}>
        <Stat label="AD and DB" value={`${fmt(ad)} and ${fmt(db)}`} />
        <Stat label="AE and EC" value={`${fmt(ae)} and ${fmt(ec)}`} />
        <Stat label="AD / DB" value={fmt(ad / db, 3)} />
        <Stat label="AE / EC" value={fmt(ae / ec, 3)} />
      </div>
      <p style={sx.note}>
        DE is drawn parallel to BC ({`DE ${PARALLEL} BC`}). Wherever you move D, the two ratios stay equal: a line parallel to one side of a triangle divides the other two sides in the same ratio.
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 8. Right triangle: trigonometric ratios and Pythagoras
// ---------------------------------------------------------------------------
function RightTriangle({ spec }: { spec: InteractiveSpec }) {
  const [ang, setAng] = useState(init(spec, 'angle', 30))
  const hyp = 10
  const rad = (ang * Math.PI) / 180
  const opp = hyp * Math.sin(rad)
  const adj = hyp * Math.cos(rad)
  const u = 28
  const ox = 120
  const oy = 310
  const bx = ox + adj * u
  const cy = oy - opp * u
  const lbl: CSSProperties = { fontSize: 12, fill: C.text }
  return (
    <div>
      <div style={sx.controls}>
        <Slider label={`Angle ${THETA}`} value={ang} min={5} max={85} step={5} unit={DEG} onChange={setAng} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={sx.svg} role="img" aria-label="Right triangle with a changing angle">
        <polygon points={`${ox},${oy} ${bx},${oy} ${bx},${cy}`} style={{ fill: 'none', stroke: C.line, strokeWidth: 2.5 }} />
        <rect x={bx - 12} y={oy - 12} width={12} height={12} style={{ fill: 'none', stroke: C.axis, strokeWidth: 1 }} />
        <text x={ox + 26} y={oy - 6} style={{ ...lbl, fill: 'var(--text-primary)', fontWeight: 600 }}>{THETA}</text>
        <text x={(ox + bx) / 2} y={oy + 18} textAnchor="middle" style={lbl}>adjacent = {fmt(adj)}</text>
        <text x={bx + 8} y={(oy + cy) / 2} style={lbl}>opposite = {fmt(opp)}</text>
        <text x={(ox + bx) / 2 - 20} y={(oy + cy) / 2 - 10} textAnchor="end" style={lbl}>hypotenuse = {hyp}</text>
      </svg>
      <div style={sx.stats}>
        <Stat label={`sin ${THETA} = opposite / hypotenuse`} value={`${fmt(opp)} / ${hyp} = ${fmt(Math.sin(rad), 3)}`} />
        <Stat label={`cos ${THETA} = adjacent / hypotenuse`} value={`${fmt(adj)} / ${hyp} = ${fmt(Math.cos(rad), 3)}`} />
        <Stat label={`tan ${THETA} = opposite / adjacent`} value={`${fmt(opp)} / ${fmt(adj)} = ${fmt(Math.tan(rad), 3)}`} />
        <Stat label={`sin${SQ}${THETA} + cos${SQ}${THETA}`} value={`${fmt(Math.sin(rad) ** 2, 3)} + ${fmt(Math.cos(rad) ** 2, 3)} = 1`} />
        <Stat label={`opposite${SQ} + adjacent${SQ}`} value={`${fmt(opp * opp)} + ${fmt(adj * adj)} = ${fmt(hyp * hyp)} = hypotenuse${SQ}`} />
      </div>
      <p style={sx.note}>
        The hypotenuse stays at 10 while the angle changes. The ratios depend only on the angle, not on the size of the triangle, and the squares of the two shorter sides always add up to the square of the hypotenuse.
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 9. Heights and distances
// ---------------------------------------------------------------------------
function HeightsDistances({ spec }: { spec: InteractiveSpec }) {
  const [ang, setAng] = useState(init(spec, 'angle', 30))
  const [dist, setDist] = useState(init(spec, 'distance', 20))
  const [eye, setEye] = useState(init(spec, 'eye', 0))
  const depression = spec.variant === 'depression'
  const rad = (ang * Math.PI) / 180
  const rise = dist * Math.tan(rad)
  const height = rise + eye
  const scale = Math.min(520 / dist, 260 / Math.max(height, 1))
  const gx = 80
  const gy = 310
  const tx = gx + dist * scale
  const top = gy - height * scale
  const ey = gy - eye * scale
  return (
    <div>
      <div style={sx.controls}>
        <Slider label={depression ? 'Angle of depression' : 'Angle of elevation'} value={ang} min={10} max={75} step={5} unit={DEG} onChange={setAng} />
        <Slider label="Distance" value={dist} min={5} max={100} step={5} unit=" m" onChange={setDist} />
        <Slider label="Eye height" value={eye} min={0} max={2} step={0.5} unit=" m" onChange={setEye} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={sx.svg} role="img" aria-label="Observer, tower and line of sight">
        <line x1={20} y1={gy} x2={W - 20} y2={gy} style={{ stroke: C.axis, strokeWidth: 1.5 }} />
        <line x1={tx} y1={gy} x2={tx} y2={top} style={{ stroke: C.line, strokeWidth: 5 }} />
        <line x1={gx} y1={ey} x2={tx} y2={top} style={{ stroke: C.line2, strokeWidth: 2 }} />
        <line x1={gx} y1={ey} x2={tx} y2={ey} style={{ stroke: C.axis, strokeWidth: 1, strokeDasharray: '6 5' }} />
        <line x1={gx} y1={gy} x2={gx} y2={ey - 1} style={{ stroke: C.point, strokeWidth: 4 }} />
        <circle cx={gx} cy={ey} r={5} style={{ fill: C.point }} />
        <text x={gx + 34} y={ey - 6} style={{ fontSize: 12, fill: 'var(--text-primary)', fontWeight: 600 }}>{ang}{DEG}</text>
        <text x={(gx + tx) / 2} y={gy + 18} textAnchor="middle" style={{ fontSize: 12, fill: C.text }}>{dist} m</text>
        <text x={tx - 10} y={(gy + top) / 2} textAnchor="end" style={{ fontSize: 12, fill: C.text }}>{fmt(height)} m</text>
      </svg>
      <div style={sx.stats}>
        <Stat label={`tan ${ang}${DEG}`} value={fmt(Math.tan(rad), 3)} />
        <Stat label={`Height above eye level = distance ${TIMES} tan`} value={`${dist} ${TIMES} ${fmt(Math.tan(rad), 3)} = ${fmt(rise)} m`} />
        <Stat label="Total height" value={`${fmt(rise)} + ${fmt(eye)} = ${fmt(height)} m`} />
      </div>
      <p style={sx.note}>
        {depression
          ? 'The angle of depression from the top equals the angle of elevation from the ground, because the two horizontal lines are parallel. The same right triangle gives the height.'
          : 'The line of sight, the horizontal through the eye and the tower form a right triangle. The tangent of the angle links the height above eye level to the distance. Add the eye height at the end.'}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 10. Coordinate geometry: distance and section formulas
// ---------------------------------------------------------------------------
function CoordinatePoints({ spec }: { spec: InteractiveSpec }) {
  const [x1, setX1] = useState(init(spec, 'x1', 1))
  const [y1, setY1] = useState(init(spec, 'y1', 2))
  const [x2, setX2] = useState(init(spec, 'x2', 4))
  const [y2, setY2] = useState(init(spec, 'y2', 6))
  const [m, setM] = useState(init(spec, 'm', 1))
  const [n, setN] = useState(init(spec, 'n', 1))
  const XR = 10
  const YR = 10
  const { px, py } = plane(XR, YR)
  const P = sectionPoint(x1, y1, x2, y2, m, n)
  const d = distance(x1, y1, x2, y2)
  const lbl: CSSProperties = { fontSize: 12, fill: 'var(--text-primary)', fontWeight: 600 }
  return (
    <div>
      <div style={sx.controls}>
        <Slider label={`x${'\u2081'}`} value={x1} min={-9} max={9} onChange={setX1} />
        <Slider label={`y${'\u2081'}`} value={y1} min={-9} max={9} onChange={setY1} />
        <Slider label={`x${'\u2082'}`} value={x2} min={-9} max={9} onChange={setX2} />
        <Slider label={`y${'\u2082'}`} value={y2} min={-9} max={9} onChange={setY2} />
        <Slider label="Ratio m" value={m} min={1} max={5} onChange={setM} />
        <Slider label="Ratio n" value={n} min={1} max={5} onChange={setN} />
      </div>
      <PlaneFrame xr={XR} yr={YR} xStep={2} label="Two points and the point dividing their join">
        <line x1={px(x1)} y1={py(y1)} x2={px(x2)} y2={py(y2)} style={{ stroke: C.line, strokeWidth: 2.5 }} />
        <circle cx={px(x1)} cy={py(y1)} r={5} style={{ fill: C.line }} />
        <circle cx={px(x2)} cy={py(y2)} r={5} style={{ fill: C.line }} />
        <text x={px(x1) + 8} y={py(y1) - 8} style={lbl}>A</text>
        <text x={px(x2) + 8} y={py(y2) - 8} style={lbl}>B</text>
        {P && <circle cx={px(P.x)} cy={py(P.y)} r={6} style={{ fill: C.point }} />}
        {P && <text x={px(P.x) + 8} y={py(P.y) + 16} style={lbl}>P</text>}
      </PlaneFrame>
      <div style={sx.stats}>
        <Stat label="Points" value={`A(${fmt(x1)}, ${fmt(y1)}) and B(${fmt(x2)}, ${fmt(y2)})`} />
        <Stat label="Distance AB" value={`${'\u221a'}(${fmt((x2 - x1) ** 2)} + ${fmt((y2 - y1) ** 2)}) = ${fmt(d)}`} />
        <Stat label={`P divides AB in the ratio ${m} : ${n}`} value={P ? `(${fmt(P.x)}, ${fmt(P.y)})` : MINUS} />
      </div>
      <p style={sx.note}>
        {m === n
          ? 'With the ratio 1 : 1, P is the midpoint of AB: its coordinates are the averages of the coordinates of A and B.'
          : `P is ${m} part${m === 1 ? '' : 's'} from A and ${n} part${n === 1 ? '' : 's'} from B. A larger m pulls P towards B.`}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 11. Tangents to a circle from a point
// ---------------------------------------------------------------------------
function CircleTangent({ spec }: { spec: InteractiveSpec }) {
  const [r, setR] = useState(init(spec, 'r', 5))
  const [d, setD] = useState(init(spec, 'd', 13))
  const u = 20
  const ox = 220
  const oy = H / 2
  const pxp = ox + d * u
  const count = tangentCount(d, r)
  const len = tangentLength(d, r)
  // tangent points: angle at the centre between OP and OT has cos = r / d
  const a = d > r ? Math.acos(r / d) : 0
  const T1 = { x: ox + r * u * Math.cos(a), y: oy - r * u * Math.sin(a) }
  const T2 = { x: ox + r * u * Math.cos(a), y: oy + r * u * Math.sin(a) }
  const lbl: CSSProperties = { fontSize: 12, fill: 'var(--text-primary)', fontWeight: 600 }
  return (
    <div>
      <div style={sx.controls}>
        <Slider label="Radius" value={r} min={2} max={7} onChange={setR} />
        <Slider label="Distance OP" value={d} min={0} max={20} step={0.5} onChange={setD} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={sx.svg} role="img" aria-label="Circle, a point P and the tangents from P">
        <circle cx={ox} cy={oy} r={r * u} style={{ fill: 'none', stroke: C.line, strokeWidth: 2.5 }} />
        <circle cx={ox} cy={oy} r={3} style={{ fill: C.axis }} />
        <text x={ox - 16} y={oy + 4} style={lbl}>O</text>
        {count === 2 && (
          <g>
            <line x1={pxp} y1={oy} x2={T1.x} y2={T1.y} style={{ stroke: C.line2, strokeWidth: 2.5 }} />
            <line x1={pxp} y1={oy} x2={T2.x} y2={T2.y} style={{ stroke: C.line2, strokeWidth: 2.5 }} />
            <line x1={ox} y1={oy} x2={T1.x} y2={T1.y} style={{ stroke: C.axis, strokeWidth: 1.2, strokeDasharray: '5 4' }} />
            <line x1={ox} y1={oy} x2={T2.x} y2={T2.y} style={{ stroke: C.axis, strokeWidth: 1.2, strokeDasharray: '5 4' }} />
            <text x={T1.x - 4} y={T1.y - 10} style={lbl}>A</text>
            <text x={T2.x - 4} y={T2.y + 20} style={lbl}>B</text>
          </g>
        )}
        {count === 1 && <line x1={pxp} y1={oy - 120} x2={pxp} y2={oy + 120} style={{ stroke: C.line2, strokeWidth: 2.5 }} />}
        <circle cx={pxp} cy={oy} r={6} style={{ fill: C.point }} />
        <text x={pxp + 10} y={oy + 4} style={lbl}>P</text>
      </svg>
      <div style={sx.stats}>
        <Stat label="Where is P?" value={count === 0 ? 'Inside the circle' : count === 1 ? 'On the circle' : 'Outside the circle'} />
        <Stat label="Tangents through P" value={String(count)} />
        {count === 2 && len !== null && <Stat label={`PA = PB = ${'\u221a'}(OP${SQ} ${MINUS} r${SQ})`} value={`${'\u221a'}(${fmt(d * d)} ${MINUS} ${fmt(r * r)}) = ${fmt(len)}`} />}
        {count === 2 && <Stat label="Angle between radius and tangent" value={`90${DEG} at A and at B`} />}
      </div>
      <p style={sx.note}>
        {count === 0 ? 'Every line through a point inside the circle cuts the circle twice, so no tangent passes through P.'
          : count === 1 ? 'Exactly one tangent passes through a point on the circle, and it is perpendicular to the radius at that point.'
          : 'From a point outside the circle there are exactly two tangents, and their lengths are equal. Each makes a right angle with the radius at the point of contact, so triangle OAP is right-angled.'}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 12. Sector and segment of a circle
// ---------------------------------------------------------------------------
function Sector({ spec }: { spec: InteractiveSpec }) {
  const [r, setR] = useState(init(spec, 'r', 14))
  const [ang, setAng] = useState(init(spec, 'angle', 90))
  const ox = W / 2
  const oy = H / 2
  const R = 140
  const rad = (ang * Math.PI) / 180
  const ex = ox + R * Math.cos(rad)
  const ey = oy - R * Math.sin(rad)
  const full = ang >= 360
  const path = `M${ox},${oy} L${ox + R},${oy} A${R},${R} 0 ${ang > 180 ? 1 : 0} 0 ${ex.toFixed(1)},${ey.toFixed(1)} Z`
  return (
    <div>
      <div style={sx.controls}>
        <Slider label="Radius" value={r} min={1} max={21} unit=" cm" onChange={setR} />
        <Slider label={`Angle ${THETA}`} value={ang} min={10} max={360} step={5} unit={DEG} onChange={setAng} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={sx.svg} role="img" aria-label="Circle with a shaded sector">
        <circle cx={ox} cy={oy} r={R} style={{ fill: full ? 'var(--accent-glow)' : 'none', stroke: C.line, strokeWidth: 2.5 }} />
        {!full && <path d={path} style={{ fill: 'var(--accent-glow)', stroke: C.line, strokeWidth: 2 }} />}
        {!full && ang <= 180 && <line x1={ox + R} y1={oy} x2={ex} y2={ey} style={{ stroke: C.line2, strokeWidth: 2, strokeDasharray: '6 5' }} />}
      </svg>
      <div style={sx.stats}>
        <Stat label="Fraction of the circle" value={`${ang}/360 = ${fmt(ang / 360, 3)}`} />
        <Stat label={`Area of the circle ${PI}r${SQ}`} value={`${fmt(Math.PI * r * r)} cm${SQ}`} />
        <Stat label="Area of the sector" value={`${fmt(sectorArea(r, ang))} cm${SQ}`} />
        <Stat label="Length of the arc" value={`${fmt(arcLength(r, ang))} cm`} />
        {ang <= 180 && <Stat label={`Area of the segment (sector ${MINUS} triangle)`} value={`${fmt(segmentArea(r, ang))} cm${SQ}`} />}
      </div>
      <p style={sx.note}>
        A sector is the same fraction of the circle as its angle is of 360{DEG}. The dashed chord cuts the sector into a triangle and a segment, so the segment is what is left after removing the triangle. Values use {PI} {APPROX} 3.1416.
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 13. Solids: surface area and volume
// ---------------------------------------------------------------------------
const SOLID_LABEL: Record<SolidShape, string> = {
  cylinder: 'Cylinder', cone: 'Cone', sphere: 'Sphere', hemisphere: 'Hemisphere',
  cylinder_cone: 'Cone on a cylinder', cylinder_hemisphere: 'Hemisphere on a cylinder',
}

function Solids({ spec }: { spec: InteractiveSpec }) {
  const start = (SOLID_SHAPES as string[]).includes(spec.variant ?? '') ? (spec.variant as SolidShape) : 'cylinder_cone'
  const [shape, setShape] = useState<SolidShape>(start)
  const [r, setR] = useState(init(spec, 'r', 3))
  const [h, setH] = useState(init(spec, 'h', 10))
  const [h2, setH2] = useState(init(spec, 'h2', 4))
  const usesH = shape !== 'sphere' && shape !== 'hemisphere'
  const m = solidMeasures(shape, r, h, h2)
  const totalH = shape === 'sphere' ? 2 * r : shape === 'hemisphere' ? r : shape === 'cylinder_cone' ? h + h2 : shape === 'cylinder_hemisphere' ? h + r : h
  const u = Math.min(250 / Math.max(totalH, 1), 260 / (2 * r))
  const cx = W / 2
  const by = 310
  const rw = r * u
  const st: CSSProperties = { fill: 'var(--accent-glow)', stroke: C.line, strokeWidth: 2.5 }
  let body: ReactNode = null
  if (shape === 'cylinder') body = <rect x={cx - rw} y={by - h * u} width={2 * rw} height={h * u} style={st} />
  else if (shape === 'cone') body = <polygon points={`${cx - rw},${by} ${cx + rw},${by} ${cx},${by - h * u}`} style={st} />
  else if (shape === 'sphere') body = <circle cx={cx} cy={by - rw} r={rw} style={st} />
  else if (shape === 'hemisphere') body = <path d={`M${cx - rw},${by} A${rw},${rw} 0 0 1 ${cx + rw},${by} Z`} style={st} />
  else if (shape === 'cylinder_cone') body = (
    <g>
      <rect x={cx - rw} y={by - h * u} width={2 * rw} height={h * u} style={st} />
      <polygon points={`${cx - rw},${by - h * u} ${cx + rw},${by - h * u} ${cx},${by - (h + h2) * u}`} style={{ ...st, stroke: C.line2 }} />
    </g>
  )
  else body = (
    <g>
      <rect x={cx - rw} y={by - h * u} width={2 * rw} height={h * u} style={st} />
      <path d={`M${cx - rw},${by - h * u} A${rw},${rw} 0 0 1 ${cx + rw},${by - h * u} Z`} style={{ ...st, stroke: C.line2 }} />
    </g>
  )
  return (
    <div>
      <div style={sx.controls}>
        <label style={sx.control}><span style={sx.label}>Solid</span>
          <select value={shape} onChange={e => setShape(e.target.value as SolidShape)} style={sx.select}>
            {SOLID_SHAPES.map(s => <option key={s} value={s}>{SOLID_LABEL[s]}</option>)}
          </select>
        </label>
        <Slider label="Radius" value={r} min={1} max={7} unit=" cm" onChange={setR} />
        {usesH && <Slider label={shape === 'cone' ? 'Height' : 'Cylinder height'} value={h} min={1} max={14} unit=" cm" onChange={setH} />}
        {shape === 'cylinder_cone' && <Slider label="Cone height" value={h2} min={1} max={10} unit=" cm" onChange={setH2} />}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={sx.svg} role="img" aria-label={`Side view of a ${SOLID_LABEL[shape].toLowerCase()}`}>
        <line x1={60} y1={by} x2={W - 60} y2={by} style={{ stroke: C.axis, strokeWidth: 1.2 }} />
        {body}
      </svg>
      <div style={sx.stats}>
        <Stat label="Outside surface area" value={`${fmt(m.surface / Math.PI)}${PI} ${APPROX} ${fmt(m.surface)} cm${SQ}`} />
        <Stat label="Volume" value={`${fmt(m.volume / Math.PI)}${PI} ${APPROX} ${fmt(m.volume)} cm${CUBE}`} />
      </div>
      <p style={sx.note}>
        {shape === 'cylinder_cone' || shape === 'cylinder_hemisphere'
          ? 'When two solids are joined, their volumes simply add. Surface areas do not: the two faces that touch are hidden inside, so only the surfaces you can see from outside are counted.'
          : 'This is a side view of the solid. Change the radius and height and watch how much faster the volume grows than the surface area.'}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 14. Grouped data: mean, median, mode and the cumulative frequency curve
// ---------------------------------------------------------------------------
function GroupedData({ spec }: { spec: InteractiveSpec }) {
  const [f, setF] = useState<number[]>([
    init(spec, 'f1', 5), init(spec, 'f2', 8), init(spec, 'f3', 15), init(spec, 'f4', 16), init(spec, 'f5', 6),
  ])
  const startAt = init(spec, 'start', 0)
  const width = init(spec, 'width', 10)
  const s = groupedStats(f, startAt, width)
  const showOgive = spec.variant === 'ogive'
  const peak = Math.max(1, ...f)
  const left = 60
  const bw = (W - 2 * left) / f.length
  const base = 290
  const top = 30
  const setAt = (i: number) => (v: number) => setF(prev => prev.map((x, j) => (j === i ? v : x)))
  const cls = (i: number) => `${startAt + i * width}${MINUS}${startAt + (i + 1) * width}`
  const mark = (v: number | null, color: string, label: string) => {
    if (v === null) return null
    const x = left + ((v - startAt) / (width * f.length)) * (W - 2 * left)
    return (
      <g key={label}>
        <line x1={x} y1={top - 6} x2={x} y2={base} style={{ stroke: color, strokeWidth: 2, strokeDasharray: '5 4' }} />
        <text x={x} y={top - 12} textAnchor="middle" style={{ fontSize: 11, fill: color, fontWeight: 600 }}>{label}</text>
      </g>
    )
  }
  const ogive = s.total > 0
    ? [`${left},${base}`, ...s.cumulative.map((cf, i) => `${left + (i + 1) * bw},${base - (cf / s.total) * (base - top)}`)].join(' ')
    : ''
  return (
    <div>
      <div style={sx.controls}>
        {f.map((v, i) => <Slider key={i} label={`Class ${cls(i)}`} value={v} min={0} max={20} onChange={setAt(i)} />)}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={sx.svg} role="img" aria-label="Histogram of the grouped data">
        <line x1={left} y1={base} x2={W - left} y2={base} style={{ stroke: C.axis, strokeWidth: 1.2 }} />
        {f.map((v, i) => (
          <g key={i}>
            <rect x={left + i * bw + 2} y={base - (v / peak) * (base - top)} width={bw - 4} height={(v / peak) * (base - top)} style={{ fill: 'var(--accent-glow)', stroke: C.line, strokeWidth: 1.5 }} />
            <text x={left + i * bw + bw / 2} y={base + 16} textAnchor="middle" style={{ fontSize: 11, fill: C.text }}>{cls(i)}</text>
            <text x={left + i * bw + bw / 2} y={base - (v / peak) * (base - top) - 5} textAnchor="middle" style={{ fontSize: 11, fill: C.text }}>{v}</text>
          </g>
        ))}
        {showOgive && ogive && <polyline points={ogive} style={{ fill: 'none', stroke: C.line2, strokeWidth: 2.5 }} />}
        {!showOgive && mark(s.mean, 'var(--green)', 'mean')}
        {mark(s.median, 'var(--amber)', 'median')}
        {!showOgive && mark(s.mode, 'var(--red)', 'mode')}
      </svg>
      <div style={sx.stats}>
        <Stat label="Total frequency n" value={String(s.total)} />
        <Stat label="Mean" value={s.mean === null ? MINUS : fmt(s.mean)} />
        <Stat label="Median" value={s.median === null ? MINUS : fmt(s.median)} />
        <Stat label="Mode" value={s.mode === null ? MINUS : fmt(s.mode)} />
        <Stat label="Cumulative frequencies" value={s.cumulative.join(', ')} />
      </div>
      <p style={sx.note}>
        {showOgive
          ? 'The amber curve joins the cumulative frequencies at the upper limit of each class. Reading across from n/2 on the vertical scale to the curve, and then down, gives the median.'
          : 'In grouped data the exact values are not known, so each class is represented by its class mark (its midpoint) when finding the mean. The median lies in the class where the running total first reaches n/2, and the mode lies in the class with the highest frequency.'}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 15. Probability: theoretical value against repeated trials
// ---------------------------------------------------------------------------
const PROB_LABEL: Record<ProbabilityVariant, string> = {
  coin: 'Toss a coin: a head', die: 'Throw a die: a number greater than k',
  two_coins: 'Toss two coins: exactly one head', balls: 'Draw a ball: a red ball',
}

function Probability({ spec }: { spec: InteractiveSpec }) {
  const start = (PROBABILITY_VARIANTS as string[]).includes(spec.variant ?? '') ? (spec.variant as ProbabilityVariant) : 'coin'
  const [variant, setVariant] = useState<ProbabilityVariant>(start)
  const [threshold, setThreshold] = useState(init(spec, 'threshold', 4))
  const [red, setRed] = useState(init(spec, 'red', 3))
  const [other, setOther] = useState(init(spec, 'other', 5))
  const [trials, setTrials] = useState(0)
  const [hits, setHits] = useState(0)
  const params = { threshold, red, other }
  const t = theoretical(variant, params)
  const p = t.total === 0 ? 0 : t.favourable / t.total
  const reset = () => { setTrials(0); setHits(0) }
  const run = (count: number) => {
    let h = 0
    for (let i = 0; i < count; i++) if (trialSucceeds(variant, Math.random, params)) h++
    setTrials(v => v + count)
    setHits(v => v + h)
  }
  const change = <T,>(set: (v: T) => void) => (v: T) => { set(v); reset() }
  const barW = W - 120
  return (
    <div>
      <div style={sx.controls}>
        <label style={sx.control}><span style={sx.label}>Experiment</span>
          <select value={variant} onChange={e => change(setVariant)(e.target.value as ProbabilityVariant)} style={sx.select}>
            {PROBABILITY_VARIANTS.map(v => <option key={v} value={v}>{PROB_LABEL[v]}</option>)}
          </select>
        </label>
        {variant === 'die' && <Slider label="k" value={threshold} min={0} max={6} onChange={change(setThreshold)} />}
        {variant === 'balls' && <Slider label="Red balls" value={red} min={0} max={10} onChange={change(setRed)} />}
        {variant === 'balls' && <Slider label="Other balls" value={other} min={0} max={10} onChange={change(setOther)} />}
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        <button type="button" style={sx.button} onClick={() => run(10)} disabled={t.total === 0}>Run 10 trials</button>
        <button type="button" style={sx.button} onClick={() => run(100)} disabled={t.total === 0}>Run 100 trials</button>
        <button type="button" style={sx.button} onClick={() => run(1000)} disabled={t.total === 0}>Run 1000 trials</button>
        <button type="button" style={sx.button} onClick={reset}>Reset</button>
      </div>
      <svg viewBox={`0 0 ${W} 120`} style={sx.svg} role="img" aria-label="Theoretical probability compared with the trials so far">
        <text x={20} y={38} style={{ fontSize: 12, fill: C.text }}>Theory</text>
        <rect x={90} y={24} width={barW} height={20} rx={4} style={{ fill: 'var(--bg-elevated)', stroke: C.grid }} />
        <rect x={90} y={24} width={barW * p} height={20} rx={4} style={{ fill: C.line }} />
        <text x={20} y={86} style={{ fontSize: 12, fill: C.text }}>Trials</text>
        <rect x={90} y={72} width={barW} height={20} rx={4} style={{ fill: 'var(--bg-elevated)', stroke: C.grid }} />
        <rect x={90} y={72} width={trials === 0 ? 0 : barW * (hits / trials)} height={20} rx={4} style={{ fill: C.point }} />
      </svg>
      <div style={sx.stats}>
        <Stat label="P(E) = favourable / total" value={t.total === 0 ? 'No outcomes' : `${t.favourable}/${t.total} = ${fmt(p, 3)}`} />
        <Stat label={`P(not E) = 1 ${MINUS} P(E)`} value={t.total === 0 ? MINUS : fmt(1 - p, 3)} />
        <Stat label="Trials so far" value={String(trials)} />
        <Stat label="Times E happened" value={trials === 0 ? MINUS : `${hits} (${fmt(hits / trials, 3)})`} />
      </div>
      <p style={sx.note}>
        {t.total === 0 ? 'Add at least one ball to run the experiment.'
          : p === 0 ? 'No outcome is favourable, so this is an impossible event: its probability is 0.'
          : p === 1 ? 'Every outcome is favourable, so this is a sure event: its probability is 1.'
          : 'The theoretical probability is fixed by counting equally likely outcomes. A few trials can land far from it; the more trials you run, the closer the green bar settles to the blue one.'}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Dispatcher
// ---------------------------------------------------------------------------
export default function InteractiveWidget({ spec }: { spec: InteractiveSpec }) {
  switch (spec.widget) {
    case 'quadratic_graph': return <QuadraticGraph spec={spec} />
    case 'polynomial_graph': return <PolynomialGraph spec={spec} />
    case 'linear_pair': return <LinearPair spec={spec} />
    case 'prime_factors': return <PrimeFactors spec={spec} />
    case 'ap_sequence': return <ApSequence spec={spec} />
    case 'similar_triangles': return <SimilarTriangles spec={spec} />
    case 'bpt': return <Bpt spec={spec} />
    case 'right_triangle': return <RightTriangle spec={spec} />
    case 'heights_distances': return <HeightsDistances spec={spec} />
    case 'coordinate_points': return <CoordinatePoints spec={spec} />
    case 'circle_tangent': return <CircleTangent spec={spec} />
    case 'sector': return <Sector spec={spec} />
    case 'solids': return <Solids spec={spec} />
    case 'grouped_data': return <GroupedData spec={spec} />
    case 'probability': return <Probability spec={spec} />
    default: return null
  }
}
