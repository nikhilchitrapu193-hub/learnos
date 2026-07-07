#!/usr/bin/env node
// knowledge/scripts/backfill-claims.mjs  <- NEW
// Restores the anti-hallucination guarantee for chapters that were seeded
// WITHOUT concept_source_claims rows (audit 2026-07-07 found grades 8/9/10
// at zero claims). Reads the reviewed extraction JSONs already in the repo
// and inserts one claim per object, using its verbatim_span.
//
// Idempotent: skips treatments that already have a claim.
// Usage:
//   node knowledge/scripts/backfill-claims.mjs knowledge/extracted/class08
//   node knowledge/scripts/backfill-claims.mjs knowledge/extracted/class09
//   node knowledge/scripts/backfill-claims.mjs knowledge/extracted/class10

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'

const [,, rootArg] = process.argv
if (!rootArg || !existsSync(rootArg)) {
  console.error('\nUsage: node knowledge/scripts/backfill-claims.mjs <extracted-dir-or-file>\n')
  process.exit(1)
}

if (existsSync('.env.local')) {
  for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/)
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
}
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!URL_ || !KEY) { console.error('\nMissing Supabase env vars\n'); process.exit(1) }

const headers = { 'Content-Type': 'application/json', apikey: KEY, Authorization: `Bearer ${KEY}` }
async function rest(method, table, body, params = '') {
  const res = await fetch(`${URL_}/rest/v1/${table}${params}`, {
    method,
    headers: { ...headers, ...(method === 'POST' ? { Prefer: 'return=representation' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  if (!res.ok) throw new Error(`${method} ${table}: ${res.status} - ${text.slice(0, 200)}`)
  return text ? JSON.parse(text) : []
}

function collectJsonFiles(root) {
  const st = statSync(root)
  if (st.isFile()) return root.endsWith('.json') ? [root] : []
  let out = []
  for (const entry of readdirSync(root)) {
    const p = join(root, entry)
    out = out.concat(collectJsonFiles(p))
  }
  return out
}

const files = collectJsonFiles(rootArg)
if (!files.length) { console.error('No extraction JSONs found under ' + rootArg); process.exit(1) }

let inserted = 0, skippedExisting = 0, noSpan = 0, noTreatment = 0

for (const file of files) {
  const data = JSON.parse(readFileSync(file, 'utf8'))
  // Only the object-format extractions (extract.mjs v3) carry spans.
  const meta = Array.isArray(data) ? null : data.meta
  const objects = Array.isArray(data) ? data : (data.objects ?? [])
  if (!objects.length) continue
  console.log(`\n${file} (${objects.length} objects)`)

  for (const obj of objects) {
    if (obj.span_found_in_source === false || obj.verdict === 'DROP') continue
    const conceptCode = obj.concept_id
    const span = obj.verbatim_span
    if (!span) { noSpan++; continue }

    // concept row by concept_id code
    const concepts = await rest('GET', 'concepts', null,
      `?concept_id=eq.${encodeURIComponent(conceptCode)}&select=id&limit=1`)
    if (!concepts.length) { noTreatment++; continue }

    // its treatment (one per concept per curriculum+grade in current data)
    const grade = meta?.grade ?? obj.grade ?? null
    const tParams = grade
      ? `?concept_id=eq.${concepts[0].id}&grade=eq.${grade}&select=id&limit=1`
      : `?concept_id=eq.${concepts[0].id}&select=id&limit=1`
    const treatments = await rest('GET', 'concept_treatments', null, tParams)
    if (!treatments.length) { noTreatment++; continue }
    const treatmentId = treatments[0].id

    // idempotency: skip if a claim already exists for this treatment
    const existing = await rest('GET', 'concept_source_claims', null,
      `?treatment_id=eq.${treatmentId}&select=id&limit=1`)
    if (existing.length) { skippedExisting++; continue }

    await rest('POST', 'concept_source_claims', {
      treatment_id: treatmentId,
      claim_text: obj.definition || obj.canonical_name || conceptCode,
      source_document: meta?.source_document || obj.source_document || 'unknown',
      source_section: obj.source_section || null,
      verbatim_span: String(span).slice(0, 400),
      extraction_hash: createHash('sha256').update(String(span)).digest('hex').slice(0, 32),
      extractor_version: meta?.extractor_version || 'backfill-claims@v1',
      confidence: 0.8,
      review_status: 'unreviewed',
      parser_name: 'backfill',
      source_file: file.replace(/\\/g, '/'),
    })
    inserted++
    process.stdout.write('.')
  }
}

console.log(`\n\nDone. inserted=${inserted} skipped_existing=${skippedExisting} no_span=${noSpan} concept_or_treatment_missing=${noTreatment}`)
if (noSpan > 0) {
  console.log('Objects without verbatim_span cannot be backfilled -- those chapters must be re-extracted through the real pipeline.')
}
