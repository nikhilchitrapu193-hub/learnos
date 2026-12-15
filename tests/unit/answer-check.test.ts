// tests/unit/answer-check.test.ts  <- NEW
// The rules that check an answer a student typed (lib/answer-check.ts). A reply
// has to fit the mistake that was made, so each kind of mistake is tried here.
import { describe, expect, it } from 'vitest'
import { answerCheckError, checkChoice, checkNumbers, checkPrimes, isPrime, readFactors, readNumber } from '../../lib/answer-check'

const TIMES = String.fromCharCode(0xd7)
const SQUARED = String.fromCharCode(0xb2)
const CUBED = String.fromCharCode(0xb3)
const MINUS = String.fromCharCode(0x2212)

describe('typed answers: a product of primes', () => {
  it('knows which numbers are prime', () => {
    expect([2, 3, 5, 7, 11, 13, 97, 3607, 3803].every(isPrime)).toBe(true)
    expect([0, 1, 4, 9, 91, 437, 7429, 1.5, -7].some(isPrime)).toBe(false)
  })
  it('reads a product the ways a student writes it', () => {
    expect(readFactors('2 x 2 x 5 x 7')).toEqual([2, 2, 5, 7])
    expect(readFactors('2X2X5X7')).toEqual([2, 2, 5, 7])
    expect(readFactors('2^2 * 5 * 7')).toEqual([2, 2, 5, 7])
    expect(readFactors('2, 2, 5, 7')).toEqual([2, 2, 5, 7])
    expect(readFactors(`140 = 2${SQUARED} ${TIMES} 5 ${TIMES} 7`)).toEqual([2, 2, 5, 7])
    expect(readFactors(`2${CUBED}${TIMES}3${SQUARED}${TIMES}5`)).toEqual([2, 2, 2, 3, 3, 5])
    expect(readFactors('7')).toEqual([7])
  })
  it('does not guess at what it cannot read', () => {
    expect(readFactors('')).toBeNull()
    expect(readFactors('   ')).toBeNull()
    expect(readFactors('two times five')).toBeNull()
    expect(readFactors('2 x -5')).toBeNull()
    expect(readFactors('2.5 x 4')).toBeNull()
    expect(readFactors('2 ^ 2 x 5')).toBeNull()
    expect(readFactors('2^0 x 5')).toBeNull()
  })
  it('accepts a right answer in any order', () => {
    for (const answer of ['2 x 2 x 5 x 7', '7 x 5 x 2 x 2', '2^2 x 5 x 7', `140 = 2${SQUARED} ${TIMES} 5 ${TIMES} 7`]) {
      expect(checkPrimes(140, answer).ok, answer).toBe(true)
    }
    expect(checkPrimes(7429, '23 x 19 x 17').ok).toBe(true)
  })
  it('says what is wrong with a wrong answer', () => {
    expect(checkPrimes(140, '')).toEqual({ ok: false, say: 'Type your answer first.', unread: true })
    expect(checkPrimes(140, 'abc')).toEqual({ ok: false, say: 'Write whole numbers with x between them, for example 2 x 3 x 5.', unread: true })
    expect(checkPrimes(140, '1 x 2 x 2 x 5 x 7').say).toBe('Leave 1 out: it is not a prime.')
    expect(checkPrimes(140, '2 x 2 x 5 x 8').say).toBe('These multiply to 160, not 140. Check the multiplication.')
    expect(checkPrimes(140, '2 x 70').say).toBe(`70 is not prime: it still splits into 2 ${TIMES} 35. Keep going.`)
    expect(checkPrimes(140, '4 x 35').say).toBe(`4 is not prime: it still splits into 2 ${TIMES} 2. Keep going.`)
    expect(checkPrimes(140, '140').say).toBe(`140 is not prime: it still splits into 2 ${TIMES} 70. Keep going.`)
    expect(checkPrimes(140, '99999999 x 99999999 x 99999999').say).toContain('far more than 140')
    for (const wrong of ['2 x 70', '2 x 2 x 5 x 8', '3 x 47', '']) expect(checkPrimes(140, wrong).ok).toBe(false)
  })
})

