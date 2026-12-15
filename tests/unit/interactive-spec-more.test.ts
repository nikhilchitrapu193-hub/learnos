// tests/unit/interactive-spec-more.test.ts  <- NEW
// Pure maths behind the widgets added for Classes 6 to 9, 11 and 12.
import { describe, it, expect } from 'vitest'
import {
  addFractions, angleBetween, classifyAngle, compareFractions, degToRad, det2, dot, evalFunction, factorial, factorPairs,
  circumferenceError, coincidences, humanLength, MESSAGE_LENGTH, messageBit, mulberry32, pickTwoPrimes, truncatedPi,
  FUNCTION_KINDS, mixedNumber, multiplesUpTo, multiplyFractions, nCr, nPr, numericIntegral, numericSlope,
  isPerfectSquare, pascalRow, quadrantOf, rootApproximations, setRegions, simplifyFraction, thirdAngle,
  validateInteractiveSpec, WIDGET_KINDS,
} from '../../lib/interactive-spec'

describe('fractions', () => {
  it('reduces to lowest terms and keeps the sign on top', () => {
    expect(simplifyFraction(6, 8)).toEqual({ n: 3, d: 4 })
    expect(simplifyFraction(3, -6)).toEqual({ n: -1, d: 2 })
    expect(simplifyFraction(0, 5)).toEqual({ n: 0, d: 1 })
    expect(simplifyFraction(1, 0)).toEqual({ n: 1, d: 0 })
  })
  it('adds, multiplies and compares', () => {
    expect(addFractions({ n: 3, d: 4 }, { n: 5, d: 6 })).toEqual({ n: 19, d: 12 })
    expect(multiplyFractions({ n: 1, d: 2 }, { n: 3, d: 4 })).toEqual({ n: 3, d: 8 })
    expect(compareFractions({ n: 1, d: 6 }, { n: 1, d: 4 })).toBe(-1)
    expect(compareFractions({ n: 2, d: 4 }, { n: 3, d: 6 })).toBe(0)
    expect(compareFractions({ n: 5, d: 6 }, { n: 3, d: 4 })).toBe(1)
  })
  it('writes an improper fraction as a mixed number', () => {
    expect(mixedNumber(7, 4)).toEqual({ whole: 1, n: 3, d: 4 })
    expect(mixedNumber(8, 4)).toEqual({ whole: 2, n: 0, d: 1 })
  })
})

describe('angles', () => {
  it('names an angle by its measure', () => {
    expect(classifyAngle(0)).toBe('zero')
    expect(classifyAngle(45)).toBe('acute')
    expect(classifyAngle(90)).toBe('right')
    expect(classifyAngle(120)).toBe('obtuse')
    expect(classifyAngle(180)).toBe('straight')
    expect(classifyAngle(270)).toBe('reflex')
    expect(classifyAngle(360)).toBe('complete')
  })
  it('converts degrees to radians', () => {
    expect(degToRad(180)).toBeCloseTo(Math.PI, 10)
    expect(degToRad(90)).toBeCloseTo(Math.PI / 2, 10)
  })
  it('finds the third angle of a triangle or refuses', () => {
    expect(thirdAngle(60, 50)).toBe(70)
    expect(thirdAngle(100, 80)).toBeNull()
    expect(thirdAngle(120, 100)).toBeNull()
  })
})

describe('coordinates', () => {
  it('places a point in its quadrant or on an axis', () => {
    expect(quadrantOf(4, 3)).toBe('I')
    expect(quadrantOf(-4, 3)).toBe('II')
    expect(quadrantOf(-4, -3)).toBe('III')
    expect(quadrantOf(4, -3)).toBe('IV')
    expect(quadrantOf(0, 3)).toBe('y-axis')
    expect(quadrantOf(4, 0)).toBe('x-axis')
    expect(quadrantOf(0, 0)).toBe('origin')
  })
})

