'use client'

// app/components/InteractiveWidget.tsx  <- REPLACE
// The interactive part of an NCERT lesson. A lesson stores only a small
// settings record (see lib/interactive-spec.ts); this file turns that record
// into a live figure the student can change. Everything is calculated in the
// browser: no AI call, no network request, nothing to wait for.
//
// One reusable widget serves many concepts. Adding a concept to a widget is a
// database row, not new code.

import { useEffect, useState, type ChangeEvent, type CSSProperties, type ReactNode } from 'react'
import {
  apSum, apTerm, arcLength, clamp, countRealZeros, distance, evalPoly, formatFactorisation, groupedStats,
  hcf, lcm, PROBABILITY_VARIANTS, round, sectionPoint, sectorArea, segmentArea, SOLID_SHAPES, solidMeasures,
  solveLinearPair, solveQuadratic, tangentCount, tangentLength, theoretical, trialSucceeds,
  addFractions, angleBetween, classifyAngle, compareFractions, degToRad, det2, dot, evalFunction, factorial,
  FUNCTION_KINDS, mixedNumber, multiplesUpTo, multiplyFractions, nCr, nPr, numericIntegral, numericSlope,
  isPerfectSquare, pascalRow, quadrantOf, rootApproximations, setRegions, simplifyFraction, thirdAngle,
  type AngleKind, type Fraction, type FunctionKind, type InteractiveSpec, type ProbabilityVariant, type SolidShape, factorPairs,
  circumferenceError, coincidences, humanLength, MESSAGE_LENGTH, messageBit, pickTwoPrimes, truncatedPi,
} from '@/lib/interactive-spec'
import { checkPrimes } from '@/lib/answer-check'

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
        <Stat label={`Prime factors of ${m}`} value={formatFactorisation(m, times, true)} />
        {!single && <Stat label={`Prime factors of ${n}`} value={formatFactorisation(n, times, true)} />}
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
      {!single && (
        <p style={{ ...sx.note, color: h === 1 ? C.point : C.text }}>
          {h === 1
            ? `These two numbers share no prime, so their HCF is 1 and their LCM, ${l}, is simply their product.`
            : `These two numbers share the factor ${h}, so their LCM, ${l}, is their product divided by ${h}.`}
        </p>
      )}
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
          : 'The theoretical probability is fixed by counting equally likely outcomes. A few trials can land far from it; the more trials you run, the closer the two bars come to each other.'}
      </p>
    </div>
  )
}

// ===========================================================================
// Widgets 16 to 24: Classes 6 to 9, 11 and 12
// ===========================================================================
const UNION = String.fromCharCode(8746)
const INTERSECT = String.fromCharCode(8745)
const EMPTY_SET = String.fromCharCode(8709)
const CDOT = String.fromCharCode(183)

function Choice<T extends string>(p: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <label style={sx.control}>
      <span style={sx.label}>{p.label}</span>
      <select style={{ ...sx.select, flex: 1 }} value={p.value} onChange={(e: ChangeEvent<HTMLSelectElement>) => p.onChange(e.target.value as T)}>
        {p.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  )
}

function Arrow(p: { x1: number; y1: number; x2: number; y2: number; color: string; dashed?: boolean }) {
  if (p.x1 === p.x2 && p.y1 === p.y2) return null
  const ang = Math.atan2(p.y2 - p.y1, p.x2 - p.x1)
  const hx = (t: number) => p.x2 - 11 * Math.cos(ang + t)
  const hy = (t: number) => p.y2 - 11 * Math.sin(ang + t)
  return (
    <g>
      <line x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} style={{ stroke: p.color, strokeWidth: 2.5, strokeDasharray: p.dashed ? '6 5' : undefined }} />
      <polygon points={`${p.x2},${p.y2} ${hx(0.42)},${hy(0.42)} ${hx(-0.42)},${hy(-0.42)}`} style={{ fill: p.color }} />
    </g>
  )
}

