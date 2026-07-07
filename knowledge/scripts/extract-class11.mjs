#!/usr/bin/env node
// knowledge/scripts/extract-class11.mjs  NEW
// Re-extracts all 14 Class 11 Maths chapters using the real pipeline.
// The existing math_c11ch0X.json files are list-format with NO verbatim spans,
// NO meta block, NO edges — they cannot be backfilled and must be replaced.
//
// Source markdown is already present: knowledge/source_markdown/class11/mathematics/kemh101-114.md
//
// Usage (from repo root):
//   node knowledge/scripts/extract-class11.mjs
//
// Flags:
//   --from=MATH-C11CH05   start from a specific chapter (skip earlier ones)
//   --dry-run             print what would run, do not extract or seed
//
// Chapter reference (rationalized NCERT Class 11 Maths 2024):
//   kemh101: Sets                              MATH-C11CH01
//   kemh102: Relations and Functions           MATH-C11CH02
//   kemh103: Trigonometric Functions           MATH-C11CH03
//   kemh104: Complex Numbers                   MATH-C11CH04
//   kemh105: Linear Inequalities               MATH-C11CH05
//   kemh106: Permutations and Combinations     MATH-C11CH06
//   kemh107: Binomial Theorem                  MATH-C11CH07
//   kemh108: Sequences and Series              MATH-C11CH08
//   kemh109: Straight Lines                    MATH-C11CH09
//   kemh110: Conic Sections                    MATH-C11CH10
//   kemh111: Introduction to 3D Geometry       MATH-C11CH11
//   kemh112: Limits and Derivatives            MATH-C11CH12
//   kemh113: Statistics                        MATH-C11CH13
//   kemh114: Probability                       MATH-C11CH14

import { existsSync, readFileSync, renameSync, mkdirSync } from 'node:fs'
import { execSync } from 'node:child_process'

const CHAPTERS = [
  { md: 'knowledge/source_markdown/class11/mathematics/kemh101.md', subject: 'mathematics', grade: 11, code: 'MATH-C11CH01', title: 'Sets' },
  { md: 'knowledge/source_markdown/class11/mathematics/kemh102.md', subject: 'mathematics', grade: 11, code: 'MATH-C11CH02', title: 'Relations and Functions' },
  { md: 'knowledge/source_markdown/class11/mathematics/kemh103.md', subject: 'mathematics', grade: 11, code: 'MATH-C11CH03', title: 'Trigonometric Functions' },
  { md: 'knowledge/source_markdown/class11/mathematics/kemh104.md', subject: 'mathematics', grade: 11, code: 'MATH-C11CH04', title: 'Complex Numbers and Quadratic Equations' },
  { md: 'knowledge/source_markdown/class11/mathematics/kemh105.md', subject: 'mathematics', grade: 11, code: 'MATH-C11CH05', title: 'Linear Inequalities' },
  { md: 'knowledge/source_markdown/class11/mathematics/kemh106.md', subject: 'mathematics', grade: 11, code: 'MATH-C11CH06', title: 'Permutations and Combinations' },
  { md: 'knowledge/source_markdown/class11/mathematics/kemh107.md', subject: 'mathematics', grade: 11, code: 'MATH-C11CH07', title: 'Binomial Theorem' },
  { md: 'knowledge/source_markdown/class11/mathematics/kemh108.md', subject: 'mathematics', grade: 11, code: 'MATH-C11CH08', title: 'Sequences and Series' },
  { md: 'knowledge/source_markdown/class11/mathematics/kemh109.md', subject: 'mathematics', grade: 11, code: 'MATH-C11CH09', title: 'Straight Lines' },
  { md: 'knowledge/source_markdown/class11/mathematics/kemh110.md', subject: 'mathematics', grade: 11, code: 'MATH-C11CH10', title: 'Conic Sections' },
  { md: 'knowledge/source_markdown/class11/mathematics/kemh111.md', subject: 'mathematics', grade: 11, code: 'MATH-C11CH11', title: 'Introduction to Three Dimensional Geometry' },
  { md: 'knowledge/source_markdown/class11/mathematics/kemh112.md', subject: 'mathematics', grade: 11, code: 'MATH-C11CH12', title: 'Limits and Derivatives' },
  { md: 'knowledge/source_markdown/class11/mathematics/kemh113.md', subject: 'mathematics', grade: 11, code: 'MATH-C11CH13', title: 'Statistics' },
  { md: 'knowledge/source_markdown/class11/mathematics/kemh114.md', subject: 'mathematics', grade: 11, code: 'MATH-C11CH14', title: 'Probability' },
]

const dryRun = process.argv.includes('--dry-run')
const fromCode = (process.argv.find(a => a.startsWith('--from=')) || '').replace('--from=', '')
let skipping = Boolean(fromCode)

// ── Pre-flight ────────────────────────────────────────────────────────────

