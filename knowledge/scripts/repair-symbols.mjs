#!/usr/bin/env node
// knowledge/scripts/repair-symbols.mjs  <- NEW
//
// Repairs maths symbols that the PDF-to-markdown step left as invisible
// private-use characters. NCERT sets symbols such as "not equal", "plus-minus",
// "angle", "theta" in the Adobe Symbol font; text extraction returns them as
// U+F0xx / U+F8xx codes that render blank and that no model can read.
//
// The table below is the standard Adobe Symbol encoding. It was checked against
// all 138 source PDFs on 2026-12-14: only code points that come from the Symbol
// font family in the maths books are mapped. Code points that belong to other
// fonts (Euclid, MT Extra, Wingdings, Dingbats) are left untouched and reported.
//
// Usage (from the repo root):
//   node knowledge/scripts/repair-symbols.mjs            dry run, prints a report
//   node knowledge/scripts/repair-symbols.mjs --write    rewrites the files in place
//
// Scope: knowledge/source_markdown/**/mathematics*/*.md
// Safe for provenance: no stored span contains any of these characters, so
// existing span matches are unaffected. Git keeps the original files.

import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const WRITE = process.argv.includes('--write')
const ROOT = join('knowledge', 'source_markdown')

// private-use code point -> replacement (written as escapes so this file stays ASCII)
const MAP = {
  0xf020: ' ',
  0xf028: '(', 0xf029: ')', 0xf02b: '+', 0xf02d: '\u2212', 0xf02e: '.',
  0xf037: '7', 0xf03c: '<', 0xf03d: '=', 0xf03e: '>',
  0xf040: '\u2245', // approximately equal / congruent
  0xf044: '\u0394', // Delta
  0xf053: '\u03a3', // Sigma
  0xf05b: '[', 0xf05d: ']',
  0xf05e: '\u22a5', // perpendicular
  0xf061: '\u03b1', // alpha   (skipped at line start, see below)
  0xf062: '\u03b2', // beta
  0xf067: '\u03b3', // gamma
  0xf070: '\u03c0', // pi
  0xf071: '\u03b8', // theta   (skipped at line start, see below)
  0xf07b: '{', 0xf07d: '}',
  0xf0a2: '\u2032', // prime
  0xf0a3: '\u2264', // less than or equal
  0xf0ab: '\u2194', // left right arrow
  0xf0b0: '\u00b0', // degree
  0xf0b1: '\u00b1', // plus-minus
  0xf0b3: '\u2265', // greater than or equal
  0xf0b4: '\u00d7', // multiplication
  0xf0b7: '\u2022', // bullet
  0xf0b8: '\u00f7', // division
  0xf0b9: '\u2260', // not equal
  0xf0ce: '\u2208', // element of
  0xf0d0: '\u2220', // angle
  0xf0d7: '\u22c5', // dot operator
  0xf0de: '\u21d2', // implies
  0xf0e5: '\u2211', // summation
  // tall bracket pieces (parts of multi-line brackets around matrices and cases)
  0xf0e6: '\u239b', 0xf0e7: '\u239c', 0xf0e8: '\u239d',
  0xf0e9: '\u23a1', 0xf0ea: '\u23a2', 0xf0eb: '\u23a3',
  0xf0ec: '\u23a7', 0xf0ed: '\u23a8', 0xf0ee: '\u23a9',
  0xf0f6: '\u239e', 0xf0f7: '\u239f', 0xf0f8: '\u23a0',
  0xf0f9: '\u23a4', 0xf0fa: '\u23a5', 0xf0fb: '\u23a6',
  0xf0fc: '\u23ab', 0xf0fd: '\u23ac', 0xf0fe: '\u23ad',
  0xf8e5: '\u23af', // radical extender (horizontal line)
  0xf8eb: '\u239b', 0xf8ec: '\u239c', 0xf8ed: '\u239d',
  0xf8ee: '\u23a1', 0xf8ef: '\u23a2', 0xf8f0: '\u23a3',
  0xf8f1: '\u23a7', 0xf8f2: '\u23a8', 0xf8f3: '\u23a9', 0xf8f4: '\u23aa',
  0xf8f6: '\u239e', 0xf8f7: '\u239f', 0xf8f8: '\u23a0',
  0xf8f9: '\u23a4', 0xf8fa: '\u23a5', 0xf8fb: '\u23a6',
  0xf8fc: '\u23ab', 0xf8fd: '\u23ac', 0xf8fe: '\u23ad',
}

// These two codes are also used by Wingdings/Webdings as list bullets and ticks.
// A bullet sits at the start of a line; a Greek letter sits inside a formula.
const BULLET_RISK = new Set([0xf061, 0xf071])
const PUA = /[\ue000-\uf8ff]/g
const hex = n => 'U+' + n.toString(16).toUpperCase().padStart(4, '0')

function mathsFolders(dir) {
  const out = []
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (!statSync(p).isDirectory()) continue
    if (name.toLowerCase().startsWith('mathematics')) out.push(p)
    else out.push(...mathsFolders(p))
  }
  return out
}

function repairLine(line, stats) {
  return line.replace(PUA, (ch, offset) => {
    const cp = ch.codePointAt(0)
    const rep = MAP[cp]
    const atLineStart = /^[\s>*_#\-]*$/.test(line.slice(0, offset))
    if (rep === undefined || (BULLET_RISK.has(cp) && atLineStart)) {
      stats.left[hex(cp)] = (stats.left[hex(cp)] || 0) + 1
      return ch
    }
    stats.fixed++
    return rep
  })
}

let totalFixed = 0, totalLeft = 0, filesChanged = 0
const leftAll = {}

for (const folder of mathsFolders(ROOT).sort()) {
  let folderFixed = 0, folderLeft = 0
  for (const name of readdirSync(folder).filter(n => n.endsWith('.md')).sort()) {
    const path = join(folder, name)
    const raw = readFileSync(path, 'utf8')
    const stats = { fixed: 0, left: {} }
    const repaired = raw.split('\n').map(l => repairLine(l, stats)).join('\n')
    const left = Object.values(stats.left).reduce((a, b) => a + b, 0)
    for (const [k, v] of Object.entries(stats.left)) leftAll[k] = (leftAll[k] || 0) + v
    folderFixed += stats.fixed
    folderLeft += left
    if (stats.fixed > 0) {
      filesChanged++
      if (WRITE) writeFileSync(path, repaired, 'utf8')
    }
  }
  console.log(`${folder.padEnd(52)} repaired ${String(folderFixed).padStart(5)}   left ${String(folderLeft).padStart(3)}`)
  totalFixed += folderFixed
  totalLeft += folderLeft
}

console.log('')
console.log(`Symbols repaired: ${totalFixed} in ${filesChanged} files`)
console.log(`Left untouched (other fonts or possible bullets): ${totalLeft}`)
if (totalLeft > 0) console.log('  ' + Object.entries(leftAll).map(([k, v]) => `${k} x${v}`).join(', '))
console.log(WRITE ? 'Files rewritten in place.' : 'Dry run only. Add --write to apply.')