describe('function graphs', () => {
  it('evaluates each function, with NaN outside its domain', () => {
    expect(evalFunction('linear', 2, 3, 1)).toBe(7)
    expect(evalFunction('cubic', 1)).toBe(-2)
    expect(evalFunction('modulus', -4)).toBe(4)
    expect(evalFunction('signum', -0.5)).toBe(-1)
    expect(evalFunction('floor', -1.2)).toBe(-2)
    expect(Number.isNaN(evalFunction('reciprocal', 0))).toBe(true)
    expect(Number.isNaN(evalFunction('log', -1))).toBe(true)
    expect(Number.isNaN(evalFunction('arcsin', 2))).toBe(true)
    expect(Number.isNaN(evalFunction('tangent', Math.PI / 2))).toBe(true)
    for (const k of FUNCTION_KINDS) expect(typeof evalFunction(k, 0.5)).toBe('number')
  })
  it('estimates the slope of the tangent', () => {
    expect(numericSlope(x => x * x, 3)).toBeCloseTo(6, 4)
    expect(numericSlope(x => evalFunction('cubic', x), 1)).toBeCloseTo(0, 4)
    expect(numericSlope(Math.sin, 0)).toBeCloseTo(1, 4)
    expect(Number.isNaN(numericSlope(x => evalFunction('log', x), 0))).toBe(true)
  })
  it('estimates the signed area under a graph', () => {
    expect(numericIntegral(x => x * x, 0, 3)).toBeCloseTo(9, 6)
    expect(numericIntegral(x => x, 0, -2)).toBeCloseTo(2, 6)
    expect(numericIntegral(Math.sin, 0, Math.PI)).toBeCloseTo(2, 5)
    expect(numericIntegral(x => x, 1, 1)).toBe(0)
    expect(Number.isNaN(numericIntegral(x => evalFunction('reciprocal', x), -1, 1))).toBe(true)
  })
})

describe('sets', () => {
  const U = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
  it('lists multiples up to a limit', () => {
    expect(multiplesUpTo(5, 12)).toEqual([5, 10])
    expect(multiplesUpTo(0, 12)).toEqual([])
  })
  it('splits the universal set into regions', () => {
    const r = setRegions(multiplesUpTo(2, 12), multiplesUpTo(3, 12), U)
    expect(r.intersection).toEqual([6, 12])
    expect(r.union).toEqual([2, 3, 4, 6, 8, 9, 10, 12])
    expect(r.aOnly).toEqual([2, 4, 8, 10])
    expect(r.bOnly).toEqual([3, 9])
    expect(r.complementA).toEqual([1, 3, 5, 7, 9, 11])
    expect(r.neither).toEqual([1, 5, 7, 11])
    expect(r.aOnly.length + r.bOnly.length + r.intersection.length + r.neither.length).toBe(12)
  })
  it('finds disjoint sets', () => {
    expect(setRegions(multiplesUpTo(5, 12), multiplesUpTo(6, 12), U).intersection).toEqual([])
  })
})

describe('counting', () => {
  it('computes factorials, arrangements and selections', () => {
    expect(factorial(0)).toBe(1)
    expect(factorial(5)).toBe(120)
    expect(factorial(10)).toBe(3628800)
    expect(Number.isNaN(factorial(-1))).toBe(true)
    expect(nPr(5, 2)).toBe(20)
    expect(nCr(5, 2)).toBe(10)
    expect(nCr(10, 5)).toBe(252)
    expect(nPr(5, 6)).toBe(0)
    expect(nCr(5, 6)).toBe(0)
  })
  it('links arrangements and selections', () => {
    for (let n = 1; n <= 10; n++) for (let r = 0; r <= n; r++) expect(nPr(n, r)).toBe(nCr(n, r) * factorial(r))
  })
  it('builds rows of the Pascal triangle', () => {
    expect(pascalRow(0)).toEqual([1])
    expect(pascalRow(4)).toEqual([1, 4, 6, 4, 1])
    expect(pascalRow(10).reduce((a, b) => a + b, 0)).toBe(1024)
  })
})

describe('vectors and 2 x 2 matrices', () => {
  it('computes the dot product, the determinant and the angle', () => {
    expect(dot(3, 1, 1, 3)).toBe(6)
    expect(det2(3, 1, 1, 3)).toBe(8)
    expect(det2(2, 4, 1, 2)).toBe(0)
    expect(angleBetween(1, 0, 0, 1)).toBeCloseTo(90, 8)
    expect(angleBetween(1, 0, -1, 0)).toBeCloseTo(180, 8)
    expect(angleBetween(0, 0, 1, 1)).toBeNull()
  })
})

describe('widget list', () => {
  it('accepts every widget kind and still rejects unknown ones', () => {
    expect(WIDGET_KINDS.length).toBe(37)
    for (const w of WIDGET_KINDS) expect(validateInteractiveSpec({ widget: w }).ok).toBe(true)
    expect(validateInteractiveSpec({ widget: 'number_lines' }).ok).toBe(false)
  })
})