console.log(`\nClass 11 Maths re-extraction${dryRun ? ' (DRY RUN)' : ''}`)
console.log(`Source markdown: knowledge/source_markdown/class11/mathematics/`)
console.log('Checking markdown files...\n')

let missingCount = 0
for (const ch of CHAPTERS) {
  if (!existsSync(ch.md)) {
    console.log(`  MISSING  ${ch.md}`)
    missingCount++
  } else {
    const size = readFileSync(ch.md, 'utf8').length
    console.log(`  OK  ${ch.md}  (${size.toLocaleString()} chars)`)
  }
}

if (missingCount > 0) {
  console.error(`\n${missingCount} markdown file(s) missing. Check knowledge/source_markdown/class11/mathematics/\n`)
  process.exit(1)
}

// ── Archive old list-format files ─────────────────────────────────────────

const archiveDir = 'knowledge/extracted/class11/mathematics/archive_listformat'
if (!dryRun) {
  mkdirSync(archiveDir, { recursive: true })
  const oldPattern = /^math_c11ch\d+\.json$/i
  try {
    const { readdirSync } = await import('node:fs')
    for (const f of readdirSync('knowledge/extracted/class11/mathematics')) {
      if (oldPattern.test(f)) {
        const src = `knowledge/extracted/class11/mathematics/${f}`
        const dst = `${archiveDir}/${f}`
        renameSync(src, dst)
        console.log(`  ARCHIVED ${f}`)
      }
    }
  } catch {}
}

// ── Extract and seed ──────────────────────────────────────────────────────

mkdirSync('knowledge/extracted/class11/mathematics', { recursive: true })

for (const ch of CHAPTERS) {
  if (skipping) {
    if (ch.code === fromCode) skipping = false
    else { console.log(`SKIP  ${ch.code} (before --from)`); continue }
  }

  const outFile = `knowledge/extracted/class11/mathematics/${ch.code}.json`

  if (!dryRun && existsSync(outFile)) {
    console.log(`\nSKIPPING ${ch.code} — ${outFile} already exists (delete to re-extract)`)
    continue
  }

  console.log(`\n${'='.repeat(60)}`)
  console.log(`${dryRun ? '[DRY RUN] WOULD EXTRACT' : 'EXTRACTING'} ${ch.code}: ${ch.title}`)
  console.log(`${'='.repeat(60)}`)

  if (dryRun) continue

  try {
    execSync(
      `node knowledge/scripts/extract.mjs ${ch.md} ${ch.subject} ${ch.grade} ${ch.code}`,
      { stdio: 'inherit' }
    )
  } catch {
    console.error(`\nExtraction failed for ${ch.code}. Fix the issue then re-run with --from=${ch.code}`)
    process.exit(1)
  }

  // extract.mjs writes to knowledge/extracted/<CODE>.json — move into class11 subdir
  const rootOut = `knowledge/extracted/${ch.code}.json`
  if (existsSync(rootOut) && !existsSync(outFile)) {
    renameSync(rootOut, outFile)
    console.log(`  Moved to ${outFile}`)
  }

  if (!existsSync(outFile)) {
    console.error(`  Could not find output JSON at ${outFile}`)
    process.exit(1)
  }

  // Review
  const data = JSON.parse(readFileSync(outFile, 'utf8'))
  const objects = data.objects || []
  const spanFail = objects.filter(o => o.span_found_in_source === false).length
  console.log(`\n  ${objects.length} objects, ${objects.length - spanFail} verified spans, ${spanFail} failed`)

  if (spanFail > 0) {
    console.log(`  WARNING: ${spanFail} unverified spans — review ${outFile} before proceeding.`)
    console.log(`  Halting for review. Re-run with --from=${ch.code} to resume from here.`)
    process.exit(0)
  }

  console.log(`\n  Seeding ${ch.code}...`)
  try {
    execSync(`node knowledge/scripts/seed-generic.mjs ${outFile}`, { stdio: 'inherit' })
  } catch {
    console.error(`  Seeding failed for ${ch.code}. Re-run with --from=${ch.code}`)
    process.exit(1)
  }

  console.log(`  Done ${ch.code}`)
}

if (!dryRun) {
  console.log(`
${'='.repeat(60)}
Class 11 extraction complete.
${'='.repeat(60)}

Verify in Supabase:
  SELECT t.grade, count(t.id) treatments, count(c.id) claims
  FROM concept_treatments t
  LEFT JOIN concept_source_claims c ON c.treatment_id = t.id
  WHERE t.grade = 11 GROUP BY t.grade;

Grade 11 claims should now be ~= treatments (~70-100).
The old list-format files are in: ${archiveDir}

Next: extract Class 12 — convert PDFs first with PyMuPDF4LLM,
then run: node knowledge/scripts/extract-class12.mjs
`)
}