describe('typed answers: numbers', () => {
  const fields = [{ label: 'HCF', value: 13 }, { label: 'LCM', value: 182 }]
  const traps = [{ field: 1, value: 2366, say: 'That is the product.' }, { field: 0, value: 1, say: 'They do share a prime.' }]

  it('reads numbers the way students write them', () => {
    expect(readNumber('36')).toBe(36)
    expect(readNumber(' 23,460 ')).toBe(23460)
    expect(readNumber('1.5')).toBe(1.5)
    expect(readNumber('3/4')).toBe(0.75)
    expect(readNumber('36 minutes')).toBe(36)
    expect(readNumber('7.5 cm')).toBe(7.5)
    expect(readNumber('-7')).toBe(-7)
    expect(readNumber(`${MINUS}7`)).toBe(-7)
    expect(readNumber('minus seven')).toBeNull()
    expect(readNumber('1/0')).toBeNull()
    expect(readNumber('= 36')).toBeNull()
    expect(readNumber('')).toBeNull()
  })
  it('accepts the right numbers', () => {
    expect(checkNumbers(fields, ['13', '182'], traps)).toEqual({ ok: true, say: 'Right.' })
    expect(checkNumbers(fields, [' 13 ', '182.0'], traps).ok).toBe(true)
    expect(checkNumbers([{ label: 'Length', value: 1.41, tolerance: 0.01 }], ['1.414']).ok).toBe(true)
    expect(checkNumbers([{ label: 'Length', value: 1.41, tolerance: 0.01 }], ['1.43']).ok).toBe(false)
  })
  it('asks for what is missing before it judges', () => {
    expect(checkNumbers(fields, ['', '182']).say).toBe('Fill in every box first.')
    expect(checkNumbers(fields, ['13']).say).toBe('Fill in every box first.')
    expect(checkNumbers([{ label: 'Minutes', value: 36 }], ['']).say).toBe('Type your answer first.')
    expect(checkNumbers(fields, ['thirteen', '182']).say).toBe('HCF: write a number.')
  })
  it('does not count an empty or unreadable answer as an attempt', () => {
    for (const r of [checkNumbers(fields, ['', '182']), checkNumbers(fields, ['thirteen', '182']), checkPrimes(140, ''), checkPrimes(140, 'abc')]) expect(r.unread).toBe(true)
    for (const r of [checkNumbers(fields, ['13', '100']), checkNumbers(fields, ['13', '182']), checkPrimes(140, '2 x 70'), checkPrimes(140, '2 x 2 x 5 x 7')]) expect(r.unread).toBeUndefined()
  })
  it('replies to the mistake that was made', () => {
    expect(checkNumbers(fields, ['182', '13'], traps).say).toBe('Those are the right two numbers, in the wrong boxes.')
    expect(checkNumbers(fields, ['13', '2366'], traps).say).toBe('That is the product.')
    expect(checkNumbers(fields, ['1', '182'], traps).say).toBe('They do share a prime.')
    expect(checkNumbers(fields, ['13', '100'], traps).say).toBe('LCM is not right yet. HCF is right.')
    expect(checkNumbers(fields, ['2', '100'], traps).say).toBe('HCF and LCM are not right yet.')
    expect(checkNumbers([{ label: 'Minutes', value: 36 }], ['35']).say).toBe('Not yet. Check your working, or take a hint.')
    // a trap is only for the box it names, and never fires on a right answer
    expect(checkNumbers(fields, ['2366', '182'], traps).say).toBe('HCF is not right yet. LCM is right.')
    for (const t of traps) expect(checkNumbers(fields, ['13', '182'], [t]).ok).toBe(true)
  })
})

describe('typed answers: a choice', () => {
  const check = { options: ['Yes', 'No'], answer: 1, why: ['Try 6, 36, 216.', 'Right. There is no 5 among the primes.'] }
  it('gives each option its own reply', () => {
    expect(checkChoice(check, 1)).toEqual({ ok: true, say: 'Right. There is no 5 among the primes.' })
    expect(checkChoice(check, 0)).toEqual({ ok: false, say: 'Try 6, 36, 216.' })
  })
  it('has a plain reply when none was written', () => {
    expect(checkChoice({ options: ['Yes', 'No'], answer: 0 }, 0)).toEqual({ ok: true, say: 'Right.' })
    expect(checkChoice({ options: ['Yes', 'No'], answer: 0 }, 1).ok).toBe(false)
  })
})

describe('a check written in a lesson file', () => {
  const err = (raw: unknown) => answerCheckError(raw, 'q')
  it('is accepted when it is complete', () => {
    expect(err({ kind: 'primes', n: 140 })).toBeNull()
    expect(err({ kind: 'numbers', fields: [{ label: 'HCF', value: 13 }, { label: 'LCM', value: 182 }], traps: [{ field: 1, value: 2366, say: 'The product.' }] })).toBeNull()
    expect(err({ kind: 'choice', ask: 'Which step?', options: ['a', 'b'], answer: 0, why: ['Right.', 'No.'] })).toBeNull()
  })
  it('is refused when something is missing or cannot work', () => {
    expect(err(null)).not.toBeNull()
    expect(err({ kind: 'essay' })).toContain('unknown kind')
    expect(err({ kind: 'primes', n: 7 })).toContain('composite')
    expect(err({ kind: 'primes', n: 140, ask: '' })).toContain('ask')
    expect(err({ kind: 'numbers', fields: [] })).toContain('1 to 4 boxes')
    expect(err({ kind: 'numbers', fields: [{ label: 'HCF' }] })).toContain('label and a value')
    expect(err({ kind: 'numbers', fields: [{ label: 'HCF', value: 13 }], traps: [{ field: 0, value: 13, say: 'x' }] })).toContain('right answer')
    expect(err({ kind: 'numbers', fields: [{ label: 'HCF', value: 13 }], traps: [{ field: 3, value: 1, say: 'x' }] })).toContain('does not exist')
    expect(err({ kind: 'choice', options: ['a'], answer: 0 })).toContain('2 to 5 options')
    expect(err({ kind: 'choice', options: ['a', 'a'], answer: 0 })).toContain('the same')
    expect(err({ kind: 'choice', options: ['a', 'b'], answer: 2 })).toContain('not one of the options')
    expect(err({ kind: 'choice', options: ['a', 'b'], answer: 0, why: ['x'] })).toContain('own reply')
  })
})
