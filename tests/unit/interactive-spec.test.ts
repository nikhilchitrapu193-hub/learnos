// tests/unit/interactive-spec.test.ts  <- NEW
import { describe, it, expect } from 'vitest'
import {
  validateInteractiveSpec, solveQuadratic, evalPoly, countRealZeros, solveLinearPair,
  primeFactors, hcf, lcm, formatFactorisation, apTerm, apSum, distance, sectionPoint,
  tangentCount, tangentLength, sectorArea, arcLength, segmentArea, solidMeasures,
  groupedStats, theoretical, trialSucceeds, round, WIDGET_KINDS,
} from '../../lib/interactive-spec'

describe('validateInteractiveSpec', () => {
  it('accepts every known widget', () => {
    for (const widget of WIDGET_KINDS) expect(validateInteractiveSpec({ widget }).ok).toBe(true)
  })
  it('keeps initial values, variant and task', () => {
    const r = validateInteractiveSpec({ widget: 'quadratic_graph', initial: { a: 1, b: -2, c: -3 }, variant: 'x', task: 'Try it' })
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.spec).toEqual({ widget: 'quadratic_graph', initial: { a: 1, b: -2, c: -3 }, variant: 'x', task: 'Try it' })
  })
  it('rejects unknown widgets and malformed records', () => {
    expect(validateInteractiveSpec(null).ok).toBe(false)
    expect(validateInteractiveSpec([]).ok).toBe(false)
    expect(validateInteractiveSpec({ widget: 'eval_anything' }).ok).toBe(false)
    expect(validateInteractiveSpec({ widget: 'sector', initial: { r: 'big' } }).ok).toBe(false)
    expect(validateInteractiveSpec({ widget: 'sector', initial: { r: Infinity } }).ok).toBe(false)
    expect(validateInteractiveSpec({ widget: 'sector', task: 'x'.repeat(301) }).ok).toBe(false)
  })
})

describe('quadratics and polynomials', () => {
  it('finds two real roots', () => {
    const r = solveQuadratic(1, -2, -3)
    expect(r.kind).toBe('two_real')
    if (r.kind === 'two_real') { expect(r.discriminant).toBe(16); expect(r.roots).toEqual([-1, 3]) }
  })
  it('finds equal roots', () => {
    const r = solveQuadratic(1, -4, 4)
    expect(r.kind).toBe('equal')
    if (r.kind === 'equal') expect(r.roots).toEqual([2])
  })
  it('reports no real roots', () => {
    const r = solveQuadratic(2, -4, 5)
    expect(r.kind).toBe('no_real')
    if (r.kind === 'no_real') expect(r.discriminant).toBe(-24)
  })
  it('orders roots when a is negative', () => {
    const r = solveQuadratic(-1, 0, 4)
    if (r.kind === 'two_real') expect(r.roots).toEqual([-2, 2])
    else throw new Error('expected two roots')
  })
  it('refuses a = 0', () => expect(solveQuadratic(0, 2, 1).kind).toBe('not_quadratic'))
  it('evaluates polynomials highest power first', () => {
    expect(evalPoly([1, -2, -3], 3)).toBe(0)
    expect(evalPoly([2, 0, 0, 1], 2)).toBe(17)
  })
  it('counts zeros of linear, quadratic and cubic graphs', () => {
    expect(countRealZeros([0, 0, 2, -3])).toBe(1)
    expect(countRealZeros([0, 1, 0, -4])).toBe(2)
    expect(countRealZeros([0, 1, 0, 4])).toBe(0)
    expect(countRealZeros([1, 0, -4, 0])).toBe(3)
    expect(countRealZeros([0, 0, 0, 0])).toBe(0)
  })
})

describe('pair of linear equations', () => {
  it('solves an intersecting pair', () => {
    const r = solveLinearPair(1, 1, 5, 2, -1, 4)
    expect(r).toEqual({ kind: 'intersecting', x: 3, y: 2 })
  })
  it('detects parallel lines', () => expect(solveLinearPair(1, 2, 4, 2, 4, 12).kind).toBe('parallel'))
  it('detects coincident lines', () => expect(solveLinearPair(2, 7, 3, 4, 14, 6).kind).toBe('coincident'))
  it('rejects an equation with no variables', () => expect(solveLinearPair(0, 0, 1, 1, 1, 1).kind).toBe('invalid'))
})

