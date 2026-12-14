// tests/unit/learn-widgets.test.ts  <- NEW
import { describe, it, expect } from 'vitest'
import { fallbackSpec, WIDGET_RULES } from '../../lib/learn-widgets'
import { FUNCTION_KINDS, validateInteractiveSpec } from '../../lib/interactive-spec'
import { chapterTitle, gradeOf } from '../../lib/learn-catalog'

describe('default figures', () => {
  it('every rule holds a valid settings record for a real chapter', () => {
    for (const rule of WIDGET_RULES) {
      expect(gradeOf(rule.chapter)).toBeGreaterThanOrEqual(6)
      expect(chapterTitle(rule.chapter).startsWith('Chapter ')).toBe(false)
      if (rule.spec === null) continue
      const check = validateInteractiveSpec(rule.spec)
      expect(check.ok).toBe(true)
      if (rule.spec.widget === 'function_plot') {
        expect((FUNCTION_KINDS as readonly string[]).includes(rule.spec.variant ?? '')).toBe(true)
      }
    }
  })
  it('picks the figure by chapter and concept name', () => {
    expect(fallbackSpec('MATH-C6CH10', 'Adding Integers')?.widget).toBe('number_line')
    expect(fallbackSpec('MATH-C6CH10', 'Comparing Integers')?.variant).toBe('compare')
    expect(fallbackSpec('MATH-C6CH2', 'Right Angle')?.initial?.angle).toBe(90)
    expect(fallbackSpec('MATH-C6CH7', 'Equivalent Fractions')?.widget).toBe('fraction_bars')
    expect(fallbackSpec('MATH-C7CH5', 'Corresponding Angles')?.variant).toBe('transversal')
    expect(fallbackSpec('MATH-C9CH01', 'Quadrants')?.widget).toBe('plot_point')
    expect(fallbackSpec('MATH-C11CH01', 'Intersection of Sets')?.variant).toBe('intersection')
    expect(fallbackSpec('MATH-C11CH02', 'Signum Function')?.variant).toBe('signum')
    expect(fallbackSpec('MATH-C11CH06', 'Combination')?.widget).toBe('counting')
    expect(fallbackSpec('MATH-C12CH04', 'Determinant of a Matrix')?.variant).toBe('matrix')
    expect(fallbackSpec('MATH-C12CH08', 'Area Under Simple Curves')?.initial?.mode).toBe(2)
    expect(fallbackSpec('MATH-C10CH01', 'Irrational Numbers')?.widget).toBe('root_explorer')
  })
  it('gives no figure where none fits', () => {
    expect(fallbackSpec('MATH-C6CH7', 'Fractions in Ancient India')).toBeNull()
    expect(fallbackSpec('MATH-C6CH5', 'Divisibility Rules')).toBeNull()
    expect(fallbackSpec('MATH-C11CH01', 'Interval')).toBeNull()
    expect(fallbackSpec('MATH-C11CH03', 'Trigonometric Functions of Sum and Difference')).toBeNull()
    expect(fallbackSpec('MATH-C11CH06', 'Permutations with Repetition Allowed')).toBeNull()
    expect(fallbackSpec('MATH-C12CH09', 'Variable Separable Method')).toBeNull()
    expect(fallbackSpec('MATH-C10CH04', 'Quadratic Formula')).toBeNull()
    expect(fallbackSpec('MATH-C10CH01', 'Fundamental Theorem of Arithmetic')).toBeNull()
  })
})