// ---------------------------------------------------------------------------
// 16. Number line: adding integers, comparing, decimals
// ---------------------------------------------------------------------------
function NumberLine({ spec }: { spec: InteractiveSpec }) {
  const mode = spec.variant === 'compare' || spec.variant === 'decimals' ? spec.variant : 'add'
  const dec = mode === 'decimals'
  const compare = mode === 'compare'
  const [a, setA] = useState(init(spec, 'a', dec ? 0.7 : 3))
  const [b, setB] = useState(init(spec, 'b', dec ? 0.5 : -5))
  const lo = compare ? -10 : dec ? -1 : -20
  const hi = compare ? 10 : dec ? 2 : 20
  const unit = dec ? 0.1 : 1
  const every = compare ? 2 : 5
  const limit = dec ? 1 : 10
  const count = Math.round((hi - lo) / unit)
  const ticks = Array.from({ length: count + 1 }, (_, i) => round(lo + i * unit, 1))
  const X = (v: number) => 30 + ((v - lo) / (hi - lo)) * (W - 60)
  const Y = 120
  const end = round(a + b, 1)
  const second = compare ? b : end
  const sign = a < b ? '<' : a > b ? '>' : '='
  return (
    <div>
      <div style={sx.controls}>
        <Slider label={compare ? 'First number' : 'Start at'} value={a} min={dec ? 0 : -limit} max={limit} step={unit} onChange={setA} />
        <Slider label={compare ? 'Second number' : 'Add'} value={b} min={-limit} max={limit} step={unit} onChange={setB} />
      </div>
      <svg viewBox={`0 0 ${W} 200`} style={sx.svg} role="img" aria-label="Number line">
        <line x1={16} y1={Y} x2={W - 16} y2={Y} style={{ stroke: C.axis, strokeWidth: 1.5 }} />
        {ticks.map((t, i) => (
          <g key={i}>
            <line
              x1={X(t)} y1={Y - (i % every === 0 ? 9 : 4)} x2={X(t)} y2={Y + (i % every === 0 ? 9 : 4)}
              style={{ stroke: t === 0 ? 'var(--text-primary)' : C.axis, strokeWidth: t === 0 ? 2.5 : 1 }}
            />
            {i % every === 0 && <text x={X(t)} y={Y + 28} textAnchor="middle" style={{ fontSize: 12, fill: C.text }}>{fmt(t)}</text>}
          </g>
        ))}
        {!compare && b !== 0 && (
          <path
            d={`M ${X(a)} ${Y - 11} Q ${(X(a) + X(end)) / 2} ${Y - 96} ${X(end)} ${Y - 11}`}
            style={{ fill: 'none', stroke: b > 0 ? C.point : C.warn, strokeWidth: 2.5 }}
          />
        )}
        <circle cx={X(a)} cy={Y} r={7} style={{ fill: C.line }} />
        <circle cx={X(second)} cy={Y} r={7} style={{ fill: compare ? C.line2 : C.point }} />
        <text x={X(a)} y={Y + 52} textAnchor="middle" style={{ fontSize: 13, fontWeight: 600, fill: 'var(--text-primary)' }}>{compare ? fmt(a) : 'start'}</text>
        <text x={X(second)} y={Y + 70} textAnchor="middle" style={{ fontSize: 13, fontWeight: 600, fill: 'var(--text-primary)' }}>{compare ? fmt(b) : 'end'}</text>
      </svg>
      {compare ? (
        <div style={sx.stats}>
          <Stat label="On the line" value={a === b ? 'Both sit on the same point' : `${fmt(Math.min(a, b))} is to the left of ${fmt(Math.max(a, b))}`} />
          <Stat label="So" value={`${fmt(a)} ${sign} ${fmt(b)}`} />
          <Stat label="Opposites" value={`${fmt(a)} and ${fmt(-a)} are the same distance from 0`} />
        </div>
      ) : (
        <div style={sx.stats}>
          <Stat label="Start" value={fmt(a)} />
          <Stat label="Move" value={b === 0 ? 'Stay where you are' : b > 0 ? `${fmt(b)} to the right` : `${fmt(-b)} to the left`} />
          <Stat label="You land on" value={`${fmt(a)} + (${fmt(b)}) = ${fmt(end)}`} />
        </div>
      )}
      <p style={sx.note}>
        {compare
          ? `On a number line the number further to the right is always the greater one. That is why every negative number is less than 0, and ${MINUS}8 is less than ${MINUS}3.`
          : b !== 0 && end === 0
            ? 'These two numbers add up to 0: each one is the additive inverse of the other.'
            : b < 0
              ? 'Adding a negative number is a move to the left, so you land on a smaller number than you started from.'
              : b > 0
                ? 'Adding a positive number is a move to the right, so you land on a larger number.'
                : 'Adding 0 leaves you exactly where you started.'}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 17. Fraction strips: compare, add, multiply
// ---------------------------------------------------------------------------
function FractionStrip(p: { y: number; n: number; d: number; color: string }) {
  // the strip is two wholes long; each whole is cut into d equal parts
  const x0 = 40
  const len = 600
  const part = len / (2 * p.d)
  return (
    <g>
      {Array.from({ length: 2 * p.d }, (_, i) => (
        <rect
          key={i} x={x0 + i * part} y={p.y} width={part} height={46}
          style={{ fill: i < p.n ? p.color : 'transparent', fillOpacity: i < p.n ? 0.6 : 1, stroke: C.axis, strokeWidth: 1 }}
        />
      ))}
      <line x1={x0 + len / 2} y1={p.y - 7} x2={x0 + len / 2} y2={p.y + 53} style={{ stroke: 'var(--text-primary)', strokeWidth: 3 }} />
    </g>
  )
}

function fracText(f: Fraction): string {
  return f.d === 1 ? String(f.n) : `${f.n}/${f.d}`
}

function fracDetail(f: Fraction): string {
  const s = simplifyFraction(f.n, f.d)
  const m = mixedNumber(f.n, f.d)
  let out = fracText(f)
  if (s.n !== f.n && s.d !== 1) out += ` = ${fracText(s)}`
  if (f.n >= f.d) out += m.n === 0 ? ` = ${m.whole}` : ` = ${m.whole} and ${m.n}/${m.d}`
  return out
}

function FractionBars({ spec }: { spec: InteractiveSpec }) {
  const multiply = spec.variant === 'multiply'
  const [d1, setD1] = useState(init(spec, 'd1', 4))
  const [n1, setN1] = useState(init(spec, 'n1', 3))
  const [d2, setD2] = useState(init(spec, 'd2', 6))
  const [n2, setN2] = useState(init(spec, 'n2', 5))
  const a: Fraction = { n: Math.min(n1, 2 * d1), d: d1 }
  const b: Fraction = { n: Math.min(n2, 2 * d2), d: d2 }
  const cmp = compareFractions(a, b)
  const L = lcm(d1, d2)
  const ua = (a.n * L) / d1
  const ub = (b.n * L) / d2
  const sum = addFractions(a, b)
  const prod = multiplyFractions(a, b)
  const sameAmount = cmp === 0 && (a.n !== b.n || a.d !== b.d)
  return (
    <div>
      <div style={sx.controls}>
        <Slider label="Top number" value={a.n} min={0} max={2 * d1} onChange={setN1} />
        <Slider label="Bottom number" value={d1} min={1} max={12} onChange={setD1} />
        <Slider label="Top number" value={b.n} min={0} max={2 * d2} onChange={setN2} />
        <Slider label="Bottom number" value={d2} min={1} max={12} onChange={setD2} />
      </div>
      <svg viewBox={`0 0 ${W} 210`} style={sx.svg} role="img" aria-label="Two fractions shown on strips">
        <text x={40} y={24} style={{ fontSize: 13, fill: C.text }}>{fracText(a)}</text>
        <FractionStrip y={34} n={a.n} d={a.d} color={C.line} />
        <text x={40} y={122} style={{ fontSize: 13, fill: C.text }}>{fracText(b)}</text>
        <FractionStrip y={132} n={b.n} d={b.d} color={C.line2} />
        <text x={340} y={202} textAnchor="middle" style={{ fontSize: 12, fill: C.axis }}>the thick line marks 1 whole</text>
      </svg>
      <div style={sx.stats}>
        <Stat label="First fraction" value={fracDetail(a)} />
        <Stat label="Second fraction" value={fracDetail(b)} />
        <Stat label="With the same bottom number" value={`${ua}/${L} and ${ub}/${L}`} />
        <Stat label="Compare" value={`${fracText(a)} ${cmp < 0 ? '<' : cmp > 0 ? '>' : '='} ${fracText(b)}`} />
        {multiply
          ? <Stat label="Product" value={`${a.n}/${a.d} ${TIMES} ${b.n}/${b.d} = ${a.n * b.n}/${a.d * b.d}${prod.d !== a.d * b.d ? ' = ' + fracText(prod) : ''}`} />
          : <Stat label="Sum" value={`${ua}/${L} + ${ub}/${L} = ${ua + ub}/${L}${sum.d !== L ? ' = ' + fracText(sum) : ''}`} />}
        {multiply && <Stat label="Reciprocal of the first" value={a.n === 0 ? '0 has no reciprocal' : `${a.d}/${a.n}`} />}
      </div>
      <p style={sx.note}>
        {sameAmount
          ? 'These are equivalent fractions: two different names for exactly the same amount.'
          : multiply
            ? 'To multiply two fractions, multiply the top numbers and multiply the bottom numbers. Multiplying by a fraction smaller than 1 gives a smaller result; dividing by a fraction is the same as multiplying by its reciprocal.'
            : 'Cutting a whole into more equal parts makes each part smaller, so 1/6 is smaller than 1/4 even though 6 is larger than 4. To compare or add fractions, first rewrite them with the same bottom number.'}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 18. Angles: one angle, parallel lines with a transversal, angles of a triangle
// ---------------------------------------------------------------------------
const ANGLE_LABEL: Record<AngleKind, string> = {
  zero: 'Zero angle', acute: 'Acute angle', right: 'Right angle', obtuse: 'Obtuse angle',
  straight: 'Straight angle', reflex: 'Reflex angle', complete: 'Complete angle',
}
const ANGLE_NOTE: Record<AngleKind, string> = {
  zero: 'Both arms lie on top of each other, so there is no turn at all.',
  acute: 'An acute angle is smaller than a right angle: less than a quarter turn.',
  right: 'A right angle is exactly a quarter turn. Its two arms are perpendicular.',
  obtuse: 'An obtuse angle is larger than a right angle but smaller than a straight angle.',
  straight: 'A straight angle is exactly half a turn: the two arms form one straight line.',
  reflex: 'A reflex angle is more than half a turn but less than a full turn.',
  complete: 'A full turn brings the arm back to where it started.',
}

function AngleOne({ spec }: { spec: InteractiveSpec }) {
  const [deg, setDeg] = useState(init(spec, 'angle', 60))
  const cx = W / 2
  const cy = 190
  const R = 150
  const ar = 46
  const rad = degToRad(deg)
  const kind = classifyAngle(deg)
  const arc = `M ${cx + ar} ${cy} A ${ar} ${ar} 0 ${deg > 180 ? 1 : 0} 0 ${(cx + ar * Math.cos(rad)).toFixed(1)} ${(cy - ar * Math.sin(rad)).toFixed(1)}`
  return (
    <div>
      <div style={sx.controls}>
        <Slider label="Turn" value={deg} min={0} max={360} unit={DEG} onChange={setDeg} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={sx.svg} role="img" aria-label="An angle between two arms">
        {deg >= 360 && <circle cx={cx} cy={cy} r={ar} style={{ fill: 'none', stroke: C.point, strokeWidth: 2.5 }} />}
        {deg === 90 && <path d={`M ${cx + 24} ${cy} v -24 h -24`} style={{ fill: 'none', stroke: C.point, strokeWidth: 2.5 }} />}
        {deg > 0 && deg < 360 && deg !== 90 && <path d={arc} style={{ fill: 'none', stroke: C.point, strokeWidth: 2.5 }} />}
        <line x1={cx} y1={cy} x2={cx + R} y2={cy} style={{ stroke: C.axis, strokeWidth: 3 }} />
        <line x1={cx} y1={cy} x2={cx + R * Math.cos(rad)} y2={cy - R * Math.sin(rad)} style={{ stroke: C.line, strokeWidth: 3 }} />
        <circle cx={cx} cy={cy} r={5} style={{ fill: 'var(--text-primary)' }} />
      </svg>
      <div style={sx.stats}>
        <Stat label="Measure" value={`${deg}${DEG}`} />
        <Stat label="Type" value={ANGLE_LABEL[kind]} />
        <Stat label="In radians" value={`${fmt(deg / 180, 3)}${PI} ${APPROX} ${fmt(rad, 3)}`} />
        <Stat label="Needed to make a straight angle" value={deg <= 180 ? `${180 - deg}${DEG}` : MINUS} />
      </div>
      <p style={sx.note}>{ANGLE_NOTE[kind]}</p>
    </div>
  )
}

function Transversal({ spec }: { spec: InteractiveSpec }) {
  const [deg, setDeg] = useState(init(spec, 'angle', 65))
  const rad = degToRad(deg)
  const xAt = (y: number) => W / 2 + (170 - y) / Math.tan(rad)
  const other = 180 - deg
  // the four angles around one crossing point, by the direction of each bisector
  const around = (x: number, y: number) =>
    [
      { at: deg / 2, v: deg }, { at: (deg + 180) / 2, v: other },
      { at: deg / 2 + 180, v: deg }, { at: (deg + 180) / 2 + 180, v: other },
    ].map((s, i) => (
      <text
        key={i} x={x + 44 * Math.cos(degToRad(s.at))} y={y - 44 * Math.sin(degToRad(s.at)) + 5} textAnchor="middle"
        style={{ fontSize: 13, fontWeight: 600, fill: s.v === deg ? C.line : C.line2 }}
      >{s.v}{DEG}</text>
    ))
  return (
    <div>
      <div style={sx.controls}>
        <Slider label="Slant" value={deg} min={30} max={150} unit={DEG} onChange={setDeg} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={sx.svg} role="img" aria-label="Two parallel lines cut by a transversal">
        <line x1={40} y1={100} x2={W - 40} y2={100} style={{ stroke: C.axis, strokeWidth: 3 }} />
        <line x1={40} y1={240} x2={W - 40} y2={240} style={{ stroke: C.axis, strokeWidth: 3 }} />
        <line x1={xAt(20)} y1={20} x2={xAt(320)} y2={320} style={{ stroke: 'var(--text-primary)', strokeWidth: 2.5 }} />
        {around(xAt(100), 100)}
        {around(xAt(240), 240)}
        <text x={W - 46} y={90} textAnchor="end" style={{ fontSize: 12, fill: C.axis }}>l</text>
        <text x={W - 46} y={230} textAnchor="end" style={{ fontSize: 12, fill: C.axis }}>m, with l {PARALLEL} m</text>
      </svg>
      <div style={sx.stats}>
        <Stat label="Corresponding angles" value={`${deg}${DEG} and ${deg}${DEG}: equal`} />
        <Stat label="Alternate interior angles" value={`${deg}${DEG} and ${deg}${DEG}: equal`} />
        <Stat label="Interior angles on the same side" value={`${deg}${DEG} + ${other}${DEG} = 180${DEG}`} />
        <Stat label="Vertically opposite angles" value="Equal at each crossing" />
      </div>
      <p style={sx.note}>
        The two lines are parallel, so the transversal meets both of them at the same slant. Every angle in the figure
        is either the angle you set or 180{DEG} minus it. If corresponding angles were not equal, the lines would not be parallel.
      </p>
    </div>
  )
}

function TriangleAngles({ spec }: { spec: InteractiveSpec }) {
  const [A, setA] = useState(init(spec, 'a', 60))
  const [b0, setB] = useState(init(spec, 'b', 50))
  const B = Math.min(b0, 170 - A)
  const third = thirdAngle(A, B) ?? 10
  const base = 380
  const side = (base * Math.sin(degToRad(B))) / Math.sin(degToRad(third))
  const tx = side * Math.cos(degToRad(A))
  const ty = side * Math.sin(degToRad(A))
  const minX = Math.min(0, tx)
  const maxX = Math.max(base, tx)
  const k = Math.min(520 / (maxX - minX), 220 / ty, 1)
  const ox = (W - 60 - (maxX - minX) * k) / 2 - minX * k
  const oy = 290
  const P = (x: number, y: number): [number, number] => [ox + x * k, oy - y * k]
  const [pax, pay] = P(0, 0)
  const [pbx, pby] = P(base, 0)
  const [pcx, pcy] = P(tx, ty)
  const angles = [A, B, third]
  const byAngle = angles.some(v => v === 90) ? 'Right-angled' : angles.some(v => v > 90) ? 'Obtuse-angled' : 'Acute-angled'
  const bySide = A === B && B === third ? 'equilateral' : A === B || B === third || A === third ? 'isosceles' : 'scalene'
  const lbl: CSSProperties = { fontSize: 13, fontWeight: 600, fill: 'var(--text-primary)' }
  return (
    <div>
      <div style={sx.controls}>
        <Slider label="Angle A" value={A} min={10} max={150} unit={DEG} onChange={setA} />
        <Slider label="Angle B" value={B} min={10} max={170 - A} unit={DEG} onChange={setB} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={sx.svg} role="img" aria-label="A triangle with its three angles">
        <line x1={pbx} y1={pby} x2={pbx + 70} y2={pby} style={{ stroke: C.axis, strokeWidth: 2, strokeDasharray: '6 5' }} />
        <polygon points={`${pax},${pay} ${pbx},${pby} ${pcx},${pcy}`} style={{ fill: C.line, fillOpacity: 0.12, stroke: C.line, strokeWidth: 2.5 }} />
        <text x={pax - 8} y={pay + 20} textAnchor="end" style={lbl}>A {A}{DEG}</text>
        <text x={pbx - 4} y={pby + 20} textAnchor="middle" style={lbl}>B {B}{DEG}</text>
        <text x={pcx} y={pcy - 10} textAnchor="middle" style={lbl}>C {third}{DEG}</text>
        <text x={pbx + 40} y={pby - 10} style={{ fontSize: 12, fill: C.line2, fontWeight: 600 }}>{180 - B}{DEG}</text>
      </svg>
      <div style={sx.stats}>
        <Stat label="Angle sum" value={`${A}${DEG} + ${B}${DEG} + ${third}${DEG} = 180${DEG}`} />
        <Stat label="Third angle" value={`180${DEG} ${MINUS} ${A}${DEG} ${MINUS} ${B}${DEG} = ${third}${DEG}`} />
        <Stat label="Exterior angle at B" value={`${180 - B}${DEG} = ${A}${DEG} + ${third}${DEG}`} />
        <Stat label="Type of triangle" value={`${byAngle}, ${bySide}`} />
      </div>
      <p style={sx.note}>
        However you change two angles, the third always adjusts so that the three add up to 180{DEG}. The exterior angle
        (on the dashed line) equals the sum of the two interior angles that are not next to it.
      </p>
    </div>
  )
}

function AngleLines({ spec }: { spec: InteractiveSpec }) {
  if (spec.variant === 'transversal') return <Transversal spec={spec} />
  if (spec.variant === 'triangle') return <TriangleAngles spec={spec} />
  return <AngleOne spec={spec} />
}

// ---------------------------------------------------------------------------
// 19. Unit-square grid: rectangle, square numbers, (a + b) squared
// ---------------------------------------------------------------------------
function RectGrid({ spec }: { spec: InteractiveSpec }) {
  const mode = spec.variant === 'square' || spec.variant === 'identity' ? spec.variant : 'rect'
  const [l, setL] = useState(init(spec, 'l', mode === 'identity' ? 5 : 6))
  const [w, setW] = useState(init(spec, 'w', mode === 'identity' ? 2 : 4))
  const cols = mode === 'identity' ? l + w : l
  const rows = mode === 'rect' ? w : cols
  const cell = Math.min(600 / cols, 290 / rows, 40)
  const x0 = (W - cols * cell) / 2
  const y0 = (H - rows * cell) / 2
  const fill = (c: number, r: number): string => {
    if (mode === 'rect') return C.line
    if (mode === 'square') return c === l - 1 || r === l - 1 ? C.point : C.line
    return c < l && r < l ? C.line : c >= l && r >= l ? C.point : 'var(--purple)'
  }
  const cells: { c: number; r: number }[] = []
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push({ c, r })
  const whole = (l + w) * (l + w)
  return (
    <div>
      <div style={sx.controls}>
        {mode === 'rect' && <Slider label="Length" value={l} min={1} max={12} onChange={setL} />}
        {mode === 'rect' && <Slider label="Width" value={w} min={1} max={7} onChange={setW} />}
        {mode === 'square' && <Slider label="Side" value={l} min={1} max={10} onChange={setL} />}
        {mode === 'identity' && <Slider label="a" value={l} min={1} max={8} onChange={setL} />}
        {mode === 'identity' && <Slider label="b" value={w} min={1} max={8} onChange={setW} />}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={sx.svg} role="img" aria-label="A shape drawn on a grid of unit squares">
        {cells.map(({ c, r }) => (
          <rect
            key={c + '-' + r} x={x0 + c * cell} y={y0 + r * cell} width={cell} height={cell}
            style={{ fill: fill(c, r), fillOpacity: 0.5, stroke: 'var(--bg-surface)', strokeWidth: 1.5 }}
          />
        ))}
      </svg>
      {mode === 'rect' && (
        <div style={sx.stats}>
          <Stat label="Perimeter" value={`2 ${TIMES} (${l} + ${w}) = ${2 * (l + w)} units`} />
          <Stat label="Area" value={`${l} ${TIMES} ${w} = ${l * w} square units`} />
          <Stat label="Unit squares inside" value={String(l * w)} />
        </div>
      )}
      {mode === 'square' && (
        <div style={sx.stats}>
          <Stat label="Perimeter" value={`4 ${TIMES} ${l} = ${4 * l} units`} />
          <Stat label="Area" value={`${l} ${TIMES} ${l} = ${l * l} square units`} />
          <Stat label="Outer layer" value={`${2 * l - 1} squares: an odd number`} />
          <Stat label="Adding the odd numbers" value={l === 1 ? '1 = 1' : `1 + 3 + ... + ${2 * l - 1} = ${l * l}`} />
        </div>
      )}
      {mode === 'identity' && (
        <div style={sx.stats}>
          <Stat label={`(a + b)${SQ}`} value={`(${l} + ${w})${SQ} = ${whole}`} />
          <Stat label={`a${SQ}: the large square`} value={String(l * l)} />
          <Stat label="2ab: the two rectangles" value={`2 ${TIMES} ${l} ${TIMES} ${w} = ${2 * l * w}`} />
          <Stat label={`b${SQ}: the small square`} value={String(w * w)} />
          <Stat label="All the pieces together" value={`${l * l} + ${2 * l * w} + ${w * w} = ${whole}`} />
        </div>
      )}
      <p style={sx.note}>
        {mode === 'rect'
          ? 'Perimeter is the distance around the edge, measured in units of length. Area is the number of unit squares that cover the inside, measured in square units. Two rectangles can have the same perimeter and different areas: try 6 by 4 and 8 by 2.'
          : mode === 'square'
            ? 'A square number can be laid out as a square of tiles. Each time the side grows by 1, an L-shaped layer is added, and each new layer holds the next odd number of tiles. That is why the sum of the first n odd numbers is n squared.'
            : 'The whole square has side a + b. It splits into a square of side a, a square of side b and two equal rectangles a by b. Counting the area in both ways gives the identity.'}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 20. One point on the coordinate plane
// ---------------------------------------------------------------------------
function PlotPoint({ spec }: { spec: InteractiveSpec }) {
  const [x, setX] = useState(init(spec, 'x', 4))
  const [y, setY] = useState(init(spec, 'y', 3))
  const { px, py } = plane(10, 10)
  const q = quadrantOf(x, y)
  const where = q === 'origin' ? 'At the origin' : q === 'x-axis' ? 'On the x-axis' : q === 'y-axis' ? 'On the y-axis' : `In quadrant ${q}`
  const dash: CSSProperties = { stroke: C.line2, strokeWidth: 1.5, strokeDasharray: '5 4' }
  return (
    <div>
      <div style={sx.controls}>
        <Slider label="x-coordinate" value={x} min={-9} max={9} onChange={setX} />
        <Slider label="y-coordinate" value={y} min={-9} max={9} onChange={setY} />
      </div>
      <PlaneFrame xr={10} yr={10} xStep={2} label="One point on the coordinate plane">
        <line x1={px(x)} y1={py(y)} x2={px(x)} y2={py(0)} style={dash} />
        <line x1={px(x)} y1={py(y)} x2={px(0)} y2={py(y)} style={dash} />
        <circle cx={px(x)} cy={py(y)} r={6} style={{ fill: C.point }} />
        <text x={px(x) + 10} y={py(y) - 10} style={{ fontSize: 13, fontWeight: 600, fill: 'var(--text-primary)' }}>({fmt(x)}, {fmt(y)})</text>
      </PlaneFrame>
      <div style={sx.stats}>
        <Stat label="Coordinates" value={`(${fmt(x)}, ${fmt(y)})`} />
        <Stat label="Where it lies" value={where} />
        <Stat label="Distance from the y-axis" value={fmt(Math.abs(x))} />
        <Stat label="Distance from the x-axis" value={fmt(Math.abs(y))} />
      </div>
      <p style={sx.note}>
        The first number says how far to go along the x-axis, the second how far to go along the y-axis. The signs tell
        you the quadrant: I is (+, +), II is ({MINUS}, +), III is ({MINUS}, {MINUS}) and IV is (+, {MINUS}).
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 21. Graphs of standard functions: value, slope at a point, area from 0
// ---------------------------------------------------------------------------
const FUNCTION_LABEL: Record<FunctionKind, string> = {
  linear: 'y = mx + c', square: 'y = x' + SQ, cubic: 'y = x' + CUBE + ' ' + MINUS + ' 3x', modulus: 'y = |x| (modulus)',
  signum: 'Signum function', floor: 'Greatest integer function', reciprocal: 'y = 1/x', sine: 'y = sin x',
  cosine: 'y = cos x', tangent: 'y = tan x', exp: 'y = e to the power x', log: 'y = log x (base e)',
  arcsin: 'y = inverse sine of x', arctan: 'y = inverse tangent of x',
}
type PlotMode = 'graph' | 'slope' | 'area'
const PLOT_MODES: { value: PlotMode; label: string }[] = [
  { value: 'graph', label: 'Value at a point' },
  { value: 'slope', label: 'Slope at a point' },
  { value: 'area', label: 'Area from 0 to x' },
]

// Like curvePath, but lifts the pen at gaps and jumps instead of joining them.
function brokenPath(f: (x: number) => number, xr: number, yr: number, jumpAt: number): string {
  const { py } = plane(xr, yr)
  let d = ''
  let pen = false
  let prev = 0
  for (let i = 0; i <= W; i += 2) {
    const y = f(((i - W / 2) * xr) / (W / 2))
    if (!Number.isFinite(y) || Math.abs(y) > yr * 3) { pen = false; continue }
    const jumped = pen && Math.abs(y - prev) > jumpAt
    d += (pen && !jumped ? 'L' : 'M') + i + ' ' + py(y).toFixed(1) + ' '
    pen = true
    prev = y
  }
  return d
}

function FunctionPlot({ spec }: { spec: InteractiveSpec }) {
  const startKind = (FUNCTION_KINDS as readonly string[]).includes(spec.variant ?? '') ? (spec.variant as FunctionKind) : 'square'
  const m0 = init(spec, 'mode', 0)
  const [kind, setKind] = useState<FunctionKind>(startKind)
  const [mode, setMode] = useState<PlotMode>(m0 === 2 ? 'area' : m0 === 1 ? 'slope' : 'graph')
  const [x0, setX0] = useState(init(spec, 'x', 1))
  const [m, setM] = useState(init(spec, 'm', 2))
  const [c, setC] = useState(init(spec, 'c', 1))
  const flat = kind === 'sine' || kind === 'cosine' || kind === 'signum' || kind === 'arcsin' || kind === 'arctan'
  const XR = kind === 'sine' || kind === 'cosine' || kind === 'tangent' ? 7 : 6
  const YR = flat ? 3 : 6
  const f = (x: number) => evalFunction(kind, x, m, c)
  const { px, py } = plane(XR, YR)
  const y0 = f(x0)
  const defined = Number.isFinite(y0)
  const left = f(x0 - 0.001)
  const right = f(x0 + 0.001)
  const jump = Number.isFinite(left) && Number.isFinite(right) && Math.abs(left - right) > 0.5
  const corner = kind === 'modulus' && x0 === 0
  const slope = numericSlope(f, x0)
  const area = numericIntegral(f, 0, x0)
  const showTangent = mode === 'slope' && defined && Number.isFinite(slope) && !jump && !corner
  let shade = ''
  if (mode === 'area' && Number.isFinite(area) && x0 !== 0) {
    shade = `M ${px(0)} ${py(0)} `
    for (let i = 0; i <= 60; i++) {
      const x = (x0 * i) / 60
      shade += `L ${px(x).toFixed(1)} ${py(clamp(f(x), -YR * 2, YR * 2)).toFixed(1)} `
    }
    shade += `L ${px(x0)} ${py(0)} Z`
  }
  const text = (v: number) => (Number.isFinite(v) ? fmt(v, 3) : 'not defined')
  return (
    <div>
      <div style={sx.controls}>
        <Choice label="Function" value={kind} options={FUNCTION_KINDS.map(k => ({ value: k, label: FUNCTION_LABEL[k] }))} onChange={v => setKind(v as FunctionKind)} />
        <Choice label="Show" value={mode} options={PLOT_MODES} onChange={v => setMode(v as PlotMode)} />
        <Slider label="x" value={x0} min={-XR} max={XR} step={0.1} onChange={setX0} />
        {kind === 'linear' && <Slider label="Slope m" value={m} min={-5} max={5} step={0.5} onChange={setM} />}
        {kind === 'linear' && <Slider label="Constant c" value={c} min={-5} max={5} step={0.5} onChange={setC} />}
      </div>
      <PlaneFrame xr={XR} yr={YR} xStep={1} yStep={flat ? 1 : 2} label={`Graph of ${FUNCTION_LABEL[kind]}`}>
        {shade !== '' && <path d={shade} style={{ fill: C.line, fillOpacity: 0.22, stroke: 'none' }} />}
        <path d={brokenPath(f, XR, YR, kind === 'floor' || kind === 'signum' ? 0.5 : YR * 0.45)} style={{ fill: 'none', stroke: C.line, strokeWidth: 2.5 }} />
        {showTangent && (
          <line
            x1={px(-XR)} y1={py(y0 + slope * (-XR - x0))} x2={px(XR)} y2={py(y0 + slope * (XR - x0))}
            style={{ stroke: C.line2, strokeWidth: 2, strokeDasharray: '7 5' }}
          />
        )}
        <line x1={px(x0)} y1={0} x2={px(x0)} y2={H} style={{ stroke: C.axis, strokeWidth: 1, strokeDasharray: '3 4' }} />
        {defined && Math.abs(y0) <= YR * 1.05 && <circle cx={px(x0)} cy={py(y0)} r={6} style={{ fill: C.point }} />}
      </PlaneFrame>
      <div style={sx.stats}>
        <Stat label={`Value at x = ${fmt(x0)}`} value={`y = ${text(y0)}`} />
        {mode === 'slope' && <Stat label="Just left of x" value={text(left)} />}
        {mode === 'slope' && <Stat label="Just right of x" value={text(right)} />}
        {mode === 'slope' && (
          <Stat
            label="Slope of the tangent"
            value={jump ? 'None: the graph jumps here' : corner ? 'None: the graph has a corner here' : text(slope)}
          />
        )}
        {mode === 'area' && <Stat label={`Area from 0 to ${fmt(x0)}`} value={text(area)} />}
        {mode === 'graph' && kind === 'linear' && <Stat label="Slope m" value={fmt(m)} />}
        {mode === 'graph' && kind === 'linear' && <Stat label="Crosses the y-axis at" value={fmt(c)} />}
        {mode === 'graph' && kind === 'linear' && (
          <Stat label="Zero: where y = 0" value={m === 0 ? (c === 0 ? 'Every x' : 'None') : `x = ${fmt(-c / m, 3)}`} />
        )}
      </div>
      <p style={sx.note}>
        {mode === 'area'
          ? 'The shaded region is the definite integral from 0 to x. Area below the x-axis counts as negative, and so does area swept to the left of 0.'
          : mode === 'slope'
            ? jump
              ? 'The values just left and just right of this point are different. So the limit does not exist here, and the function is not continuous at this point.'
              : corner
                ? `The graph is unbroken here, but the slope is ${MINUS}1 from the left and 1 from the right. The function is continuous at 0 but not differentiable there.`
                : 'The slope of the tangent is the derivative at this point. A positive slope means the function is increasing there, a negative slope means it is decreasing, and a slope of 0 marks a possible maximum or minimum.'
            : kind === 'linear'
              ? 'm is the slope: how much y changes when x grows by 1. c is where the line crosses the y-axis. The line crosses the x-axis at the zero of mx + c.'
              : 'Move x to read off the value of the function. Where the graph has a gap, the function is not defined for that x.'}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 22. Two sets in a universal set
// ---------------------------------------------------------------------------
type SetOp = 'union' | 'intersection' | 'a_minus_b' | 'b_minus_a' | 'complement'
const SET_OPS: { value: SetOp; label: string }[] = [
  { value: 'union', label: 'A ' + UNION + ' B (union)' },
  { value: 'intersection', label: 'A ' + INTERSECT + ' B (intersection)' },
  { value: 'a_minus_b', label: 'A ' + MINUS + ' B (difference)' },
  { value: 'b_minus_a', label: 'B ' + MINUS + ' A (difference)' },
  { value: 'complement', label: "A' (complement of A)" },
]

function roster(v: number[]): string {
  return v.length === 0 ? EMPTY_SET + ' (the empty set)' : '{' + v.join(', ') + '}'
}

function chipGrid(values: number[], cx: number, cy: number, perRow: number): { v: number; x: number; y: number }[] {
  const rows = Math.ceil(values.length / perRow)
  return values.map((v, i) => {
    const row = Math.floor(i / perRow)
    const inRow = Math.min(perRow, values.length - row * perRow)
    return { v, x: cx + ((i % perRow) - (inRow - 1) / 2) * 34, y: cy + (row - (rows - 1) / 2) * 30 }
  })
}

function VennSets({ spec }: { spec: InteractiveSpec }) {
  const conditional = spec.variant === 'conditional'
  const startOp = conditional ? 'intersection' : SET_OPS.some(o => o.value === spec.variant) ? (spec.variant as SetOp) : 'union'
  const [p, setP] = useState(init(spec, 'p', 2))
  const [q, setQ] = useState(init(spec, 'q', 3))
  const [op, setOp] = useState<SetOp>(startOp)
  const U = Array.from({ length: 12 }, (_, i) => i + 1)
  const A = multiplesUpTo(p, 12)
  const B = multiplesUpTo(q, 12)
  const reg = setRegions(A, B, U)
  const result = op === 'union' ? reg.union : op === 'intersection' ? reg.intersection : op === 'a_minus_b' ? reg.aOnly : op === 'b_minus_a' ? reg.bOnly : reg.complementA
  const chosen = new Set(result)
  const chips = [
    ...chipGrid(reg.aOnly, 205, 150, 2), ...chipGrid(reg.intersection, 340, 150, 2),
    ...chipGrid(reg.bOnly, 475, 150, 2), ...chipGrid(reg.neither, 340, 302, 12),
  ]
  const opLabel = SET_OPS.find(o => o.value === op)?.label ?? ''
  return (
    <div>
      <div style={sx.controls}>
        <Slider label="A: multiples of" value={p} min={1} max={6} onChange={setP} />
        <Slider label="B: multiples of" value={q} min={1} max={6} onChange={setQ} />
        <Choice label="Highlight" value={op} options={SET_OPS} onChange={v => setOp(v as SetOp)} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={sx.svg} role="img" aria-label="Venn diagram of two sets">
        <rect x={50} y={10} width={W - 100} height={H - 20} rx={8} style={{ fill: 'none', stroke: C.axis, strokeWidth: 1.5 }} />
        <circle cx={270} cy={150} r={128} style={{ fill: C.line, fillOpacity: 0.08, stroke: C.line, strokeWidth: 2 }} />
        <circle cx={410} cy={150} r={128} style={{ fill: C.line2, fillOpacity: 0.08, stroke: C.line2, strokeWidth: 2 }} />
        <text x={64} y={30} style={{ fontSize: 13, fontWeight: 600, fill: C.axis }}>U</text>
        <text x={160} y={44} style={{ fontSize: 14, fontWeight: 700, fill: C.line }}>A</text>
        <text x={512} y={44} style={{ fontSize: 14, fontWeight: 700, fill: C.line2 }}>B</text>
        {chips.map(ch => (
          <g key={ch.v}>
            <circle cx={ch.x} cy={ch.y} r={13} style={{ fill: chosen.has(ch.v) ? C.point : 'var(--bg-elevated)', stroke: C.grid, strokeWidth: 1 }} />
            <text x={ch.x} y={ch.y + 4.5} textAnchor="middle" style={{ fontSize: 12, fontWeight: 600, fill: chosen.has(ch.v) ? 'var(--bg-base)' : 'var(--text-primary)' }}>{ch.v}</text>
          </g>
        ))}
      </svg>
      <div style={sx.stats}>
        <Stat label={`A: multiples of ${p} up to 12`} value={roster(A)} />
        <Stat label={`B: multiples of ${q} up to 12`} value={roster(B)} />
        <Stat label={opLabel} value={roster(result)} />
        <Stat label="Number of elements" value={String(result.length)} />
        {conditional && <Stat label={`P(A | B) = n(A ${INTERSECT} B) / n(B)`} value={`${reg.intersection.length}/${B.length}`} />}
      </div>
      <p style={sx.note}>
        The universal set here is U = {'{'}1, 2, 3, ..., 12{'}'}.{' '}
        {A.length === B.length && reg.aOnly.length === 0
          ? 'A and B have exactly the same elements, so they are equal sets.'
          : reg.bOnly.length === 0
            ? 'Every element of B is also in A, so B is a subset of A.'
            : reg.aOnly.length === 0
              ? 'Every element of A is also in B, so A is a subset of B.'
              : reg.intersection.length === 0
                ? 'A and B have no element in common: they are disjoint sets. Seen as events, they are mutually exclusive.'
                : 'An element in the overlap belongs to both sets. The union collects everything that is in A or in B; the intersection keeps only what is in both.'}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 23. Counting: factorials, arrangements, selections, Pascal's triangle
// ---------------------------------------------------------------------------
function Counting({ spec }: { spec: InteractiveSpec }) {
  const [n, setN] = useState(init(spec, 'n', 5))
  const [r0, setR] = useState(init(spec, 'r', 2))
  const r = Math.min(r0, n)
  const rows = Array.from({ length: n + 1 }, (_, i) => pascalRow(i))
  const gapY = Math.min(28, 300 / (n + 1))
  const gapX = n > 8 ? 54 : 58
  const perms = nPr(n, r)
  const combs = nCr(n, r)
  return (
    <div>
      <div style={sx.controls}>
        <Slider label="n objects" value={n} min={1} max={10} onChange={setN} />
        <Slider label="Choose r" value={r} min={0} max={n} onChange={setR} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={sx.svg} role="img" aria-label="Pascal's triangle">
        {rows.map((row, i) => row.map((v, j) => {
          const x = W / 2 + (j - i / 2) * gapX
          const y = 26 + i * gapY
          const hit = i === n && j === r
          return (
            <g key={i + '-' + j}>
              {hit && <rect x={x - 24} y={y - 15} width={48} height={22} rx={6} style={{ fill: C.point }} />}
              <text x={x} y={y} textAnchor="middle" style={{ fontSize: 13, fontWeight: hit ? 700 : 400, fill: hit ? 'var(--bg-base)' : i === n ? 'var(--text-primary)' : C.text }}>{v}</text>
            </g>
          )
        }))}
      </svg>
      <div style={sx.stats}>
        <Stat label={`${n}! (n factorial)`} value={String(factorial(n))} />
        <Stat label={`Arrangements P(${n}, ${r}): order matters`} value={`${n}!/${n - r}! = ${perms}`} />
        <Stat label={`Selections C(${n}, ${r}): order ignored`} value={String(combs)} />
        <Stat label="How they are linked" value={`${perms} = ${combs} ${TIMES} ${r}!`} />
        <Stat label={`Terms in the expansion of (a + b) to the power ${n}`} value={String(n + 1)} />
      </div>
      <p style={sx.note}>
        Each selection of r objects can be arranged in r! different orders, so the number of arrangements is the number
        of selections multiplied by r!. The highlighted entry of Pascal&apos;s triangle is C(n, r), and row n lists the
        coefficients in the expansion of (a + b) to the power n.
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 24. Two vectors, or the two columns of a 2 x 2 matrix
// ---------------------------------------------------------------------------
function Vectors2d({ spec }: { spec: InteractiveSpec }) {
  const matrix = spec.variant === 'matrix'
  const [ax, setAx] = useState(init(spec, 'ax', 3))
  const [ay, setAy] = useState(init(spec, 'ay', 1))
  const [bx, setBx] = useState(init(spec, 'bx', 1))
  const [by, setBy] = useState(init(spec, 'by', 3))
  // 16 by 8 units on a 680 by 340 drawing: the same scale on both axes, so angles look true
  const { px, py } = plane(16, 8)
  const d = det2(ax, ay, bx, by)
  const dp = dot(ax, ay, bx, by)
  const ang = angleBetween(ax, ay, bx, by)
  const quad = `${px(0)},${py(0)} ${px(ax)},${py(ay)} ${px(ax + bx)},${py(ay + by)} ${px(bx)},${py(by)}`
  return (
    <div>
      <div style={sx.controls}>
        <Slider label={matrix ? 'Column 1, top' : 'a: x part'} value={ax} min={-4} max={4} onChange={setAx} />
        <Slider label={matrix ? 'Column 1, bottom' : 'a: y part'} value={ay} min={-4} max={4} onChange={setAy} />
        <Slider label={matrix ? 'Column 2, top' : 'b: x part'} value={bx} min={-4} max={4} onChange={setBx} />
        <Slider label={matrix ? 'Column 2, bottom' : 'b: y part'} value={by} min={-4} max={4} onChange={setBy} />
      </div>
      <PlaneFrame xr={16} yr={8} xStep={2} yStep={2} label={matrix ? 'The two columns of a matrix drawn as arrows' : 'Two vectors and their sum'}>
        <polygon points={quad} style={{ fill: C.line, fillOpacity: 0.14, stroke: C.axis, strokeWidth: 1, strokeDasharray: '5 4' }} />
        {!matrix && <Arrow x1={px(0)} y1={py(0)} x2={px(ax + bx)} y2={py(ay + by)} color={C.point} />}
        <Arrow x1={px(0)} y1={py(0)} x2={px(ax)} y2={py(ay)} color={C.line} />
        <Arrow x1={px(0)} y1={py(0)} x2={px(bx)} y2={py(by)} color={C.line2} />
      </PlaneFrame>
      {matrix ? (
        <div style={sx.stats}>
          <Stat label="Rows of the matrix" value={`(${fmt(ax)}, ${fmt(bx)}) and (${fmt(ay)}, ${fmt(by)})`} />
          <Stat label="Rows of its transpose" value={`(${fmt(ax)}, ${fmt(ay)}) and (${fmt(bx)}, ${fmt(by)})`} />
          <Stat label="Determinant" value={`(${fmt(ax)})(${fmt(by)}) ${MINUS} (${fmt(bx)})(${fmt(ay)}) = ${fmt(d)}`} />
          <Stat label="Type" value={d === 0 ? 'Singular: no inverse' : 'Non-singular: an inverse exists'} />
          <Stat label="Area of the parallelogram" value={fmt(Math.abs(d))} />
        </div>
      ) : (
        <div style={sx.stats}>
          <Stat label="a + b" value={`(${fmt(ax + bx)}, ${fmt(ay + by)})`} />
          <Stat label="Lengths |a| and |b|" value={`${fmt(Math.hypot(ax, ay))} and ${fmt(Math.hypot(bx, by))}`} />
          <Stat label={`Dot product a ${CDOT} b`} value={`(${fmt(ax)})(${fmt(bx)}) + (${fmt(ay)})(${fmt(by)}) = ${fmt(dp)}`} />
          <Stat label="Angle between a and b" value={ang === null ? 'Not defined for the zero vector' : `${fmt(ang, 1)}${DEG}`} />
          <Stat label={`|a ${TIMES} b|: area of the parallelogram`} value={fmt(Math.abs(d))} />
        </div>
      )}
      <p style={sx.note}>
        {matrix
          ? d === 0
            ? 'The determinant is 0: the two columns point along the same line, the parallelogram has no area, and the matrix has no inverse.'
            : 'The size of the determinant is the area of the parallelogram built on the two columns. A determinant that is not 0 means the matrix can be inverted.'
          : ang !== null && dp === 0
            ? 'The dot product is 0, so the two vectors are perpendicular.'
            : d === 0
              ? 'The two vectors lie along the same line, so the parallelogram collapses and the cross product is the zero vector.'
              : 'To add vectors, place b at the tip of a: the diagonal of the parallelogram is a + b. The dot product is positive when the angle between the vectors is acute and negative when it is obtuse.'}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 25. Square root of n: rational or irrational
// ---------------------------------------------------------------------------
const ROOT = String.fromCharCode(8730)

function RootExplorer({ spec }: { spec: InteractiveSpec }) {
  const [n, setN] = useState(init(spec, 'n', 2))
  const root = Math.sqrt(n)
  const perfect = isPerfectSquare(n)
  const lo = Math.floor(root + 1e-9)
  const steps = rootApproximations(n, 4)
  const X = (v: number) => 60 + (v - lo) * (W - 120)
  const Y = 86
  return (
    <div>
      <div style={sx.controls}>
        <Slider label="Number n" value={n} min={1} max={50} onChange={setN} />
      </div>
      <svg viewBox={`0 0 ${W} 150`} style={sx.svg} role="img" aria-label="The square root of n on the number line">
        <line x1={40} y1={Y} x2={W - 40} y2={Y} style={{ stroke: C.axis, strokeWidth: 1.5 }} />
        {Array.from({ length: 11 }, (_, i) => (
          <g key={i}>
            <line x1={X(lo + i / 10)} y1={Y - (i % 5 === 0 ? 9 : 4)} x2={X(lo + i / 10)} y2={Y + (i % 5 === 0 ? 9 : 4)} style={{ stroke: C.axis, strokeWidth: 1 }} />
            {i % 5 === 0 && <text x={X(lo + i / 10)} y={Y + 28} textAnchor="middle" style={{ fontSize: 12, fill: C.text }}>{fmt(lo + i / 10)}</text>}
          </g>
        ))}
        <circle cx={X(root)} cy={Y} r={7} style={{ fill: perfect ? C.point : C.line }} />
        <text x={X(root)} y={Y - 18} textAnchor="middle" style={{ fontSize: 14, fontWeight: 700, fill: 'var(--text-primary)' }}>{ROOT}{n}</text>
      </svg>
      <div style={sx.stats}>
        <Stat label={`${ROOT}${n}`} value={perfect ? String(lo) : `${fmt(root, 8)}...`} />
        <Stat label="Kind of number" value={perfect ? `Rational: ${n} is a perfect square` : 'Irrational: the decimals never end and never repeat'} />
        <Stat label="Where it lies" value={perfect ? `Exactly at ${lo}` : `Between ${lo} and ${lo + 1}, because ${lo * lo} < ${n} < ${(lo + 1) * (lo + 1)}`} />
        {!perfect && <Stat label="Squares of closer and closer decimals" value={steps.map(s => `${s.value}${SQ} = ${s.square}`).join(',  ')} />}
      </div>
      <p style={sx.note}>
        {perfect
          ? `${n} = ${lo} ${TIMES} ${lo}, so its square root is the whole number ${lo}. Move the slider to a number that is not a perfect square and watch what changes.`
          : `Each decimal is closer than the one before, but its square always falls short of ${n}. No decimal that stops can square to exactly ${n}, and your textbook proves that no fraction can either. That is what makes ${ROOT}${n} irrational.`}
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// 26. Factor tree the student builds (Class 10, Fundamental Theorem of Arithmetic)
// The student chooses every split. The figure keeps each finished route and
// says so when two routes that began differently end in the same primes.
// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
// Laboratory widgets (lesson format 3). The pattern in each one: the student
// predicts, then moves something, observes, and only then meets the rule.
// ---------------------------------------------------------------------------

// A labelled whole-number input with - and + buttons (easier on a phone than
// typing, and the tests can click it).
function NumBox(p: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  const put = (v: number) => p.onChange(clamp(Math.floor(v), p.min, p.max))
  return (
    <label style={sx.control}>
      <span style={sx.label}>{p.label}</span>
      <button type="button" style={sx.button} aria-label={`${p.label}: one less`} onClick={() => put(p.value - 1)}>{MINUS}</button>
      <input
        type="number" min={p.min} max={p.max} value={p.value} style={{ ...sx.number, width: 80 }} aria-label={p.label}
        onChange={e => { const v = Number(e.target.value); if (Number.isFinite(v)) put(v) }}
      />
      <button type="button" style={sx.button} aria-label={`${p.label}: one more`} onClick={() => put(p.value + 1)}>+</button>
    </label>
  )
}

function usePulse(playing: boolean, ms: number, tick: () => void) {
  useEffect(() => {
    if (!playing) return
    const id = setInterval(tick, ms)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, ms])
}

// Chairs in rows: change the row size, watch the leftovers. Divisibility you
// can see. Also used for the carton-of-12 card.
function ChairRows({ spec }: { spec: InteractiveSpec }) {
  const [n, setN] = useState(clamp(Math.floor(init(spec, 'n', 140)), 4, 400))
  const [per, setPer] = useState(clamp(Math.floor(init(spec, 'per', 6)), 1, 400))
  const [divisors, setDivisors] = useState(false)
  const cols = clamp(per, 1, n)
  const rows = Math.ceil(n / cols)
  const full = Math.floor(n / cols)
  const left = n % cols
  const cs = Math.min(22, 650 / cols, 300 / rows)
  const r = cs * 0.32
  const width = cols * cs + 20
  const height = rows * cs + 20
  const works = factorPairs(n).flatMap(([x, y]) => (x === y ? [x] : [x, y])).sort((u, v) => u - v)
  return (
    <div>
      <div style={sx.controls}>
        <NumBox label="Chairs" value={n} min={4} max={400} onChange={v => { setN(v); setPer(clamp(per, 1, v)) }} />
        <NumBox label="In each row" value={per} min={1} max={400} onChange={setPer} />
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ ...sx.svg, maxWidth: width * 1.4 }} role="img" aria-label={`${n} chairs in rows of ${cols}`}>
        {Array.from({ length: n }, (_, i) => {
          const x = 10 + (i % cols) * cs + cs / 2
          const y = 10 + Math.floor(i / cols) * cs + cs / 2
          const spare = i >= full * cols
          return <circle key={i} cx={x} cy={y} r={r} fill={spare ? 'none' : C.point} stroke={spare ? C.warn : 'none'} strokeWidth={1.5} />
        })}
      </svg>
      <p style={sx.note} role="status">
        {left === 0
          ? `${cols} ${TIMES} ${full} = ${n} exactly. Every row is full: ${cols} divides ${n}.`
          : `${full} full ${full === 1 ? 'row' : 'rows'} of ${cols}, and ${left} ${left === 1 ? 'chair' : 'chairs'} left over (the hollow ones): ${cols} does not divide ${n}.`}
      </p>
      <button type="button" style={{ ...sx.button, marginTop: 10 }} onClick={() => setDivisors(!divisors)}>
        {divisors ? 'Hide the answer' : 'I have tried a few. Show every row size that works'}
      </button>
      {divisors && (
        <p style={sx.note}>
          {works.length === 0 ? `None between 2 and ${n - 1}: ${n} is prime.` : `Between 2 and ${n - 1}: ${works.join(', ')}. Each one is built only from the primes inside ${n} (${formatFactorisation(n, ` ${TIMES} `, true)}).`}
        </p>
      )}
    </div>
  )
}

// Runners on a circular track (or moons around a planet). When are they all
// back at the start together? The LCM, seen happening.
function CircleTrack({ spec }: { spec: InteractiveSpec }) {
  const [a, setA] = useState(clamp(Math.floor(init(spec, 'a', 18)), 1, 99))
  const [b, setB] = useState(clamp(Math.floor(init(spec, 'b', 12)), 1, 99))
  const [c, setC] = useState(clamp(Math.floor(init(spec, 'c', 0)), 0, 99))
  const [t, setT] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [guess, setGuess] = useState('')
  const moons = spec.variant === 'moons'
  const unit = moons ? 'days' : 'minutes'
  const periods = [a, b, ...(c > 0 ? [c] : [])]
  const together = t > 0 && periods.every(period => t % period === 0)
  useEffect(() => { if (together) setPlaying(false) }, [together])
  usePulse(playing, 220, () => setT(v => Math.min(v + 1, 9999)))
  const reset = () => { setT(0); setPlaying(false) }
  const guessed = Number(guess.trim())
  const cx = 170
  const cy = 150
  const radii = [120, 92, 64]
  const colors = [C.line, C.point, C.line2]
  return (
    <div>
      <div style={sx.controls}>
        <NumBox label={moons ? 'Moon 1 (days)' : 'Runner 1 (min/round)'} value={a} min={1} max={99} onChange={v => { setA(v); reset() }} />
        <NumBox label={moons ? 'Moon 2 (days)' : 'Runner 2 (min/round)'} value={b} min={1} max={99} onChange={v => { setB(v); reset() }} />
        <NumBox label={moons ? 'Moon 3 (0 = none)' : 'Runner 3 (0 = none)'} value={c} min={0} max={99} onChange={v => { setC(v); reset() }} />
      </div>
      <label style={{ ...sx.control, marginBottom: 12 }}>
        <span style={sx.label}>Your guess first</span>
        <input
          type="text" inputMode="numeric" placeholder={`together after ... ${unit}`} value={guess} style={{ ...sx.number, width: 180 }}
          aria-label={`Your guess: together after how many ${unit}`} onChange={e => setGuess(e.target.value)}
        />
      </label>
      <svg viewBox="0 0 340 300" style={{ ...sx.svg, maxWidth: 420 }} role="img" aria-label="Circular track with the runners">
        {periods.map((_, i) => <circle key={i} cx={cx} cy={cy} r={radii[i]} fill="none" stroke={C.grid} />)}
        <line x1={cx} y1={cy - radii[0] - 8} x2={cx} y2={cy - radii[periods.length - 1] + 8} stroke={C.axis} strokeDasharray="3 3" />
        <text x={cx} y={16} textAnchor="middle" fill={C.axis} fontSize="12">start</text>
        {periods.map((period, i) => {
          const ang = -Math.PI / 2 + (2 * Math.PI * (t % period)) / period
          return <circle key={'d' + i} cx={cx + radii[i] * Math.cos(ang)} cy={cy + radii[i] * Math.sin(ang)} r={9} fill={colors[i]} />
        })}
        <text x={cx} y={cy + 5} textAnchor="middle" fill={C.text} fontSize="16" fontWeight="600">{`${t} ${unit}`}</text>
      </svg>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
        <button type="button" style={sx.button} onClick={() => setT(v => Math.min(v + 1, 9999))}>{moons ? 'Step 1 day' : 'Step 1 minute'}</button>
        <button type="button" style={sx.button} onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>
        <button type="button" style={sx.button} onClick={reset}>Back to the start</button>
      </div>
      <p style={sx.note} role="status">
        {together
          ? `All together at the start after ${t} ${unit}.` +
            (guess.trim() !== '' && Number.isFinite(guessed)
              ? guessed === t ? ' Your guess was right.' : ` Your guess was ${guessed}: ${guessed < t ? 'at that moment they were not all there' : 'they had already met earlier'}. How is ${t} built from ${periods.join(' and ')}?`
              : ` How is ${t} built from ${periods.join(' and ')}?`)
          : t === 0
            ? 'Make a guess, then press Play and watch.'
            : periods.map((period, i) => `${moons ? 'moon' : 'runner'} ${i + 1}: ${t % period === 0 ? 'at the start' : 'on the way'}`).join('; ') + '.'}
      </p>
    </div>
  )
}

// Two meshing gears with one painted tooth. Which teeth does it ever touch?
// The HCF decides, and worn machines know it.
function GearPair({ spec }: { spec: InteractiveSpec }) {
  const [a, setA] = useState(clamp(Math.floor(init(spec, 'a', 12)), 4, 40))
  const [b, setB] = useState(clamp(Math.floor(init(spec, 'b', 18)), 4, 40))
  const [s, setS] = useState(0)
  const [playing, setPlaying] = useState(false)
  const h = hcf(a, b)
  const reachable = b / h
  const met = new Set<number>()
  for (let k = 0; k * a <= s; k++) met.add((k * a) % b)
  const done = met.size === reachable && s > 0
  useEffect(() => { if (done) setPlaying(false) }, [done])
  usePulse(playing, 160, () => setS(v => Math.min(v + 1, 4000)))
  const reset = (na: number, nb: number) => { setA(na); setB(nb); setS(0); setPlaying(false) }
  const ra = 26 + a * 2.1
  const rb = 26 + b * 2.1
  const ax = 20 + ra
  const bx = ax + ra + rb + 14
  const cy = 8 + Math.max(ra, rb)
  const height = cy * 2 + 16
  const angA = -Math.PI / 2 - (2 * Math.PI * s) / a
  const angB = Math.PI / 2 + (2 * Math.PI * s) / b
  const teeth = (gcx: number, r: number, count: number, angle: number, color: (i: number) => string, painted: boolean) =>
    Array.from({ length: count }, (_, i) => {
      const ang = angle + (2 * Math.PI * i) / count
      return (
        <line
          key={i} x1={gcx + (r - 9) * Math.cos(ang)} y1={cy + (r - 9) * Math.sin(ang)}
          x2={gcx + r * Math.cos(ang)} y2={cy + r * Math.sin(ang)}
          stroke={color(i)} strokeWidth={painted && i === 0 ? 5 : 3}
        />
      )
    })
  return (
    <div>
      <div style={sx.controls}>
        <NumBox label="Small gear teeth" value={a} min={4} max={40} onChange={v => reset(v, b)} />
        <NumBox label="Large gear teeth" value={b} min={4} max={40} onChange={v => reset(a, v)} />
      </div>
      <svg viewBox={`0 0 ${bx + rb + 16} ${height}`} style={{ ...sx.svg, maxWidth: 560 }} role="img" aria-label="Two meshing gears">
        <circle cx={ax} cy={cy} r={ra - 5} fill="none" stroke={C.grid} />
        <circle cx={bx} cy={cy} r={rb - 5} fill="none" stroke={C.grid} />
        {teeth(ax, ra, a, angA, i => (i === 0 ? C.warn : C.axis), true)}
        {teeth(bx, rb, b, angB, i => (met.has(((i % b) + b) % b) ? C.point : C.axis), false)}
        <text x={ax} y={cy + 4} textAnchor="middle" fill={C.text} fontSize="13">{a}</text>
        <text x={bx} y={cy + 4} textAnchor="middle" fill={C.text} fontSize="13">{b}</text>
      </svg>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
        <button type="button" style={sx.button} onClick={() => setS(v => Math.min(v + 1, 4000))}>Advance one tooth</button>
        <button type="button" style={sx.button} onClick={() => setS(v => Math.min(v + a, 4000))}>One full turn of the small gear</button>
        <button type="button" style={sx.button} onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>
        <button type="button" style={sx.button} onClick={() => { setS(0); setPlaying(false) }}>Reset</button>
      </div>
      <div style={sx.stats}>
        <Stat label="Teeth passed" value={String(s)} />
        <Stat label="Large-gear teeth met by the painted tooth" value={`${met.size} of ${b}`} />
      </div>
      <p style={sx.note} role="status">
        {done
          ? h === 1
            ? `Every one of the ${b} teeth has been met: ${a} and ${b} share no factor (HCF 1), so the wear is spread over all of them. Gear designers call this a hunting tooth.`
            : `It will never meet more than ${reachable} of the ${b} teeth, however long it runs: HCF(${a}, ${b}) = ${h}, so the painted tooth returns to the same ${reachable} slots. Those few teeth take all the wear.`
          : 'The red tooth is painted. Green marks the large-gear teeth it has touched so far. Keep going: how many will it ever reach?'}
      </p>
    </div>
  )
}

// 1679 bits, one width control: the only tidy rectangle that shows the picture
// is 23 across, because 1679 = 23 x 73 and both are prime.
function BitGrid({ spec }: { spec: InteractiveSpec }) {
  const [cols, setCols] = useState(clamp(Math.floor(init(spec, 'cols', 10)), 4, 80))
  const rows = Math.ceil(MESSAGE_LENGTH / cols)
  const exact = MESSAGE_LENGTH % cols === 0
  const cs = Math.min(12, 650 / cols, 560 / rows)
  const width = cols * cs + 12
  const height = rows * cs + 12
  const cells: ReactNode[] = []
  for (let i = 0; i < MESSAGE_LENGTH; i++) {
    if (messageBit(i) === 0) continue
    cells.push(<rect key={i} x={6 + (i % cols) * cs} y={6 + Math.floor(i / cols) * cs} width={Math.max(cs - 0.6, 0.8)} height={Math.max(cs - 0.6, 0.8)} fill={cols === 23 ? C.point : C.line} />)
  }
  return (
    <div>
      <div style={sx.controls}>
        <NumBox label="Columns" value={cols} min={4} max={80} onChange={setCols} />
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button type="button" style={sx.button} onClick={() => setCols(23)}>Try 23</button>
          <button type="button" style={sx.button} onClick={() => setCols(73)}>Try 73</button>
        </div>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ ...sx.svg, width, maxWidth: '100%' }} role="img" aria-label={`The 1679 bits arranged in ${cols} columns`}>
        {cells}
        {!exact && <rect x={6 + (MESSAGE_LENGTH % cols) * cs} y={6 + (rows - 1) * cs} width={(cols - (MESSAGE_LENGTH % cols)) * cs} height={cs} fill="none" stroke={C.warn} strokeDasharray="3 2" />}
      </svg>
      <p style={sx.note} role="status">
        {cols === 23
          ? `A picture. 1679 = 23 ${TIMES} 73, both prime, so a receiver who factorises the length knows there are only two tidy rectangles to try, and this one speaks: the number 10, a rocket, and a factor tree. (Our own drawing, made for this lesson. It is not what Arecibo sent; only the length is the same.)`
          : exact
            ? 'A tidy rectangle too, since 73 also divides 1679. But the picture is scrambled: the bits were written 23 to a row, so only that width lines them up.'
            : `${cols} does not divide 1679: the last row is short (dashed box), so this width cannot be the intended shape. Which widths fit exactly?`}
      </p>
    </div>
  )
}

// Multiplying two primes is instant; undoing it is a hunt. The student feels
// the one-way street that public-key codes are built on.
function CodeBreaker({ spec }: { spec: InteractiveSpec }) {
  const [level, setLevel] = useState(clamp(Math.floor(init(spec, 'level', 1)), 1, 4))
  const [round, setRound] = useState(0)
  const [typed, setTyped] = useState('')
  const [say, setSay] = useState('')
  const [state, setState] = useState<'open' | 'solved' | 'shown'>('open')
  const [elapsed, setElapsed] = useState(0)
  const seed = Math.floor(init(spec, 'seed', 1)) + round * 101 + level * 17
  const [pp, qq] = pickTwoPrimes(level, seed)
  const n = pp * qq
  usePulse(state === 'open', 1000, () => setElapsed(v => v + 1))
  const fresh = (nextLevel: number, nextRound: number) => {
    setLevel(nextLevel); setRound(nextRound); setTyped(''); setSay(''); setState('open'); setElapsed(0)
  }
  const check = () => {
    if (state !== 'open') return
    const result = checkPrimes(n, typed)
    if (result.ok) { setState('solved'); setSay(`Cracked in ${elapsed} ${elapsed === 1 ? 'second' : 'seconds'}: ${n} = ${pp} ${TIMES} ${qq}.`) }
    else setSay(result.say)
  }
  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {['1-digit primes', '2-digit primes', '3-digit primes', '4-digit primes'].map((name, i) => (
          <button key={i} type="button" style={{ ...sx.button, borderColor: level === i + 1 ? C.line : 'var(--border)' }} aria-pressed={level === i + 1} onClick={() => fresh(i + 1, round)}>
            {name}
          </button>
        ))}
        <button type="button" style={sx.button} onClick={() => fresh(level, round + 1)}>New challenge</button>
      </div>
      <div style={sx.stats}>
        <Stat label="The machine multiplied two secret primes in under a millisecond. Their product:" value={String(n)} />
        <Stat label="Your time so far" value={`${elapsed} s`} />
      </div>
      {state === 'open' && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginTop: 12 }}>
          <input
            type="text" autoComplete="off" placeholder="the two primes, e.g. 7 x 11" value={typed} style={{ ...sx.number, width: 220 }}
            aria-label="The two primes" onChange={e => { setTyped(e.target.value); setSay('') }} onKeyDown={e => { if (e.key === 'Enter') check() }}
          />
          <button type="button" style={sx.button} onClick={check}>Check</button>
          <button type="button" style={sx.button} onClick={() => { setState('shown'); setSay(`${n} = ${pp} ${TIMES} ${qq}. Multiplying them back takes the machine no time at all: that one-way difficulty is the whole trick.`) }}>
            I give up: show the primes
          </button>
        </div>
      )}
      {say !== '' && <p style={{ ...sx.note, color: state === 'solved' ? C.point : C.text }} role="status">{say}</p>}
      <p style={sx.note}>
        Take the levels in order. Around 3- and 4-digit primes, trying divisors stops being fun; real codes use primes with hundreds of digits, and that hunt is what protects the message. (RSA is one such method; modern systems also rest on other mathematics, so factoring is not the only lock in use.) The clock measures the method, not you: nothing here is recorded or marked.
      </p>
    </div>
  )
}

// Two repeating pulses on one ring of LCM(a, b) positions: a rhythm, or a loom.
function PulseRing({ spec }: { spec: InteractiveSpec }) {
  const [a, setA] = useState(clamp(Math.floor(init(spec, 'a', 3)), 2, 12))
  const [b, setB] = useState(clamp(Math.floor(init(spec, 'b', 4)), 2, 12))
  const [t, setT] = useState(0)
  const [playing, setPlaying] = useState(false)
  const n = lcm(a, b)
  usePulse(playing, 300, () => setT(v => v + 1))
  const pos = t % n
  const cx = 150
  const cy = 140
  const rr = 108
  return (
    <div>
      <div style={sx.controls}>
        <NumBox label="First: every ... pulses" value={a} min={2} max={12} onChange={v => { setA(v); setT(0); setPlaying(false) }} />
        <NumBox label="Second: every ... pulses" value={b} min={2} max={12} onChange={v => { setB(v); setT(0); setPlaying(false) }} />
      </div>
      {n > 48 ? (
        <p style={sx.note}>These two numbers need a ring of {n} positions, too many to see. Pick smaller ones.</p>
      ) : (
        <>
          <svg viewBox="0 0 300 280" style={{ ...sx.svg, maxWidth: 380 }} role="img" aria-label={`A ring of ${n} pulses`}>
            {Array.from({ length: n }, (_, i) => {
              const ang = -Math.PI / 2 + (2 * Math.PI * i) / n
              const x = cx + rr * Math.cos(ang)
              const y = cy + rr * Math.sin(ang)
              const hitA = i % a === 0
              const hitB = i % b === 0
              return (
                <g key={i}>
                  {hitA && hitB && <circle cx={x} cy={y} r={13} fill="none" stroke={C.warn} strokeWidth={2} />}
                  <circle cx={x} cy={y} r={hitA || hitB ? 8 : 3.5} fill={hitA && hitB ? C.line : hitA ? C.point : hitB ? C.line2 : C.grid} />
                  {i === pos && <circle cx={x} cy={y} r={17} fill="none" stroke={C.text} strokeDasharray="2 3" />}
                </g>
              )
            })}
            <text x={cx} y={cy + 5} textAnchor="middle" fill={C.text} fontSize="15" fontWeight="600">{`pulse ${pos}`}</text>
          </svg>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            <button type="button" style={sx.button} onClick={() => setT(v => v + 1)}>Step</button>
            <button type="button" style={sx.button} onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>
            <button type="button" style={sx.button} onClick={() => { setT(0); setPlaying(false) }}>Reset</button>
          </div>
          <p style={sx.note} role="status">
            {pos === 0 && t > 0
              ? `Both land together again: after exactly ${n} pulses, the LCM of ${a} and ${b}. The whole pattern starts over.`
              : `Green hits every ${a} pulses, amber every ${b}. They land together (red ring) only at pulse 0 and every ${n} after it.`}
          </p>
        </>
      )}
    </div>
  )
}

// Two cycles on a timeline of years: when do they coincide? Cicadas dodging
// shorter cycles, or two cipher wheels returning to their start together.
function CycleSim({ spec }: { spec: InteractiveSpec }) {
  const [a, setA] = useState(clamp(Math.floor(init(spec, 'a', 13)), 2, 40))
  const [b, setB] = useState(clamp(Math.floor(init(spec, 'b', 4)), 2, 40))
  const span = clamp(Math.floor(init(spec, 'span', 100)), 20, 1300)
  const unit = spec.variant === 'letters' ? 'letters' : 'years'
  const step = lcm(a, b)
  const hits = coincidences(a, b, span)
  const x = (t: number) => 14 + (t / span) * 652
  const ticks = (every: number) => {
    const out: number[] = []
    for (let t = every; t <= span; t += every) out.push(t)
    return out
  }
  return (
    <div>
      <div style={sx.controls}>
        <NumBox label={`First cycle (${unit})`} value={a} min={2} max={40} onChange={setA} />
        <NumBox label={`Second cycle (${unit})`} value={b} min={2} max={40} onChange={setB} />
      </div>
      <svg viewBox="0 0 680 150" style={sx.svg} role="img" aria-label={`Two cycles over ${span} ${unit}`}>
        <line x1={14} y1={45} x2={666} y2={45} stroke={C.grid} />
        <line x1={14} y1={95} x2={666} y2={95} stroke={C.grid} />
        {ticks(a).map(t => <line key={'a' + t} x1={x(t)} y1={32} x2={x(t)} y2={58} stroke={C.point} strokeWidth={2} />)}
        {ticks(b).map(t => <line key={'b' + t} x1={x(t)} y1={82} x2={x(t)} y2={108} stroke={C.line2} strokeWidth={2} />)}
        {hits.map(t => <line key={'c' + t} x1={x(t)} y1={20} x2={x(t)} y2={126} stroke={C.warn} strokeWidth={2.5} />)}
        <text x={16} y={16} fill={C.text} fontSize="12">{`every ${a} ${unit} (upper) | every ${b} ${unit} (lower) | both at once (tall red) | window: ${span} ${unit}`}</text>
        <text x={16} y={144} fill={C.axis} fontSize="12">0</text>
        <text x={620} y={144} fill={C.axis} fontSize="12">{String(span)}</text>
      </svg>
      <div style={sx.stats}>
        <Stat label="They coincide every" value={`${step} ${unit} (the LCM)`} />
        <Stat label={`Times both happen within ${span} ${unit}`} value={String(hits.length)} />
      </div>
      <p style={sx.note} role="status">
        {step > span
          ? `Never inside this window: the first coincidence would be at ${step}. Sharing no factor pushes it far away.`
          : hcf(a, b) === 1
            ? `${a} and ${b} share no factor, so the gap is as long as it can be: ${a} ${TIMES} ${b} = ${step} ${unit}.`
            : `${a} and ${b} share the factor ${hcf(a, b)}, which pulls the coincidences closer: every ${step} ${unit} instead of every ${a * b}.`}
      </p>
    </div>
  )
}

// Cut a sheet in half again and again. Only one shape survives halving, and
// its side ratio is the square root of 2.
function PaperFold({ spec }: { spec: InteractiveSpec }) {
  const [shape, setShape] = useState<'root2' | 'classic'>(init(spec, 'classic', 0) === 1 ? 'classic' : 'root2')
  const [cuts, setCuts] = useState(0)
  const ratio0 = shape === 'root2' ? Math.SQRT2 : 1.5
  const rects: { w: number; h: number; ratio: number }[] = []
  let long = 252
  let short = 252 / ratio0
  for (let i = 0; i <= Math.min(cuts, 4); i++) {
    rects.push({ w: long, h: short, ratio: long / short })
    const nextLong = short
    const nextShort = long / 2
    long = Math.max(nextLong, nextShort)
    short = Math.min(nextLong, nextShort)
  }
  let atX = 12
  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button type="button" style={{ ...sx.button, borderColor: shape === 'root2' ? C.line : 'var(--border)' }} aria-pressed={shape === 'root2'} onClick={() => { setShape('root2'); setCuts(0) }}>
          A-series sheet (sides 1 : 1.414)
        </button>
        <button type="button" style={{ ...sx.button, borderColor: shape === 'classic' ? C.line : 'var(--border)' }} aria-pressed={shape === 'classic'} onClick={() => { setShape('classic'); setCuts(0) }}>
          Ordinary sheet (sides 1 : 1.5)
        </button>
        <button type="button" style={sx.button} onClick={() => setCuts(v => Math.min(v + 1, 4))}>Cut the long side in half</button>
        <button type="button" style={sx.button} onClick={() => setCuts(0)}>Start again</button>
      </div>
      <svg viewBox="0 0 680 205" style={{ ...sx.svg, marginTop: 12 }} role="img" aria-label="The sheet and its successive halves">
        {rects.map((r, i) => {
          const g = (
            <g key={i}>
              <rect x={atX} y={178 - r.h} width={r.w} height={r.h} fill="none" stroke={i === rects.length - 1 ? C.line : C.axis} strokeWidth={i === rects.length - 1 ? 2 : 1} />
              <text x={atX + r.w / 2} y={196} textAnchor="middle" fill={C.text} fontSize="12">{`1 : ${fmt(r.ratio, 3)}`}</text>
            </g>
          )
          atX += r.w + 14
          return g
        })}
      </svg>
      <p style={sx.note} role="status">
        {cuts === 0
          ? 'Predict first: after one cut across the long side, will the half have the same shape as the sheet? Then cut, and watch the ratio under each piece.'
          : shape === 'root2'
            ? `Every half keeps the ratio 1 : 1.414. That works only because 1.414... squared is 2: the ratio is the square root of 2, and since no fraction equals it, A4 is printed as 210 ${TIMES} 297 mm, a rounding. A4 halves into A5 with nothing wasted.`
            : 'The shape keeps flipping between 1 : 1.5 and 1 : 1.333. A sheet like this cannot be halved into its own shape, so cut-down sizes waste paper.'}
      </p>
    </div>
  )
}

// The computer's own arithmetic: doubles cannot hold the square root of 2, and
// the student sees the error with their own eyes.
function FloatCheck(_props: { spec: InteractiveSpec }) {
  const ROOT = String.fromCharCode(0x221a)
  const tasks = [
    { label: `${ROOT}2 ${TIMES} ${ROOT}2`, ideal: '2', run: () => Math.sqrt(2) * Math.sqrt(2) },
    { label: '0.1 + 0.2', ideal: '0.3', run: () => 0.1 + 0.2 },
    { label: '0.1 + 0.7', ideal: '0.8', run: () => 0.1 + 0.7 },
    { label: `1.1 ${TIMES} 1.1`, ideal: '1.21', run: () => 1.1 * 1.1 },
  ]
  const [picked, setPicked] = useState(-1)
  const [expect, setExpect] = useState('')
  const [ran, setRan] = useState(false)
  const current = picked >= 0 ? tasks[picked] : null
  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {tasks.map((task, i) => (
          <button key={i} type="button" style={{ ...sx.button, borderColor: picked === i ? C.line : 'var(--border)' }} aria-pressed={picked === i} onClick={() => { setPicked(i); setRan(false) }}>
            {task.label}
          </button>
        ))}
      </div>
      {current ? (
        <>
          <label style={{ ...sx.control, marginTop: 12, flexWrap: 'wrap' }}>
            <span style={sx.label}>Your prediction</span>
            <input type="text" autoComplete="off" placeholder="what should it equal?" value={expect} style={{ ...sx.number, width: 160 }} aria-label="Your prediction" onChange={e => setExpect(e.target.value)} />
            <button type="button" style={sx.button} onClick={() => setRan(true)}>Make the computer do it</button>
          </label>
          {ran && (
            <>
              <div style={sx.stats}>
                <Stat label="Exact answer" value={current.ideal} />
                <Stat label="What this computer stored" value={String(current.run())} />
              </div>
              <p style={sx.note} role="status">
                {String(current.run()) === current.ideal
                  ? 'This one happens to come out exact. Try the others.'
                  : `Not quite ${current.ideal}. A computer keeps about 16 correct figures of a number and no more, so anything it cannot write exactly in binary, such as 0.1 or ${ROOT}2, is stored very slightly wrong, and the error peeps out in the last figures. People who write software for banks and aircraft plan for exactly this.`}
              </p>
            </>
          )}
        </>
      ) : (
        <p style={sx.note}>Pick a calculation, write down what it should equal, then let the computer try.</p>
      )}
    </div>
  )
}

// How many decimal places of pi does a job really need? Fewer than most
// people guess, even for a spacecraft.
function PiDigits({ spec }: { spec: InteractiveSpec }) {
  const objects = [
    { label: 'Bicycle wheel (radius 0.35 m)', r: 0.35 },
    { label: 'The Earth (radius 6371 km)', r: 6371000 },
    { label: 'Earth to Sun (150 million km)', r: 1.496e11 },
    { label: 'Most distant spacecraft (24 billion km)', r: 2.4e13 },
  ]
  const [which, setWhich] = useState(clamp(Math.floor(init(spec, 'object', 0)), 0, 3))
  const [digits, setDigits] = useState(clamp(Math.floor(init(spec, 'digits', 2)), 1, 15))
  const err = circumferenceError(objects[which].r, digits)
  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {objects.map((o, i) => (
          <button key={i} type="button" style={{ ...sx.button, borderColor: which === i ? C.line : 'var(--border)' }} aria-pressed={which === i} onClick={() => setWhich(i)}>
            {o.label}
          </button>
        ))}
      </div>
      <div style={{ marginTop: 12 }}>
        <NumBox label={`Decimal places of ${PI}`} value={digits} min={1} max={15} onChange={setDigits} />
      </div>
      <div style={sx.stats}>
        <Stat label={`${PI} cut off after ${digits} ${digits === 1 ? 'place' : 'places'}`} value={String(truncatedPi(digits))} />
        <Stat label="Error in the circle's length" value={err < 1e-9 ? 'under 1 nanometre' : humanLength(err)} />
      </div>
      <p style={sx.note} role="status">
        {PI} is irrational, so no number of places is ever exact. Find the fewest places that put the error under 1 cm for each object. Engineering is not chasing the endless digits; it is knowing how many are enough.
      </p>
    </div>
  )
}

// Twelve equal steps to the octave: each is the twelfth root of 2, and seven
// of them land achingly close to the pure 3 : 2.
function SemitoneSteps({ spec }: { spec: InteractiveSpec }) {
  const [k, setK] = useState(clamp(Math.floor(init(spec, 'k', 0)), 0, 12))
  const ratio = Math.pow(2, k / 12)
  const x = (v: number) => 20 + (v - 1) * 640
  const play = () => {
    try {
      const ctx = new AudioContext()
      const tone = (freq: number, at: number, sec: number) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.frequency.value = freq
        gain.gain.setValueAtTime(0.0001, ctx.currentTime + at)
        gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + at + 0.03)
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + sec)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(ctx.currentTime + at)
        osc.stop(ctx.currentTime + at + sec + 0.05)
      }
      tone(220, 0, 0.45)
      tone(220 * ratio, 0.5, 0.45)
      tone(220, 1.05, 0.8)
      tone(220 * ratio, 1.05, 0.8)
      setTimeout(() => { ctx.close().catch(() => undefined) }, 2300)
    } catch { /* no sound on this device; the picture still tells the story */ }
  }
  return (
    <div>
      <NumBox label="Steps up (of 12)" value={k} min={0} max={12} onChange={setK} />
      <svg viewBox="0 0 680 110" style={{ ...sx.svg, marginTop: 12 }} role="img" aria-label="Frequency ratio of the chosen step">
        <line x1={20} y1={62} x2={660} y2={62} stroke={C.grid} />
        {Array.from({ length: 13 }, (_, i) => {
          const v = Math.pow(2, i / 12)
          return <line key={i} x1={x(v)} y1={56} x2={x(v)} y2={68} stroke={C.axis} />
        })}
        <line x1={x(1.5)} y1={30} x2={x(1.5)} y2={86} stroke={C.line2} strokeWidth={2} />
        <text x={x(1.5)} y={22} textAnchor="middle" fill={C.line2} fontSize="12">pure 3 : 2 = 1.5</text>
        <circle cx={x(ratio)} cy={62} r={8} fill={C.line} />
        <text x={x(ratio)} y={100} textAnchor="middle" fill={C.text} fontSize="13" fontWeight="600">{fmt(ratio, 5)}</text>
        <text x={24} y={100} fill={C.axis} fontSize="12">1 (start)</text>
        <text x={620} y={100} fill={C.axis} fontSize="12">2 (octave)</text>
      </svg>
      <p style={sx.note} role="status">
        {k === 7
          ? 'Seven steps give 1.49831, and the pure ratio is 1.5. The miss is about 0.0017, too small for most ears, and it is the price of making all twelve steps equal: the step is the twelfth root of 2, an irrational number.'
          : k === 12
            ? 'Twelve steps double the pitch exactly: one octave. Every single step multiplies by the twelfth root of 2.'
            : 'Each step multiplies the pitch by the same irrational factor, about 1.0595. Move to 7 steps and compare with the pure 3 : 2.'}
      </p>
      <button type="button" style={{ ...sx.button, marginTop: 10 }} onClick={play}>Hear it (your note, then both together)</button>
    </div>
  )
}

function FactorTree({ spec }: { spec: InteractiveSpec }) {
  const start = Math.min(99999, Math.max(4, Math.floor(init(spec, 'n', 360))))
  const [n, setN] = useState(start)
  const [pieces, setPieces] = useState<number[]>([start])
  const [picked, setPicked] = useState<number | null>(null)
  const [first, setFirst] = useState<string | null>(null)
  const [routes, setRoutes] = useState<{ first: string; primes: string }[]>([])
  const [err, setErr] = useState('')
  const times = ` ${TIMES} `
  const splits = (v: number) => factorPairs(v)
  const done = pieces.length > 1 && pieces.every(v => splits(v).length === 0)
  const restart = (value: number) => { setPieces([value]); setPicked(null); setFirst(null) }
  const split = (i: number, a: number, b: number) => {
    const next = [...pieces.slice(0, i), a, b, ...pieces.slice(i + 1)]
    const opening = first ?? `${a}${times}${b}`
    setFirst(opening)
    setPieces(next)
    setPicked(null)
    if (next.every(v => splits(v).length === 0)) {
      const primes = [...next].sort((x, y) => x - y).join(times)
      setRoutes(r => [...r, { first: opening, primes }].slice(-4))
    }
  }
  const change = (e: ChangeEvent<HTMLInputElement>) => {
    const v = Math.floor(Number(e.target.value))
    if (!Number.isFinite(v) || v < 4 || v > 99999) { setErr('Enter a whole number from 4 to 99999.'); return }
    if (splits(v).length === 0) { setErr(`${v} is prime, so it cannot be split. Try another number.`); return }
    setErr('')
    setN(v)
    setRoutes([])
    restart(v)
  }
  // Every route ends with the same primes (the splits are computed, so no
  // route can slip); the goal is to have seen that from two different starts.
  const reached = new Set(routes.map(r => r.first)).size >= 2
  return (
    <div>
      <label style={sx.control}><span style={sx.label}>Number</span>
        <input type="number" min={4} max={99999} defaultValue={n} onChange={change} style={sx.number} /></label>
      {err && <p style={{ ...sx.note, color: C.warn, marginTop: 8 }}>{err}</p>}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginTop: 14 }} aria-label="Pieces so far">
        {pieces.map((v, i) => {
          const prime = splits(v).length === 0
          return (
            <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              {i > 0 && <span style={{ color: C.axis }}>{TIMES}</span>}
              {prime
                ? <span style={{ ...sx.button, cursor: 'default', borderColor: C.point }}>{v}</span>
                : <button type="button" aria-pressed={picked === i} aria-label={`Split ${v}`} onClick={() => setPicked(picked === i ? null : i)}
                    style={{ ...sx.button, fontWeight: 700, borderColor: picked === i ? C.line : 'var(--border)' }}>{v}</button>}
            </span>
          )
        })}
      </div>
      {picked !== null && pieces[picked] !== undefined && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }} aria-label={`Ways to split ${pieces[picked]}`}>
          {splits(pieces[picked]).map(([a, b]) => (
            <button key={a} type="button" style={sx.button} onClick={() => split(picked, a, b)}>{`${a}${times}${b}`}</button>
          ))}
        </div>
      )}
      <p style={sx.note}>
        {done
          ? `Only primes are left: ${[...pieces].sort((x, y) => x - y).join(times)}, which is ${formatFactorisation(n, times, true)}. You began with ${first}.`
          : first
            ? 'Click any number that can still be split. Numbers with a green edge are prime.'
            : `Click ${pieces[0]} and choose how to split it. There is more than one way to begin.`}
      </p>
      {first && <button type="button" style={sx.button} onClick={() => restart(n)}>Start again a different way</button>}
      {routes.length > 0 && (
        <div style={sx.stats}>
          {routes.map((r, i) => <Stat key={i} label={`Route ${i + 1}: began with ${r.first}`} value={r.primes} />)}
        </div>
      )}
      {routes.length > 0 && (
        <p style={{ ...sx.note, color: reached ? C.point : C.text }}>
          {reached
            ? 'You began in different ways and ended with exactly the same primes. No route can end anywhere else: that is the Fundamental Theorem of Arithmetic.'
            : 'Now start again and choose a different first split. Will the primes at the end be different?'}
        </p>
      )}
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
    case 'factor_tree': return <FactorTree spec={spec} />
    case 'chair_rows': return <ChairRows spec={spec} />
    case 'circle_track': return <CircleTrack spec={spec} />
    case 'gear_pair': return <GearPair spec={spec} />
    case 'bit_grid': return <BitGrid spec={spec} />
    case 'code_breaker': return <CodeBreaker spec={spec} />
    case 'pulse_ring': return <PulseRing spec={spec} />
    case 'cycle_sim': return <CycleSim spec={spec} />
    case 'paper_fold': return <PaperFold spec={spec} />
    case 'float_check': return <FloatCheck spec={spec} />
    case 'pi_digits': return <PiDigits spec={spec} />
    case 'semitone_steps': return <SemitoneSteps spec={spec} />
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
    case 'number_line': return <NumberLine spec={spec} />
    case 'fraction_bars': return <FractionBars spec={spec} />
    case 'angle_lines': return <AngleLines spec={spec} />
    case 'rect_grid': return <RectGrid spec={spec} />
    case 'plot_point': return <PlotPoint spec={spec} />
    case 'function_plot': return <FunctionPlot spec={spec} />
    case 'venn_sets': return <VennSets spec={spec} />
    case 'counting': return <Counting spec={spec} />
    case 'vectors_2d': return <Vectors2d spec={spec} />
    case 'root_explorer': return <RootExplorer spec={spec} />
    default: return null
  }
}
