// tests/unit/mastery-engine.test.ts  <- NEW (rebuild)
// Pure-function tests for the hybrid KST x BKT mastery engine.
// These lock the five decisions in code. No DB required.
import { describe, it, expect } from 'vitest'
import {
  BKT_DEFAULTS,
  PRIOR_CLAMP_MIN,
  PRIOR_CLAMP_MAX,
  TIER_WEIGHTS,
  clampPrior,
  softAndGeometricMean,
  tierWeightedValue,
  computeHybridPrior,
  bktPosterior,
  bktTransition,
  isMisconceptionKind,
  shouldAcceptPriorUpdate,
} from '@/lib/mastery-engine'

describe('clampPrior (decision #2: clamp band, never a hard gate)', () => {
  it('clamps below the band to 0.1', () => {
    expect(clampPrior(0.001)).toBe(PRIOR_CLAMP_MIN)
    expect(clampPrior(0)).toBe(PRIOR_CLAMP_MIN)
  })
  it('clamps above the band to 0.9', () => {
    expect(clampPrior(0.99)).toBe(PRIOR_CLAMP_MAX)
    expect(clampPrior(1)).toBe(PRIOR_CLAMP_MAX)
  })
  it('passes through values inside the band', () => {
    expect(clampPrior(0.5)).toBe(0.5)
    expect(clampPrior(0.1)).toBe(0.1)
    expect(clampPrior(0.9)).toBe(0.9)
  })
  it('falls back to the cold-start prior on non-finite input', () => {
    expect(clampPrior(NaN)).toBe(BKT_DEFAULTS.p_init)
    expect(clampPrior(Infinity)).toBe(BKT_DEFAULTS.p_init)
  })
})

describe('softAndGeometricMean (decision #1: soft-AND, NOT noisy-OR)', () => {
  it('returns the cold-start prior for an empty prerequisite set', () => {
    expect(softAndGeometricMean([])).toBe(BKT_DEFAULTS.p_init)
  })
  it('is the identity for a single value', () => {
    expect(softAndGeometricMean([0.6])).toBeCloseTo(0.6, 10)
  })
  it('REGRESSION: one weak prerequisite drags the aggregate down (kills noisy-OR)', () => {
    // Deliberately non-saturating values: [0.9, 0.2].
    // geometric mean = sqrt(0.18) ~ 0.424; noisy-OR = 1-(0.1*0.8) = 0.92.
    // The original bug shipped noisy-OR; a test with saturating inputs masked it.
    const v = softAndGeometricMean([0.9, 0.2])
    expect(v).toBeCloseTo(Math.sqrt(0.18), 6)
    expect(v).toBeLessThan(0.5)      // soft-AND behaviour
    expect(v).not.toBeCloseTo(0.92, 2) // explicitly not noisy-OR
  })
  it('all-high inputs stay high', () => {
    expect(softAndGeometricMean([0.9, 0.85, 0.8])).toBeGreaterThan(0.8)
  })
  it('is order-independent', () => {
    expect(softAndGeometricMean([0.3, 0.7, 0.9]))
      .toBeCloseTo(softAndGeometricMean([0.9, 0.3, 0.7]), 10)
  })
  it('tolerates a zero without collapsing to NaN/-Infinity', () => {
    const v = softAndGeometricMean([0, 0.9])
    expect(Number.isFinite(v)).toBe(true)
    expect(v).toBeGreaterThanOrEqual(0)
  })
})

describe('tierWeightedValue (decision #3: evidence tier weights the prior)', () => {
  it('EXPLICIT passes the mastery through at full weight', () => {
    expect(tierWeightedValue(0.9, 'EXPLICIT')).toBeCloseTo(0.9, 10)
    expect(tierWeightedValue(0.1, 'EXPLICIT')).toBeCloseTo(0.1, 10)
  })
  it('lower tiers pull the contribution toward neutral 0.5', () => {
    const explicit = tierWeightedValue(0.9, 'EXPLICIT')
    const inferred = tierWeightedValue(0.9, 'CURRICULUM_INFERRED')
    const hypothesis = tierWeightedValue(0.9, 'PEDAGOGICAL_HYPOTHESIS')
    expect(explicit).toBeGreaterThan(inferred)
    expect(inferred).toBeGreaterThan(hypothesis)
    expect(hypothesis).toBeGreaterThan(0.5)
  })
  it('for a LOW mastery, lower tiers pull UP toward neutral (uncertainty is symmetric)', () => {
    const explicit = tierWeightedValue(0.1, 'EXPLICIT')
    const hypothesis = tierWeightedValue(0.1, 'PEDAGOGICAL_HYPOTHESIS')
    expect(hypothesis).toBeGreaterThan(explicit)
    expect(hypothesis).toBeLessThan(0.5)
  })
  it('unknown/null tier gets the most conservative weight', () => {
    expect(tierWeightedValue(0.9, null)).toBeCloseTo(
      tierWeightedValue(0.9, 'PEDAGOGICAL_HYPOTHESIS'), 10)
    expect(TIER_WEIGHTS.PEDAGOGICAL_HYPOTHESIS).toBeLessThan(TIER_WEIGHTS.CURRICULUM_INFERRED)
  })
})