describe('real numbers', () => {
  it('factorises', () => {
    expect(primeFactors(140)).toEqual([2, 2, 5, 7])
    expect(primeFactors(97)).toEqual([97])
    expect(primeFactors(1)).toEqual([])
  })
  it('finds HCF and LCM and their product rule', () => {
    expect(hcf(96, 404)).toBe(4)
    expect(lcm(96, 404)).toBe(9696)
    expect(hcf(6, 20) * lcm(6, 20)).toBe(6 * 20)
  })
  it('formats with powers', () => expect(formatFactorisation(360, ' * ')).toBe('2^3 * 3^2 * 5'))
  it('writes powers as raised figures when asked to', () => {
    const cubed = String.fromCharCode(0xb3)
    const squared = String.fromCharCode(0xb2)
    expect(formatFactorisation(360, ' * ', true)).toBe(`2${cubed} * 3${squared} * 5`)
    expect(formatFactorisation(1024, ' * ', true)).toBe('2' + String.fromCharCode(0xb9) + String.fromCharCode(0x2070))
    expect(formatFactorisation(97, ' * ', true)).toBe('97')
  })
})

describe('arithmetic progressions', () => {
  it('nth term', () => expect(apTerm(4, 3, 20)).toBe(61))
  it('sum of n terms', () => expect(apSum(2, 3, 15)).toBe(345))
})

describe('coordinate geometry', () => {
  it('distance formula', () => expect(distance(1, 2, 4, 6)).toBe(5))
  it('midpoint is the 1:1 section point', () => expect(sectionPoint(2, 3, 8, 7, 1, 1)).toEqual({ x: 5, y: 5 }))
  it('internal division 2:1', () => expect(sectionPoint(0, 0, 6, 3, 2, 1)).toEqual({ x: 4, y: 2 }))
  it('rejects a zero total ratio', () => expect(sectionPoint(0, 0, 1, 1, 0, 0)).toBeNull())
})

describe('circles', () => {
  it('tangent count by position', () => {
    expect(tangentCount(3, 5)).toBe(0)
    expect(tangentCount(5, 5)).toBe(1)
    expect(tangentCount(13, 5)).toBe(2)
  })
  it('tangent length from Pythagoras', () => {
    expect(tangentLength(13, 5)).toBe(12)
    expect(tangentLength(3, 5)).toBeNull()
  })
  it('quarter sector of radius 14', () => {
    expect(round(sectorArea(14, 90), 1)).toBe(153.9)
    expect(round(arcLength(14, 90), 1)).toBe(22)
  })
  it('segment is sector minus triangle', () => {
    expect(round(segmentArea(10, 90), 2)).toBe(round(sectorArea(10, 90) - 50, 2))
  })
})

describe('solids', () => {
  it('cylinder', () => {
    const m = solidMeasures('cylinder', 3, 10)
    expect(round(m.volume / Math.PI, 6)).toBe(90)
    expect(round(m.surface / Math.PI, 6)).toBe(78)
  })
  it('cone uses slant height', () => {
    const m = solidMeasures('cone', 3, 4)
    expect(round(m.surface / Math.PI, 6)).toBe(24)
    expect(round(m.volume / Math.PI, 6)).toBe(12)
  })
  it('cylinder with hemisphere adds volumes', () => {
    const m = solidMeasures('cylinder_hemisphere', 3, 10)
    expect(round(m.volume / Math.PI, 6)).toBe(108)
  })
  it('joined faces are not counted in a cone on a cylinder', () => {
    const m = solidMeasures('cylinder_cone', 3, 10, 4)
    expect(round(m.surface / Math.PI, 6)).toBe(9 + 60 + 15)
  })
})

describe('grouped data', () => {
  const freqs = [5, 8, 15, 16, 6]
  const s = groupedStats(freqs, 0, 10)
  it('totals and cumulative frequencies', () => {
    expect(s.total).toBe(50)
    expect(s.cumulative).toEqual([5, 13, 28, 44, 50])
  })
  it('mean from class marks', () => expect(s.mean).toBe(27))
  it('median from the median class', () => expect(s.median).toBe(28))
  it('mode from the modal class', () => expect(round(s.mode ?? 0, 2)).toBe(30.91))
  it('handles empty data', () => expect(groupedStats([0, 0], 0, 10).mean).toBeNull())
})

describe('probability', () => {
  it('theoretical values', () => {
    expect(theoretical('coin')).toEqual({ favourable: 1, total: 2 })
    expect(theoretical('die', { threshold: 4 })).toEqual({ favourable: 2, total: 6 })
    expect(theoretical('two_coins')).toEqual({ favourable: 2, total: 4 })
    expect(theoretical('balls', { red: 3, other: 5 })).toEqual({ favourable: 3, total: 8 })
  })
  it('an impossible event never succeeds and a certain one always does', () => {
    const rand = () => 0.999
    expect(trialSucceeds('die', rand, { threshold: 6 })).toBe(false)
    expect(trialSucceeds('die', () => 0, { threshold: 0 })).toBe(true)
  })
  it('trials follow the injected random source', () => {
    expect(trialSucceeds('coin', () => 0.2)).toBe(true)
    expect(trialSucceeds('coin', () => 0.8)).toBe(false)
    expect(trialSucceeds('balls', () => 0.1, { red: 3, other: 5 })).toBe(true)
    expect(trialSucceeds('balls', () => 0.9, { red: 3, other: 5 })).toBe(false)
  })
})
