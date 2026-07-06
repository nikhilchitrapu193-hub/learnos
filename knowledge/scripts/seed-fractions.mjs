#!/usr/bin/env node
// knowledge/scripts/seed-fractions.mjs  ← NEW FILE
// Inserts the verified fractions chapter objects into Supabase.
// Run ONCE after migration. Safe to re-run (upserts, no duplicates).
//
// HOW TO RUN:
//   node knowledge/scripts/seed-fractions.mjs

import { readFileSync, existsSync } from 'node:fs'

// ── Load .env.local ───────────────────────────────────────────────────────
const envPath = '.env.local'
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/)
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SERVICE_KEY  = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('\n❌ Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local\n')
  process.exit(1)
}

async function sql(query, params = []) {
  // Use Supabase REST API for upserts
  return { query, params }
}

async function upsert(table, rows, onConflict) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': SERVICE_KEY,
      'Authorization': `Bearer ${SERVICE_KEY}`,
      'Prefer': `resolution=merge-duplicates,return=representation`,
    },
    body: JSON.stringify(rows),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(`${table} upsert failed: ${err}`)
  }
  return await res.json()
}

async function insert(table, rows) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': SERVICE_KEY,
      'Authorization': `Bearer ${SERVICE_KEY}`,
      'Prefer': 'return=representation',
    },
    body: JSON.stringify(rows),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(`${table} insert failed: ${err}`)
  }
  return await res.json()
}