describe('factor tree', () => {
  it('lists every way to split a number into two factors bigger than 1', () => {
    expect(factorPairs(360).length).toBe(11)
    expect(factorPairs(360)[0]).toEqual([2, 180])
    expect(factorPairs(360)).toContainEqual([8, 45])
    expect(factorPairs(360)).toContainEqual([18, 20])
    expect(factorPairs(36)).toEqual([[2, 18], [3, 12], [4, 9], [6, 6]])
    for (const [a, b] of factorPairs(32760)) { expect(a * b).toBe(32760); expect(a).toBeLessThanOrEqual(b); expect(a).toBeGreaterThan(1) }
  })
  it('has no split for a prime, which is how the tree knows where to stop', () => {
    for (const p of [2, 3, 5, 7, 13, 97, 3607]) expect(factorPairs(p)).toEqual([])
    expect(factorPairs(1)).toEqual([])
    expect(factorPairs(4)).toEqual([[2, 2]])
  })
  it('accepts a starting number in its settings', () => {
    const check = validateInteractiveSpec({ widget: 'factor_tree', initial: { n: 360 }, task: 'Split 360 two different ways.' })
    expect(check.ok && check.spec.initial?.n).toBe(360)
  })
})

describe('laboratory helpers', () => {
  const prime = (n: number) => { for (let p = 2; p * p <= n; p++) if (n % p === 0) return false; return n >= 2 }
  it('deals two distinct primes of the right size, the same ones for the same seed', () => {
    for (let level = 1; level <= 4; level++) {
      const lo = [2, 10, 100, 1000][level - 1]
      const hi = [9, 99, 999, 9999][level - 1]
      for (let seed = 1; seed <= 30; seed++) {
        const [p, q] = pickTwoPrimes(level, seed)
        expect(prime(p) && prime(q)).toBe(true)
        expect(p).toBeLessThan(q)
        expect(p).toBeGreaterThanOrEqual(lo)
        expect(q).toBeLessThanOrEqual(hi)
        expect(pickTwoPrimes(level, seed)).toEqual([p, q])
      }
    }
    expect(pickTwoPrimes(2, 1)).not.toEqual(pickTwoPrimes(2, 2))
  })
  it('spreads its random numbers over the unit interval', () => {
    const rng = mulberry32(42)
    const values = Array.from({ length: 1000 }, rng)
    expect(values.every(v => v >= 0 && v < 1)).toBe(true)
    expect(values.filter(v => v < 0.5).length).toBeGreaterThan(400)
    expect(values.filter(v => v < 0.5).length).toBeLessThan(600)
  })
  it('carries a 1679-bit message, 23 x 73, with the right ink', () => {
    expect(MESSAGE_LENGTH).toBe(1679)
    let ones = 0
    for (let i = 0; i < MESSAGE_LENGTH; i++) ones += messageBit(i)
    expect(ones).toBe(330)
    expect(messageBit(-1)).toBe(0)
    expect(messageBit(MESSAGE_LENGTH)).toBe(0)
  })
  it('lists the coincidences of two cycles', () => {
    expect(coincidences(13, 4, 100)).toEqual([52])
    expect(coincidences(12, 4, 100)).toEqual([12, 24, 36, 48, 60, 72, 84, 96])
    expect(coincidences(13, 17, 200)).toEqual([])
    expect(coincidences(26, 23, 650)).toEqual([598])
  })
  it('truncates pi and prices the error in plain units', () => {
    expect(truncatedPi(2)).toBe(3.14)
    expect(truncatedPi(5)).toBe(3.14159)
    expect(truncatedPi(15)).toBe(3.141592653589793)
    expect(circumferenceError(1, 15)).toBeLessThan(1e-9)
    const earthAt2 = circumferenceError(6371000, 2)
    expect(earthAt2).toBeGreaterThan(20000)
    expect(earthAt2).toBeLessThan(21000)
    expect(humanLength(20300)).toBe('20.3 km')
    expect(humanLength(0.0083)).toBe('8.3 mm')
    expect(humanLength(0.83)).toBe('83 cm')
  })
})

describe('square roots', () => {
  it('knows the perfect squares', () => {
    expect([1, 4, 9, 16, 25, 36, 49].every(isPerfectSquare)).toBe(true)
    expect([2, 3, 5, 8, 10, 50].some(isPerfectSquare)).toBe(false)
    expect(isPerfectSquare(-4)).toBe(false)
  })
  it('lists decimals just below the root, whose squares fall short', () => {
    expect(rootApproximations(2, 3)).toEqual([
      { value: 1.4, square: 1.96 }, { value: 1.41, square: 1.9881 }, { value: 1.414, square: 1.999396 },
    ])
    for (const n of [2, 3, 5, 7, 10, 47]) for (const s of rootApproximations(n)) expect(s.square).toBeLessThan(n)
    expect(rootApproximations(9, 2)).toEqual([{ value: 3, square: 9 }, { value: 3, square: 9 }])
  })
})
