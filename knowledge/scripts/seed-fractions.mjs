#!/usr/bin/env node
// knowledge/scripts/seed-fractions.mjs  ← REPLACE existing file
// Inserts verified fractions chapter objects into Supabase.
// Safe to re-run — checks for existing rows before inserting.
// HOW TO RUN (from repo root):
//   node knowledge/scripts/seed-fractions.mjs

import { readFileSync, existsSync } from 'node:fs'
import crypto, { createHash } from 'node:crypto'

// ── Load .env.local ───────────────────────────────────────────────────────
const envPath = '.env.local'
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/)
    if (m && !process.env[m[1]])
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
}

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL
const KEY  = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!URL_ || !KEY) {
  console.error('\n❌ Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local\n')
  process.exit(1)
}

// ── REST helpers ──────────────────────────────────────────────────────────
const headers = {
  'Content-Type': 'application/json',
  'apikey': KEY,
  'Authorization': `Bearer ${KEY}`,
}

async function rest(method, table, body, params = '') {
  const res = await fetch(`${URL_}/rest/v1/${table}${params}`, {
    method,
    headers: {
      ...headers,
      ...(method === 'POST' ? { 'Prefer': 'return=representation' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  if (!res.ok) throw new Error(`${method} ${table}: ${res.status} — ${text.slice(0,200)}`)
  return text ? JSON.parse(text) : []
}

async function findOne(table, col, val) {
  const rows = await rest('GET', table, null,
    `?${col}=eq.${encodeURIComponent(val)}&limit=1`)
  return rows[0] ?? null
}

async function insertOne(table, row) {
  const rows = await rest('POST', table, row)
  return Array.isArray(rows) ? rows[0] : rows
}

// ── Data ──────────────────────────────────────────────────────────────────
// Source: NCERT Class 6 Maths — Ganita Prakash — Chapter 7: Fractions
// Extracted + span-verified 2026-07-06. Contract v1 verdicts applied.

const CONCEPTS = [
  { concept_id: 'MATH-FRAC-001', canonical_name: 'Fraction',
    title: 'Fraction', kind: 'concept', subject_domain: 'mathematics',
    subject: 'mathematics', aliases: ['fractions','fractional number'] },

  { concept_id: 'MATH-FRAC-002', canonical_name: 'Fractional Unit',
    title: 'Fractional Unit', kind: 'concept', subject_domain: 'mathematics',
    subject: 'mathematics', aliases: ['unit fraction','fractional units'] },

  { concept_id: 'MATH-FRAC-003',
    canonical_name: 'Larger Denominator Means Smaller Unit Fraction',
    title: 'Larger Denominator Means Smaller Unit Fraction',
    kind: 'principle', subject_domain: 'mathematics', subject: 'mathematics',
    aliases: ['unit fraction comparison'] },

  { concept_id: 'MATH-FRAC-004',
    canonical_name: 'Denominator Size Bias Misconception',
    title: 'Denominator Size Bias Misconception',
    kind: 'misconception', subject_domain: 'mathematics', subject: 'mathematics',
    aliases: ['bigger denominator means bigger fraction'] },

  { concept_id: 'MATH-FRAC-005', canonical_name: 'Numerator and Denominator',
    title: 'Numerator and Denominator', kind: 'concept',
    subject_domain: 'mathematics', subject: 'mathematics',
    aliases: ['numerator','denominator'] },

  { concept_id: 'MATH-FRAC-006', canonical_name: 'Fraction on Number Line',
    title: 'Fraction on Number Line', kind: 'representation',
    subject_domain: 'mathematics', subject: 'mathematics',
    aliases: ['number line representation of fractions'] },

  { concept_id: 'MATH-FRAC-007', canonical_name: 'Mixed Number',
    title: 'Mixed Number', kind: 'concept', subject_domain: 'mathematics',
    subject: 'mathematics', aliases: ['mixed fraction','mixed numbers'] },

  { concept_id: 'MATH-FRAC-008', canonical_name: 'Equivalent Fractions',
    title: 'Equivalent Fractions', kind: 'concept',
    subject_domain: 'mathematics', subject: 'mathematics',
    aliases: ['equivalent fraction'] },

  { concept_id: 'MATH-FRAC-009',
    canonical_name: 'Reduce Fraction to Lowest Terms',
    title: 'Reduce Fraction to Lowest Terms', kind: 'skill',
    subject_domain: 'mathematics', subject: 'mathematics',
    aliases: ['simplify fraction','lowest terms'] },

  { concept_id: 'MATH-FRAC-010',
    canonical_name: 'Proper and Improper Fractions',
    title: 'Proper and Improper Fractions', kind: 'principle',
    subject_domain: 'mathematics', subject: 'mathematics',
    aliases: ['proper fraction','improper fraction'] },

  { concept_id: 'MATH-FRAC-011', canonical_name: 'Fractions in Ancient India',
    title: 'Fractions in Ancient India', kind: 'cultural',
    subject_domain: 'mathematics', subject: 'mathematics',
    aliases: ['tri-pada','brahmagupta fractions history'] },

  { concept_id: 'MATH-FRAC-012',
    canonical_name: "Brahmagupta's Method for Adding Fractions",
    title: "Brahmagupta's Method for Adding Fractions", kind: 'procedure',
    subject_domain: 'mathematics', subject: 'mathematics',
    aliases: ['brahmagupta method','fraction addition'] },
]

// [concept_id, section_ref, definition, difficulty, bloom_level]
const TREATMENTS = [
  ['MATH-FRAC-001','7.1 Fractional Units and Equal Shares',
   'A fraction tells how much each share is when a whole is divided equally.','easy','understand'],
  ['MATH-FRAC-002','7.1 Fractional Units and Equal Shares',
   'A fractional unit is one part when a whole is divided into equal parts; written 1/n.','easy','remember'],
  ['MATH-FRAC-003','7.1 Fractional Units and Equal Shares',
   'For unit fractions, a larger denominator means a smaller fraction.','easy','understand'],
  ['MATH-FRAC-004','7.1 Fractional Units and Equal Shares',
   'Students wrongly believe larger denominator means larger fraction — the opposite is true.','easy','understand'],
  ['MATH-FRAC-005','Reading Fractions',
   'Numerator (top) counts the units; denominator (bottom) names the unit size.','easy','remember'],
  ['MATH-FRAC-006','7.4 Marking Fraction Lengths on the Number Line',
   'Fractions shown as lengths on a number line by dividing the unit interval equally.','medium','apply'],
  ['MATH-FRAC-007','7.5 Mixed Fractions',
   'A mixed number combines a whole-number part and a proper fraction part.','medium','understand'],
  ['MATH-FRAC-008','7.6 Equivalent Fractions',
   'Equivalent fractions represent the same quantity using different denominators.','medium','understand'],
  ['MATH-FRAC-009','7.6 Equivalent Fractions',
   'Reduce a fraction to simplest form by dividing by the greatest common factor.','medium','apply'],
  ['MATH-FRAC-010','7.5 Mixed Fractions',
   'Proper: numerator < denominator. Improper: numerator > denominator.','medium','understand'],
  ['MATH-FRAC-011','Knowledge from the past!',
   '3/4 is called tri-pada in the Rig Veda — fractions named in ancient India.','easy','remember'],
  ['MATH-FRAC-012','7.8 Addition and Subtraction of Fractions',
   "Brahmagupta's method adds unlike fractions via equivalent fractions with common denominator.",'hard','apply'],
]

// [concept_id, verbatim_span, section_ref, claim_text]
const CLAIMS = [
  ['MATH-FRAC-001',
   'fractions tell us how much each share is',
   'Chapter intro',
   'A fraction represents a share when a whole is divided equally.'],
  ['MATH-FRAC-002',
   'When one unit is divided into several equal parts, each part is called a fractional unit',
   '7.1 Fractional Units and Equal Shares',
   'A fractional unit is specifically the 1/n form.'],
  ['MATH-FRAC-003',
   'If I share with more people, I will get less. So, 1 9 < 1 5',
   '7.1 Fractional Units and Equal Shares',
   'Larger denominator means smaller unit fraction.'],
  ['MATH-FRAC-004',
   'No! That is a common mistake.',
   '7.1 Fractional Units and Equal Shares',
   'Denominator-size bias is explicitly named as a common mistake in the chapter.'],
  ['MATH-FRAC-005',
   'In the fraction 5 6 , 5 is the numerator and 6 is the denominator',
   'Reading Fractions',
   'Numerator and denominator are the top and bottom parts of a fraction.'],
  ['MATH-FRAC-006',
   'The distance between 0 and 1 is one unit long. It is divided into two equal parts.',
   '7.4 Marking Fraction Lengths on the Number Line',
   'Fractions are shown as lengths on a number line.'],
  ['MATH-FRAC-007',
   'A mixed number or mixed fraction contains a whole number (called the whole part) and a fraction that is less than 1',
   '7.5 Mixed Fractions',
   'Mixed number definition stated explicitly.'],
  ['MATH-FRAC-008',
   "These are 'equivalent fractions' that denote the same length, but they are expressed in terms of different fractional units.",
   '7.6 Equivalent Fractions',
   'Equivalent fractions definition stated explicitly.'],
  ['MATH-FRAC-009',
   'Express the following fractions in lowest terms',
   '7.6 Equivalent Fractions exercises',
   'Reducing to lowest terms is an explicit exercise skill.'],
  ['MATH-FRAC-010',
   'In all the fractions that are less than 1 unit, the numerator is smaller than the denominator',
   '7.5 Mixed Fractions',
   'Proper/improper distinction stated explicitly.'],
  ['MATH-FRAC-011',
   'In the Rig Veda , the fraction 3 4 is referred to as tri-pada',
   'Knowledge from the past!',
   'Ancient Indian fraction naming cited from Rig Veda.'],
  ['MATH-FRAC-012',
   "Add the following fractions using Brahmagupta's method",
   '7.8 Addition and Subtraction of Fractions',
   "Brahmagupta's method explicitly referenced for fraction addition."],
]

// [from_concept_id, to_concept_id, edge_tier, relationship_type, and_group_id]
// and_group_id: 'EQ-FRAC-AND' marks the AND-group hyperedge for equivalent fractions
const EDGES = [
  ['MATH-FRAC-001','MATH-FRAC-002','EXPLICIT','prerequisite',null],
  ['MATH-FRAC-001','MATH-FRAC-003','EXPLICIT','prerequisite',null],
  ['MATH-FRAC-001','MATH-FRAC-004','CURRICULUM_INFERRED','prerequisite',null],
  ['MATH-FRAC-001','MATH-FRAC-005','EXPLICIT','prerequisite',null],
  ['MATH-FRAC-001','MATH-FRAC-006','CURRICULUM_INFERRED','prerequisite',null],
  ['MATH-FRAC-001','MATH-FRAC-007','EXPLICIT','prerequisite',null],
  // Equivalent fractions needs BOTH fractional unit AND number line — AND-group
  ['MATH-FRAC-002','MATH-FRAC-008','EXPLICIT','prerequisite','EQ-FRAC-AND'],
  ['MATH-FRAC-006','MATH-FRAC-008','EXPLICIT','prerequisite','EQ-FRAC-AND'],
  ['MATH-FRAC-005','MATH-FRAC-010','EXPLICIT','prerequisite',null],
  ['MATH-FRAC-008','MATH-FRAC-009','EXPLICIT','prerequisite',null],
  ['MATH-FRAC-008','MATH-FRAC-012','EXPLICIT','prerequisite',null],
  // Brahmagupta also needs fractional unit (sequential dependency)
  ['MATH-FRAC-002','MATH-FRAC-012','CURRICULUM_INFERRED','sequential',null],
]

// ── Main ──────────────────────────────────────────────────────────────────
console.log('\n🌱 Seeding fractions chapter…\n')

// 1. Concepts
console.log('Step 1/3 — Concepts')
const idMap = {}  // concept_id string → DB uuid

for (const c of CONCEPTS) {
  // Check if already exists
  let existing = await findOne('concepts', 'concept_id', c.concept_id)
  if (existing) {
    idMap[c.concept_id] = existing.id
    process.stdout.write(`  ○ exists  ${c.concept_id}\n`)
    continue
  }
  const row = await insertOne('concepts', c)
  idMap[c.concept_id] = row.id
  process.stdout.write(`  ✓ created ${c.concept_id}\n`)
}
console.log(`  → ${Object.keys(idMap).length} concepts ready\n`)

// 2. Treatments + claims
console.log('Step 2/3 — Treatments + source claims')
const treatmentIdMap = {}  // concept_id string → treatment DB uuid

for (const [cKey, section_ref, definition, difficulty, bloom_level] of TREATMENTS) {
  const conceptDbId = idMap[cKey]
  if (!conceptDbId) { console.warn(`  ⚠ no DB id for ${cKey}`); continue }

  // Check if treatment exists
  const rows = await rest('GET', 'concept_treatments', null,
    `?concept_id=eq.${conceptDbId}&curriculum=eq.NCERT&grade=eq.6&limit=1`)
  let treatmentId = rows[0]?.id

  if (!treatmentId) {
    const t = await insertOne('concept_treatments', {
      concept_id: conceptDbId,
      curriculum: 'NCERT',
      grade: 6,
      chapter_ref: 'Ch 7: Fractions (Ganita Prakash)',
      section_ref,
      definition,
      difficulty,
      bloom_level,
      expected_depth: 'introductory',
      status: 'ai_extracted',
    })
    treatmentId = t.id
    process.stdout.write(`  ✓ treatment ${cKey}\n`)
  } else {
    process.stdout.write(`  ○ exists   ${cKey}\n`)
  }
  treatmentIdMap[cKey] = treatmentId
}

// Claims
for (const [cKey, verbatim_span, source_section, claim_text] of CLAIMS) {
  const treatmentId = treatmentIdMap[cKey]
  if (!treatmentId) continue
  const hash = createHash('sha256').update(verbatim_span).digest('hex').slice(0,16)
  const existing = await rest('GET', 'concept_source_claims', null,
    `?treatment_id=eq.${treatmentId}&extraction_hash=eq.${hash}&limit=1`)
  if (existing[0]) continue
  await insertOne('concept_source_claims', {
    treatment_id: treatmentId,
    claim_text,
    source_document: 'NCERT_Class6_Maths_Ganita_Prakash_Ch7',
    source_section,
    verbatim_span,
    extraction_hash: hash,
    extractor_version: 'extract.mjs@v1',
    confidence: 0.9,
    review_status: 'unreviewed',
  })
}
console.log(`  → treatments + claims done\n`)

// 3. Edges
console.log('Step 3/3 — Prerequisite edges')
// and_group_id is a UUID column in the DB. Group labels in EDGES (e.g.
// 'EQ-FRAC-AND') are mapped to one generated UUID per label per run.
// Edges in the same group share the UUID = AND-hyperedge semantics.
const andGroupUuids = {}
function andGroupUuid(label) {
  if (!label) return null
  if (!andGroupUuids[label]) andGroupUuids[label] = crypto.randomUUID()
  return andGroupUuids[label]
}
let edgeCount = 0
for (const [fromKey, toKey, edge_tier, relationship_type, andGroup] of EDGES) {
  const fromId = idMap[fromKey]
  const toId   = idMap[toKey]
  if (!fromId || !toId) { console.warn(`  ⚠ missing ids: ${fromKey} → ${toKey}`); continue }

  // Check duplicate
  const existing = await rest('GET', 'concept_edges', null,
    `?from_concept_id=eq.${fromId}&to_concept_id=eq.${toId}&relationship_type=eq.${relationship_type}&limit=1`)
  if (existing[0]) { process.stdout.write(`  ○ exists ${fromKey}→${toKey}\n`); continue }

  await insertOne('concept_edges', {
    from_concept_id: fromId,
    to_concept_id: toId,
    edge_type: 'prerequisite',         // original column kept for backwards compat
    edge_tier,
    relationship_type,
    and_group_id: andGroupUuid(andGroup),  // UUID per group label, null if independent
    confidence: edge_tier === 'EXPLICIT' ? 0.9 : 0.7,
    review_status: 'unreviewed',
    source: 'genome_seed_v1',
  })
  process.stdout.write(`  ✓ ${fromKey} → ${toKey} [${relationship_type}]\n`)
  edgeCount++
}

console.log(`\n✅ Fractions seed complete`)
console.log(`   Concepts:  ${Object.keys(idMap).length}`)
console.log(`   Treatments: ${Object.keys(treatmentIdMap).length}`)
console.log(`   Edges:      ${edgeCount} new`)
console.log(`\nVerify in Supabase → Table Editor → concepts`)
console.log(`Filter: subject_domain = mathematics`)
console.log(`You should see 12 rows with concept_ids MATH-FRAC-001 through MATH-FRAC-012\n`)
