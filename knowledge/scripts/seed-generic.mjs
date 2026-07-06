#!/usr/bin/env node
// knowledge/scripts/seed-generic.mjs  ← NEW — the ONE seeder for all 340 chapters
// Reads an extraction file (from extract.mjs v3) and seeds Supabase.
// Idempotent: re-running skips existing rows. Skips hallucinations automatically.
// Usage:
//   node knowledge/scripts/seed-generic.mjs knowledge/extracted/MATH-C6CH8.json

import { readFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'

const [,, filePath] = process.argv
if (!filePath || !existsSync(filePath)) {
  console.error('\nUsage: node knowledge/scripts/seed-generic.mjs <extracted.json>\n')
  process.exit(1)
}

if (existsSync('.env.local')) {
  for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/)
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
}
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL
const KEY  = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!URL_ || !KEY) { console.error('\n❌ Missing Supabase env vars\n'); process.exit(1) }

const headers = { 'Content-Type': 'application/json', apikey: KEY, Authorization: `Bearer ${KEY}` }
async function rest(method, table, body, params = '') {
  const res = await fetch(`${URL_}/rest/v1/${table}${params}`, {
    method, headers: { ...headers, ...(method === 'POST' ? { Prefer: 'return=representation' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  if (!res.ok) throw new Error(`${method} ${table}: ${res.status} — ${text.slice(0, 200)}`)
  return text ? JSON.parse(text) : []
}
const findOne = async (t, c, v) => (await rest('GET', t, null, `?${c}=eq.${encodeURIComponent(v)}&limit=1`))[0] ?? null
const insertOne = async (t, r) => { const rows = await rest('POST', t, r); return Array.isArray(rows) ? rows[0] : rows }

// ── Load extraction ───────────────────────────────────────────────────────
const data = JSON.parse(readFileSync(filePath, 'utf8'))
const { meta, objects, edges } = data
if (!meta?.chapterCode || !Array.isArray(objects)) {
  console.error('\n❌ Not a valid extraction file (missing meta/objects)\n'); process.exit(1)
}

console.log(`\n🌱 Seeding ${meta.chapterCode} — ${meta.subject} grade ${meta.grade}\n`)

// Skip hallucinations and unfilled UNCLEAR objects the reviewer marked to drop
const good = objects.filter(o => o.span_found_in_source !== false && o.verdict !== 'DROP')
const skipped = objects.length - good.length
if (skipped > 0) console.log(`  (skipping ${skipped} hallucinated/dropped objects)\n`)

// ── 1. Concepts ───────────────────────────────────────────────────────────
console.log('Step 1/3 — Concepts')
const tempToDb = {}   // temp_id → DB uuid
for (const o of good) {
  const existing = await findOne('concepts', 'concept_id', o.concept_id)
  if (existing) { tempToDb[o.temp_id] = existing.id; console.log(`  ○ exists  ${o.concept_id}`); continue }
  const row = await insertOne('concepts', {
    concept_id: o.concept_id,
    canonical_name: o.canonical_name,
    title: o.canonical_name,
    kind: o.kind || 'concept',
    subject_domain: meta.subject,
    subject: meta.subject,
    aliases: o.aliases || [],
  })
  tempToDb[o.temp_id] = row.id
  console.log(`  ✓ created ${o.concept_id}  [${o.kind}] ${o.canonical_name}`)
}

// ── 2. Treatments + claims ────────────────────────────────────────────────
console.log('\nStep 2/3 — Treatments + claims')
for (const o of good) {
  const conceptDbId = tempToDb[o.temp_id]
  if (!conceptDbId) continue
  const rows = await rest('GET', 'concept_treatments', null,
    `?concept_id=eq.${conceptDbId}&curriculum=eq.${meta.curriculum}&grade=eq.${meta.grade}&limit=1`)
  let treatmentId = rows[0]?.id
  if (!treatmentId) {
    const t = await insertOne('concept_treatments', {
      concept_id: conceptDbId,
      curriculum: meta.curriculum, grade: meta.grade,
      chapter_ref: meta.chapterCode,
      section_ref: o.source_section || null,
      definition: o.definition || null,
      difficulty: o.difficulty || null,
      bloom_level: o.bloom_level || null,
      expected_depth: 'introductory',
      status: 'ai_extracted',
    })
    treatmentId = t.id
  }
  // Claim
  if (o.verbatim_span) {
    const hash = o.span_hash || createHash('sha256').update(o.verbatim_span).digest('hex').slice(0, 16)
    const ex = await rest('GET', 'concept_source_claims', null,
      `?treatment_id=eq.${treatmentId}&extraction_hash=eq.${hash}&limit=1`)
    if (!ex[0]) {
      await insertOne('concept_source_claims', {
        treatment_id: treatmentId,
        claim_text: o.definition || o.canonical_name,
        source_document: meta.source_document,
        source_section: o.source_section || null,
        verbatim_span: o.verbatim_span,
        extraction_hash: hash,
        extractor_version: meta.extractor_version || 'extract.mjs@v3',
        confidence: 0.9, review_status: 'unreviewed',
      })
    }
  }
  console.log(`  ✓ ${o.concept_id}`)
}

// ── 3. Edges ──────────────────────────────────────────────────────────────
console.log('\nStep 3/3 — Edges')
let eCount = 0
// Convert string and_group keys to stable UUIDs (per chapter+key)
function andGroupUuid(key) {
  if (!key) return null
  const h = createHash('sha256').update(`${meta.chapterCode}:${key}`).digest('hex')
  return `${h.slice(0,8)}-${h.slice(8,12)}-4${h.slice(13,16)}-8${h.slice(17,20)}-${h.slice(20,32)}`
}
for (const e of edges || []) {
  const fromId = tempToDb[e.from]; const toId = tempToDb[e.to]
  if (!fromId || !toId) continue
  const rel = e.relationship || 'prerequisite'
  const ex = await rest('GET', 'concept_edges', null,
    `?from_concept_id=eq.${fromId}&to_concept_id=eq.${toId}&relationship_type=eq.${rel}&limit=1`)
  if (ex[0]) { console.log(`  ○ exists ${e.from}→${e.to}`); continue }
  await insertOne('concept_edges', {
    from_concept_id: fromId, to_concept_id: toId,
    edge_type: rel,
    edge_tier: e.tier || 'CURRICULUM_INFERRED',
    relationship_type: rel,
    and_group_id: andGroupUuid(e.and_group),
    confidence: (e.tier === 'EXPLICIT') ? 0.9 : 0.7,
    review_status: 'unreviewed', source: 'genome_pipeline_v3',
  })
  console.log(`  ✓ ${e.from} → ${e.to} [${rel}${e.and_group ? ' AND-group' : ''}]`)
  eCount++
}

console.log(`\n✅ ${meta.chapterCode} seeded — ${good.length} concepts, ${eCount} new edges\n`)
