/**
 * dump-genome.mjs — LearnOS Genome Exam · pre-step
 * ---------------------------------------------------------------------------
 * Exports the live mathematics genome to two flat files the exam toolkit reads,
 * so the bank builder and the runner don't each hammer Supabase:
 *
 *   exam/concepts_by_chapter.json   { "MATH-C10CH01": [ {concept_id,canonical_name,kind,definition} ] }
 *   exam/provenance_by_concept.json { "MATH-C10CH01-001": [ {verbatim_span,source_document,section} ] }
 *
 * Usage:  node exam/dump-genome.mjs
 * Requires .env.local with SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY (server key).
 */
import fs from 'node:fs'
import path from 'node:path'
import url from 'node:url'

const __dirname = path.dirname(url.fileURLToPath(import.meta.url))
const REPO_ROOT = path.resolve(__dirname, '..')
const dotenv = await import('dotenv'); dotenv.config({ path: path.join(REPO_ROOT, '.env.local') })
const { createClient } = await import('@supabase/supabase-js')

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const SERVICE_KEY  = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('Missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY in .env.local'); process.exit(1)
}
const sb = createClient(SUPABASE_URL, SERVICE_KEY)

const { data, error } = await sb
  .from('concept_treatments')
  .select('chapter_ref, grade, definition, concept:concepts!inner(concept_id, canonical_name, kind, subject), claims:concept_source_claims(verbatim_span, source_document, source_section)')
  .eq('curriculum', 'NCERT')

if (error) { console.error(error); process.exit(1) }

const byChapter = {}
const provByConcept = {}
for (const row of data) {
  if (row.concept?.subject !== 'mathematics') continue
  const ch = row.chapter_ref
  if (!ch) continue
  ;(byChapter[ch] ||= []).push({
    concept_id: row.concept.concept_id,
    canonical_name: row.concept.canonical_name,
    kind: row.concept.kind,
    definition: row.definition,
  })
  provByConcept[row.concept.concept_id] = (row.claims || []).map(c => ({
    verbatim_span: c.verbatim_span,
    source_document: c.source_document,
    section: c.source_section,
  }))
}

fs.writeFileSync(path.join(__dirname, 'concepts_by_chapter.json'), JSON.stringify(byChapter, null, 2))
fs.writeFileSync(path.join(__dirname, 'provenance_by_concept.json'), JSON.stringify(provByConcept, null, 2))
const chapters = Object.keys(byChapter).length
const concepts = Object.values(byChapter).reduce((a, v) => a + v.length, 0)
console.log(`Dumped ${concepts} concepts across ${chapters} chapters.`)
