// lib/learn-widgets.ts  <- NEW
// Default interactive figure for a concept that has no settings record of its
// own (concept_teaching_entries.interactive_spec). Class 10 lessons carry
// their own record; every other class gets its figure from the rules below,
// chosen by chapter and concept name. A concept with no fitting figure gets
// none: better no widget than one that teaches something else.
//
// Pure data and one lookup, so the unit tests can check every rule.
import type { InteractiveSpec } from './interactive-spec'

type Rule = {
  chapter: string
  // tested against the concept name; a rule without it covers the whole chapter
  match?: RegExp
  // null = deliberately no figure (stops later rules for the chapter)
  spec: InteractiveSpec | null
}

export const WIDGET_RULES: Rule[] = [
  // ----- Class 10: only where a lesson has no settings record of its own -----
  { chapter: 'MATH-C10CH01', match: /irrational/i, spec: { widget: 'root_explorer', initial: { n: 2 }, task: 'Find every n up to 50 whose square root is a whole number. What do those numbers have in common?' } },

  // ----- Class 6: Ganita Prakash -----
  { chapter: 'MATH-C6CH1', match: /^square numbers$|sum of odd numbers/i, spec: { widget: 'rect_grid', variant: 'square', initial: { l: 4 }, task: 'Grow the side one step at a time. How many tiles does each new layer add?' } },
  { chapter: 'MATH-C6CH2', match: /right angle/i, spec: { widget: 'angle_lines', initial: { angle: 90 } } },
  { chapter: 'MATH-C6CH2', match: /straight angle/i, spec: { widget: 'angle_lines', initial: { angle: 180 } } },
  { chapter: 'MATH-C6CH2', match: /obtuse/i, spec: { widget: 'angle_lines', initial: { angle: 120 } } },
  { chapter: 'MATH-C6CH2', match: /acute/i, spec: { widget: 'angle_lines', initial: { angle: 45 } } },
  { chapter: 'MATH-C6CH2', match: /angle|protractor/i, spec: { widget: 'angle_lines', initial: { angle: 60 }, task: 'Turn the arm until the angle changes from acute to obtuse. At what measure does it switch?' } },
  { chapter: 'MATH-C6CH3', match: /number line/i, spec: { widget: 'number_line', variant: 'compare', initial: { a: 3, b: 7 } } },
  { chapter: 'MATH-C6CH5', match: /divisibility/i, spec: null },
  { chapter: 'MATH-C6CH5', spec: { widget: 'prime_factors', initial: { m: 24, n: 36 }, task: 'Change the two numbers until they have no common factor other than 1.' } },
  { chapter: 'MATH-C6CH6', match: /area of square/i, spec: { widget: 'rect_grid', variant: 'square', initial: { l: 5 } } },
  { chapter: 'MATH-C6CH6', spec: { widget: 'rect_grid', initial: { l: 6, w: 4 }, task: 'Find two different rectangles that both have a perimeter of 20 units. Which has the larger area?' } },
  { chapter: 'MATH-C6CH7', match: /ancient india/i, spec: null },
  { chapter: 'MATH-C6CH7', match: /mixed|improper/i, spec: { widget: 'fraction_bars', initial: { n1: 7, d1: 4, n2: 3, d2: 2 } } },
  { chapter: 'MATH-C6CH7', match: /equivalent|lowest terms/i, spec: { widget: 'fraction_bars', initial: { n1: 2, d1: 4, n2: 3, d2: 6 }, task: 'Find another fraction that covers exactly the same length as 2/4.' } },
  { chapter: 'MATH-C6CH7', match: /denominator|fractional unit/i, spec: { widget: 'fraction_bars', initial: { n1: 1, d1: 4, n2: 1, d2: 6 } } },
  { chapter: 'MATH-C6CH7', spec: { widget: 'fraction_bars', initial: { n1: 3, d1: 4, n2: 5, d2: 6 } } },
  { chapter: 'MATH-C6CH10', match: /comparing/i, spec: { widget: 'number_line', variant: 'compare', initial: { a: -8, b: -3 } } },
  { chapter: 'MATH-C6CH10', match: /additive inverse/i, spec: { widget: 'number_line', initial: { a: 4, b: -4 } } },
  { chapter: 'MATH-C6CH10', spec: { widget: 'number_line', initial: { a: 3, b: -5 }, task: 'Start at 3 and add a negative number. Can you land exactly on 0?' } },

  // ----- Class 7: Ganita Prakash -----
  { chapter: 'MATH-C7CH3', match: /number line|comparing/i, spec: { widget: 'number_line', variant: 'decimals', initial: { a: 0.7, b: 0.5 } } },
  { chapter: 'MATH-C7CH5', spec: { widget: 'angle_lines', variant: 'transversal', initial: { angle: 65 }, task: 'Change the slant. Which angles always stay equal to each other?' } },
  { chapter: 'MATH-C7CH7', spec: { widget: 'angle_lines', variant: 'triangle', initial: { a: 60, b: 50 }, task: 'Try to make a triangle with two obtuse angles. What stops you?' } },
  { chapter: 'MATH-C7CH8', spec: { widget: 'fraction_bars', variant: 'multiply', initial: { n1: 1, d1: 2, n2: 3, d2: 4 } } },
  { chapter: 'MATH-C7CH10', match: /addition|subtraction/i, spec: { widget: 'number_line', initial: { a: -4, b: 7 } } },
  { chapter: 'MATH-C7CH11', match: /prime|sieve/i, spec: { widget: 'prime_factors', initial: { m: 30, n: 42 } } },

  // ----- Class 8: Ganita Prakash -----
  { chapter: 'MATH-C8CH01', match: /square of a number|perfect square/i, spec: { widget: 'rect_grid', variant: 'square', initial: { l: 6 } } },
  { chapter: 'MATH-C8CH06', match: /distributive|expanding|identity/i, spec: { widget: 'rect_grid', variant: 'identity', initial: { l: 5, w: 2 } } },

  // ----- Class 9: Ganita Manjari, Part I -----
  { chapter: 'MATH-C9CH01', spec: { widget: 'plot_point', initial: { x: 4, y: 3 }, task: 'Move the point into each of the four quadrants and watch the signs of its coordinates.' } },
  { chapter: 'MATH-C9CH02', match: /polynomial/i, spec: { widget: 'function_plot', variant: 'linear', initial: { m: 2, c: 1, x: 1 }, task: 'Change m and c until the line crosses the x-axis at x = 2.' } },
  { chapter: 'MATH-C9CH03', match: /number line/i, spec: { widget: 'number_line', variant: 'decimals', initial: { a: 0.3, b: 0.4 } } },
  { chapter: 'MATH-C9CH04', match: /identities/i, spec: { widget: 'rect_grid', variant: 'identity', initial: { l: 4, w: 3 } } },
  { chapter: 'MATH-C9CH07', match: /^probability$|experiment|theoretical/i, spec: { widget: 'probability', variant: 'die', initial: { threshold: 4 } } },
  { chapter: 'MATH-C9CH08', match: /arithmetic progression|nth term|sum of n terms/i, spec: { widget: 'ap_sequence', initial: { a: 2, d: 3, n: 10 } } },

  // ----- Class 11 -----
  { chapter: 'MATH-C11CH01', match: /interval|finite and infinite|equal sets/i, spec: null },
  { chapter: 'MATH-C11CH01', match: /intersection/i, spec: { widget: 'venn_sets', variant: 'intersection', initial: { p: 2, q: 3 } } },
  { chapter: 'MATH-C11CH01', match: /difference/i, spec: { widget: 'venn_sets', variant: 'a_minus_b', initial: { p: 2, q: 3 } } },
  { chapter: 'MATH-C11CH01', match: /complement/i, spec: { widget: 'venn_sets', variant: 'complement', initial: { p: 2, q: 3 } } },
  { chapter: 'MATH-C11CH01', match: /empty set/i, spec: { widget: 'venn_sets', variant: 'intersection', initial: { p: 5, q: 6 } } },
  { chapter: 'MATH-C11CH01', match: /subset/i, spec: { widget: 'venn_sets', variant: 'union', initial: { p: 2, q: 4 } } },
  { chapter: 'MATH-C11CH01', spec: { widget: 'venn_sets', variant: 'union', initial: { p: 2, q: 3 } } },
  { chapter: 'MATH-C11CH02', match: /modulus/i, spec: { widget: 'function_plot', variant: 'modulus' } },
  { chapter: 'MATH-C11CH02', match: /signum/i, spec: { widget: 'function_plot', variant: 'signum', initial: { x: 0 } } },
  { chapter: 'MATH-C11CH02', match: /greatest integer/i, spec: { widget: 'function_plot', variant: 'floor', initial: { x: 1.5 } } },
  { chapter: 'MATH-C11CH02', match: /identity function/i, spec: { widget: 'function_plot', variant: 'linear', initial: { m: 1, c: 0, x: 2 } } },
  { chapter: 'MATH-C11CH02', match: /^function$|real valued/i, spec: { widget: 'function_plot', variant: 'square', initial: { x: 2 } } },
  { chapter: 'MATH-C11CH03', match: /radian|angle \(positive/i, spec: { widget: 'angle_lines', initial: { angle: 60 }, task: 'Find the angle whose radian measure is exactly half of pi.' } },
  { chapter: 'MATH-C11CH03', match: /arc length/i, spec: { widget: 'sector', initial: { r: 14, angle: 90 } } },
  { chapter: 'MATH-C11CH03', match: /^trigonometric functions$|sign of|domain and range/i, spec: { widget: 'function_plot', variant: 'sine', initial: { x: 1 } } },
  { chapter: 'MATH-C11CH06', match: /^permutation$|factorial|n distinct objects|^combination$|relationship between/i, spec: { widget: 'counting', initial: { n: 5, r: 2 } } },
  { chapter: 'MATH-C11CH07', match: /pascal|coefficients|number of terms|positive integral/i, spec: { widget: 'counting', initial: { n: 4, r: 2 } } },
  { chapter: 'MATH-C11CH09', match: /slope \(gradient\)|point-slope|various forms/i, spec: { widget: 'function_plot', variant: 'linear', initial: { m: 2, c: 1, x: 1 } } },
  { chapter: 'MATH-C11CH12', match: /left hand|non-existence/i, spec: { widget: 'function_plot', variant: 'signum', initial: { mode: 1, x: 0 } } },
  { chapter: 'MATH-C11CH12', match: /derivative|^limit of a function$/i, spec: { widget: 'function_plot', variant: 'square', initial: { mode: 1, x: 1 } } },
  { chapter: 'MATH-C11CH14', match: /mutually exclusive|exhaustive/i, spec: { widget: 'venn_sets', variant: 'intersection', initial: { p: 5, q: 6 } } },
  { chapter: 'MATH-C11CH14', match: /sample space|^event$|impossible and sure/i, spec: { widget: 'probability', variant: 'die', initial: { threshold: 4 } } },

  // ----- Class 12 -----
  { chapter: 'MATH-C12CH02', match: /^inverse trigonometric function$|domain and range/i, spec: { widget: 'function_plot', variant: 'arcsin', initial: { x: 0.5 } } },
  { chapter: 'MATH-C12CH03', match: /^matrix$|transpose|invertible/i, spec: { widget: 'vectors_2d', variant: 'matrix', initial: { ax: 3, ay: 1, bx: 1, by: 2 } } },
  { chapter: 'MATH-C12CH04', match: /determinant|singular/i, spec: { widget: 'vectors_2d', variant: 'matrix', initial: { ax: 3, ay: 1, bx: 1, by: 2 }, task: 'Change the columns until the determinant is 0. What happens to the parallelogram?' } },
  { chapter: 'MATH-C12CH05', match: /continuity|^differentiability$/i, spec: { widget: 'function_plot', variant: 'modulus', initial: { mode: 1, x: 0 } } },
  { chapter: 'MATH-C12CH06', spec: { widget: 'function_plot', variant: 'cubic', initial: { mode: 1, x: 1 }, task: 'Find the two values of x where the slope of the tangent is 0.' } },
  { chapter: 'MATH-C12CH07', match: /definite integral|inverse process/i, spec: { widget: 'function_plot', variant: 'square', initial: { mode: 2, x: 2 } } },
  { chapter: 'MATH-C12CH08', spec: { widget: 'function_plot', variant: 'square', initial: { mode: 2, x: 2 } } },
  { chapter: 'MATH-C12CH10', match: /basic concepts|addition|product/i, spec: { widget: 'vectors_2d', initial: { ax: 3, ay: 1, bx: 1, by: 3 } } },
  { chapter: 'MATH-C12CH13', match: /conditional|independent/i, spec: { widget: 'venn_sets', variant: 'conditional', initial: { p: 2, q: 3 } } },
]

// The default figure for a concept, or null when none fits.
export function fallbackSpec(chapterRef: string, name: string): InteractiveSpec | null {
  for (const rule of WIDGET_RULES) {
    if (rule.chapter !== chapterRef) continue
    if (!rule.match || rule.match.test(name)) return rule.spec
  }
  return null
}