describe('computeHybridPrior (KST structure -> BKT prior)', () => {
  it('no prerequisites -> flat cold-start prior (deferred: placement diagnostic)', () => {
    expect(computeHybridPrior([])).toBe(BKT_DEFAULTS.p_init)
  })
  it('strong explicit prerequisites -> high (but clamped) prior', () => {
    const prior = computeHybridPrior([
      { mastery: 0.95, tier: 'EXPLICIT' },
      { mastery: 0.92, tier: 'EXPLICIT' },
    ])
    expect(prior).toBeGreaterThan(0.85)
    expect(prior).toBeLessThanOrEqual(PRIOR_CLAMP_MAX)
  })
  it('weak prerequisites never gate below the clamp floor', () => {
    const prior = computeHybridPrior([
      { mastery: 0.02, tier: 'EXPLICIT' },
      { mastery: 0.03, tier: 'EXPLICIT' },
    ])
    expect(prior).toBe(PRIOR_CLAMP_MIN)
  })
  it('a hypothesis-tier weak prerequisite hurts less than an explicit one', () => {
    const withExplicitWeak = computeHybridPrior([
      { mastery: 0.9, tier: 'EXPLICIT' },
      { mastery: 0.2, tier: 'EXPLICIT' },
    ])
    const withHypothesisWeak = computeHybridPrior([
      { mastery: 0.9, tier: 'EXPLICIT' },
      { mastery: 0.2, tier: 'PEDAGOGICAL_HYPOTHESIS' },
    ])
    expect(withHypothesisWeak).toBeGreaterThan(withExplicitWeak)
  })
})

describe('bktPosterior (BKT evidence update)', () => {
  it('a correct answer raises belief', () => {
    const pL = 0.3
    const posterior = bktPosterior(pL, true, BKT_DEFAULTS.p_guess, BKT_DEFAULTS.p_slip)
    expect(posterior).toBeGreaterThan(pL)
  })
  it('an incorrect answer lowers belief', () => {
    const pL = 0.5
    const posterior = bktPosterior(pL, false, BKT_DEFAULTS.p_guess, BKT_DEFAULTS.p_slip)
    expect(posterior).toBeLessThan(pL)
  })
  it('stays within [0, 1]', () => {
    for (const pL of [0, 0.1, 0.5, 0.9, 1]) {
      for (const c of [true, false]) {
        const v = bktPosterior(pL, c, BKT_DEFAULTS.p_guess, BKT_DEFAULTS.p_slip)
        expect(v).toBeGreaterThanOrEqual(0)
        expect(v).toBeLessThanOrEqual(1)
      }
    }
  })
})

describe('bktTransition (learning opportunity)', () => {
  it('the learning-transition step never decreases mastery', () => {
    const posterior = 0.5
    const next = bktTransition(posterior, BKT_DEFAULTS.p_learn)
    expect(next).toBeGreaterThanOrEqual(posterior)
  })
  it('repeated correct answers converge upward toward 1, never exceeding it', () => {
    let pL = 0.1
    for (let i = 0; i < 20; i++) {
      const posterior = bktPosterior(pL, true, BKT_DEFAULTS.p_guess, BKT_DEFAULTS.p_slip)
      pL = bktTransition(posterior, BKT_DEFAULTS.p_learn)
    }
    expect(pL).toBeGreaterThan(0.9)
    expect(pL).toBeLessThanOrEqual(1)
  })
  it('repeated wrong answers drive belief down but the transition floor keeps it above 0', () => {
    let pL = 0.9
    for (let i = 0; i < 20; i++) {
      const posterior = bktPosterior(pL, false, BKT_DEFAULTS.p_guess, BKT_DEFAULTS.p_slip)
      pL = bktTransition(posterior, BKT_DEFAULTS.p_learn)
    }
    expect(pL).toBeLessThan(0.9)
    expect(pL).toBeGreaterThan(0)
  })
})

describe('isMisconceptionKind', () => {
  it('identifies misconception-kind concepts', () => {
    expect(isMisconceptionKind('misconception')).toBe(true)
    expect(isMisconceptionKind('concept')).toBe(false)
    expect(isMisconceptionKind(null)).toBe(false)
    expect(isMisconceptionKind(undefined)).toBe(false)
  })
})

describe('misconception inversion semantics (decision #5)', () => {
  // recordMisconceptionEvidence() calls recordMasteryEvidence() with the
  // correct/incorrect flag inverted -- this locks that the underlying BKT
  // math moves the RIGHT direction once inverted, without needing a DB.
  it('exhibiting a misconception (bad outcome) lowers belief "does NOT hold it"', () => {
    const pL = 0.3
    // exhibitedMisconception = true -> passed to bktPosterior as correct=false
    const posterior = bktPosterior(pL, false, BKT_DEFAULTS.p_guess, BKT_DEFAULTS.p_slip)
    expect(posterior).toBeLessThan(pL)
  })
  it('not exhibiting a misconception (good outcome) raises belief "does NOT hold it"', () => {
    const pL = 0.3
    // exhibitedMisconception = false -> passed to bktPosterior as correct=true
    const posterior = bktPosterior(pL, true, BKT_DEFAULTS.p_guess, BKT_DEFAULTS.p_slip)
    expect(posterior).toBeGreaterThan(pL)
  })
})

describe('evidence lock (decision #4: evidenced posteriors never move from upstream)', () => {
  it('accepts structural prior updates only while there is no direct evidence', () => {
    expect(shouldAcceptPriorUpdate(false)).toBe(true)
  })
  it('rejects structural prior updates once evidenced', () => {
    expect(shouldAcceptPriorUpdate(true)).toBe(false)
  })
})