async function query(table, filters = {}) {
  const params = Object.entries(filters).map(([k, v]) => `${k}=eq.${encodeURIComponent(v)}`).join('&')
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${params}&limit=1`, {
    headers: { 'apikey': SERVICE_KEY, 'Authorization': `Bearer ${SERVICE_KEY}` },
  })
  if (!res.ok) throw new Error(`${table} query failed`)
  const data = await res.json()
  return data[0] || null
}

// ── Fractions chapter data ────────────────────────────────────────────────
// From: NCERT Class 6 Maths — Ganita Prakash — Chapter 7: Fractions
// Extracted + span-verified 2026-07-06

const CONCEPTS = [
  { concept_id: 'MATH-FRAC-001', canonical_name: 'Fraction', title: 'Fraction', kind: 'concept', subject_domain: 'mathematics', subject: 'mathematics', aliases: ['fractions','fractional number'] },
  { concept_id: 'MATH-FRAC-002', canonical_name: 'Fractional Unit', title: 'Fractional Unit', kind: 'concept', subject_domain: 'mathematics', subject: 'mathematics', aliases: ['unit fraction','fractional units'] },
  { concept_id: 'MATH-FRAC-003', canonical_name: 'Larger Denominator Means Smaller Unit Fraction', title: 'Larger Denominator Means Smaller Unit Fraction', kind: 'principle', subject_domain: 'mathematics', subject: 'mathematics', aliases: [] },
  { concept_id: 'MATH-FRAC-004', canonical_name: 'Denominator Size Bias Misconception', title: 'Denominator Size Bias Misconception', kind: 'misconception', subject_domain: 'mathematics', subject: 'mathematics', aliases: ['bigger denominator means bigger fraction'] },
  { concept_id: 'MATH-FRAC-005', canonical_name: 'Numerator and Denominator', title: 'Numerator and Denominator', kind: 'concept', subject_domain: 'mathematics', subject: 'mathematics', aliases: ['numerator','denominator'] },
  { concept_id: 'MATH-FRAC-006', canonical_name: 'Fraction on Number Line', title: 'Fraction on Number Line', kind: 'representation', subject_domain: 'mathematics', subject: 'mathematics', aliases: ['number line representation of fractions'] },
  { concept_id: 'MATH-FRAC-007', canonical_name: 'Mixed Number', title: 'Mixed Number', kind: 'concept', subject_domain: 'mathematics', subject: 'mathematics', aliases: ['mixed fraction','mixed numbers'] },
  { concept_id: 'MATH-FRAC-008', canonical_name: 'Equivalent Fractions', title: 'Equivalent Fractions', kind: 'concept', subject_domain: 'mathematics', subject: 'mathematics', aliases: ['equivalent fraction'] },
  { concept_id: 'MATH-FRAC-009', canonical_name: 'Reduce Fraction to Lowest Terms', title: 'Reduce Fraction to Lowest Terms', kind: 'skill', subject_domain: 'mathematics', subject: 'mathematics', aliases: ['simplify fraction','lowest terms'] },
  { concept_id: 'MATH-FRAC-010', canonical_name: 'Proper and Improper Fractions', title: 'Proper and Improper Fractions', kind: 'principle', subject_domain: 'mathematics', subject: 'mathematics', aliases: ['proper fraction','improper fraction'] },
  { concept_id: 'MATH-FRAC-011', canonical_name: 'Fractions in Ancient India', title: 'Fractions in Ancient India', kind: 'cultural', subject_domain: 'mathematics', subject: 'mathematics', aliases: ['tri-pada','brahmagupta fractions history'] },
  { concept_id: 'MATH-FRAC-012', canonical_name: "Brahmagupta's Method for Adding Fractions", title: "Brahmagupta's Method for Adding Fractions", kind: 'procedure', subject_domain: 'mathematics', subject: 'mathematics', aliases: ['brahmagupta method','fraction addition'] },
]

// prerequisite edges: [from_concept_id_key, to_concept_id_key, tier]
const EDGES = [
  ['MATH-FRAC-001', 'MATH-FRAC-002', 'EXPLICIT'],
  ['MATH-FRAC-001', 'MATH-FRAC-003', 'EXPLICIT'],
  ['MATH-FRAC-001', 'MATH-FRAC-004', 'CURRICULUM_INFERRED'],
  ['MATH-FRAC-001', 'MATH-FRAC-005', 'EXPLICIT'],
  ['MATH-FRAC-001', 'MATH-FRAC-006', 'CURRICULUM_INFERRED'],
  ['MATH-FRAC-001', 'MATH-FRAC-007', 'EXPLICIT'],
  ['MATH-FRAC-001', 'MATH-FRAC-008', 'EXPLICIT'],
  ['MATH-FRAC-002', 'MATH-FRAC-008', 'EXPLICIT'],   // AND-group: both needed
  ['MATH-FRAC-006', 'MATH-FRAC-008', 'EXPLICIT'],   // AND-group: both needed
  ['MATH-FRAC-008', 'MATH-FRAC-009', 'EXPLICIT'],
  ['MATH-FRAC-008', 'MATH-FRAC-012', 'EXPLICIT'],
  ['MATH-FRAC-005', 'MATH-FRAC-010', 'EXPLICIT'],
]

// treatments: [concept_id_key, section, definition, difficulty, grade]
const TREATMENTS = [
  ['MATH-FRAC-001', '7.1 Fractional Units and Equal Shares', 'A fraction tells how much each share is when a whole is divided equally among a number of people.', 'easy', 6],
  ['MATH-FRAC-002', '7.1 Fractional Units and Equal Shares', 'A fractional unit is one part obtained when a whole is divided into equal parts; written as 1/n.', 'easy', 6],
  ['MATH-FRAC-003', '7.1 Fractional Units and Equal Shares', 'For unit fractions, a larger denominator means a smaller fraction — more people sharing means each gets less.', 'easy', 6],
  ['MATH-FRAC-004', '7.1 Fractional Units and Equal Shares', 'Students commonly believe a larger denominator means a larger fraction — the opposite is true for unit fractions.', 'easy', 6],
  ['MATH-FRAC-005', 'Reading Fractions', 'In a fraction, the numerator (top) counts the fractional units and the denominator (bottom) names the size of those units.', 'easy', 6],
  ['MATH-FRAC-006', '7.4 Marking Fraction Lengths on the Number Line', 'Fractions can be shown as lengths on a number line by dividing the unit interval into equal parts equal to the denominator.', 'medium', 6],
  ['MATH-FRAC-007', '7.5 Mixed Fractions', 'A mixed number combines a whole-number part and a proper fraction part, e.g. 2 and 2/3.', 'medium', 6],
  ['MATH-FRAC-008', '7.6 Equivalent Fractions', 'Equivalent fractions denote the same length but are expressed using different fractional units.', 'medium', 6],
  ['MATH-FRAC-009', '7.6 Equivalent Fractions', 'Reducing a fraction to lowest terms means dividing numerator and denominator by their greatest common factor.', 'medium', 6],
  ['MATH-FRAC-010', '7.5 Mixed Fractions', 'When the numerator is smaller than the denominator the fraction is less than 1 (proper); when larger, greater than 1 (improper).', 'medium', 6],
  ['MATH-FRAC-011', 'Knowledge from the past!', 'Fractions were named in India in ancient times — 3/4 is called tri-pada in the Rig Veda.', 'easy', 6],
  ['MATH-FRAC-012', '7.8 Adding and Subtracting Fractions', "Brahmagupta's method adds fractions with unlike denominators by finding equivalent fractions sharing a common denominator.", 'hard', 6],
]

// source claims: [concept_id_key, verbatim_span, section]
const CLAIMS = [
  ['MATH-FRAC-001', 'fractions tell us how much each share is', 'Chapter intro'],
  ['MATH-FRAC-002', 'When one unit is divided into several equal parts, each part is called a fractional unit', '7.1 Fractional Units and Equal Shares'],
  ['MATH-FRAC-003', 'If I share with more people, I will get less. So, 1 9 < 1 5', '7.1 Fractional Units and Equal Shares'],
  ['MATH-FRAC-004', '9 is bigger than 5. So I would guess that 1 9 is greater than 1 5 . Am I right? No! That is a common mistake.', '7.1 Fractional Units and Equal Shares'],
  ['MATH-FRAC-005', 'In the fraction 5 6 , 5 is the numerator and 6 is the denominator', 'Reading Fractions'],
  ['MATH-FRAC-006', 'The distance between 0 and 1 is one unit long. It is divided into two equal parts. So, the length of each part is 1 2 unit.', '7.4 Marking Fraction Lengths on the Number Line'],
  ['MATH-FRAC-007', 'A mixed number or mixed fraction contains a whole number (called the whole part) and a fraction that is less than 1', '7.5 Mixed Fractions'],
  ['MATH-FRAC-008', "These are 'equivalent fractions' that denote the same length, but they are expressed in terms of different fractional units.", '7.6 Equivalent Fractions'],
  ['MATH-FRAC-009', 'Express the following fractions in lowest terms', '7.6 Equivalent Fractions exercises'],
  ['MATH-FRAC-010', 'In all the fractions that are less than 1 unit, the numerator is smaller than the denominator, while in the fractions that are more than 1 unit, the numerator is larger than the denominator.', '7.5 Mixed Fractions'],
  ['MATH-FRAC-011', 'Fractions have been used and named in India since ancient times. In the Rig Veda , the fraction 3 4 is referred to as tri-pada', 'Knowledge from the past!'],
  ['MATH-FRAC-012', "Add the following fractions using Brahmagupta's method", '7.8 Figure it Out'],
]

// ── Main seed ─────────────────────────────────────────────────────────────
console.log('\n🌱 Seeding fractions chapter into Supabase…\n')

// 1. Upsert concepts
const conceptIdMap = {}  // concept_id → DB uuid
console.log('1. Upserting concepts…')
const upserted = await upsert('concepts', CONCEPTS)
for (const row of (Array.isArray(upserted) ? upserted : [])) {
  conceptIdMap[row.concept_id] = row.id
}

// If upsert didn't return IDs (Supabase behavior varies), query them
for (const c of CONCEPTS) {
  if (!conceptIdMap[c.concept_id]) {
    const found = await query('concepts', { concept_id: c.concept_id })
    if (found) conceptIdMap[c.concept_id] = found.id
  }
}
console.log(`   ✓ ${Object.keys(conceptIdMap).length} concepts ready`)

// 2. Insert treatments + claims
console.log('2. Inserting treatments + claims…')
let tCount = 0, cCount = 0
for (const [cKey, section, definition, difficulty, grade] of TREATMENTS) {
  const conceptDbId = conceptIdMap[cKey]
  if (!conceptDbId) { console.warn(`   ⚠ No DB id for ${cKey}`); continue }

  // Check if treatment already exists
  const existing = await query('concept_treatments', { concept_id: conceptDbId })
  let treatmentId = existing?.id

  if (!treatmentId) {
    const rows = await insert('concept_treatments', [{
      concept_id: conceptDbId,
      curriculum: 'NCERT',
      grade,
      chapter_ref: 'Ch 7: Fractions (Ganita Prakash)',
      section_ref: section,
      definition,
      difficulty,
      expected_depth: 'introductory',
      bloom_level: 'understand',
      status: 'ai_extracted',
    }])
    treatmentId = Array.isArray(rows) ? rows[0]?.id : rows?.id
    tCount++
  }

  if (!treatmentId) continue

  // Insert claim for this concept
  const claim = CLAIMS.find(([k]) => k === cKey)
  if (claim) {
    const [, verbatim_span, src_section] = claim
    // Check if claim already exists
    const existingClaim = await query('concept_source_claims', { treatment_id: treatmentId })
    if (!existingClaim) {
      await insert('concept_source_claims', [{
        treatment_id: treatmentId,
        claim_text: definition,
        source_document: 'NCERT_Class6_Maths_Ganita_Prakash_Ch7',
        source_section: src_section,
        verbatim_span,
        extractor_version: 'extract.mjs@v1',
        confidence: 0.9,
        review_status: 'unreviewed',
      }])
      cCount++
    }
  }
}
console.log(`   ✓ ${tCount} treatments, ${cCount} claims inserted`)

// 3. Insert edges
console.log('3. Inserting prerequisite edges…')
let eCount = 0
// Mark AND-group for the equivalent fractions hyperedge
const AND_GROUP = 'eqfrac-prereq-group'
for (const [fromKey, toKey, tier] of EDGES) {
  const fromId = conceptIdMap[fromKey]
  const toId   = conceptIdMap[toKey]
  if (!fromId || !toId) continue

  const isAndEdge = (
    (fromKey === 'MATH-FRAC-002' || fromKey === 'MATH-FRAC-006') &&
    toKey === 'MATH-FRAC-008'
  )

  try {
    await insert('concept_edges', [{
      from_concept_id: fromId,
      to_concept_id: toId,
      edge_type: 'prerequisite',
      edge_tier: tier,
      and_group_id: isAndEdge ? AND_GROUP : null,
      confidence: tier === 'EXPLICIT' ? 0.9 : 0.7,
      review_status: 'unreviewed',
      source: 'genome_seed_v1',
    }])
    eCount++
  } catch (e) {
    if (e.message.includes('duplicate') || e.message.includes('conflict')) {
      // already exists, skip
    } else {
      console.warn(`   ⚠ Edge ${fromKey}→${toKey}: ${e.message}`)
    }
  }
}
console.log(`   ✓ ${eCount} edges inserted`)

console.log(`
✅ Seed complete!
   ${Object.keys(conceptIdMap).length} concepts
   ${tCount} treatments
   ${cCount} source claims
   ${eCount} prerequisite edges

The fractions chain is now live in your Supabase database.
LearnOS can now answer: "what does a student need to know before fractions?"
`)
