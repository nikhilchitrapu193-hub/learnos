#!/usr/bin/env node
// knowledge/scripts/extract.mjs  ← REPLACE existing file
// Reads ONE chapter markdown → extracts knowledge objects via your AI cascade
// → verifies every span exists in source → writes knowledge/objects.json
//
// HOW TO RUN (from repo root, no dev server needed):
//   cp knowledge/source_markdown/fegp107.md knowledge/chapter.md
//   node knowledge/scripts/extract.mjs
//
// Reads keys from .env.local automatically.

import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'

// ── Load .env.local ───────────────────────────────────────────────────────
const envPath = '.env.local'
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/)
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
}

const CHAPTER_PATH = 'knowledge/chapter.md'
const OUT_PATH     = 'knowledge/objects.json'

// ── Sanity checks ─────────────────────────────────────────────────────────
if (!existsSync(CHAPTER_PATH)) {
  console.error(`\n❌ ${CHAPTER_PATH} not found.`)
  console.error(`   Run: cp knowledge/source_markdown/fegp107.md knowledge/chapter.md\n`)
  process.exit(1)
}

const raw = readFileSync(CHAPTER_PATH, 'utf8')
// Parser provenance: hash the EXACT parse artifact this run extracted from.
// A future Docling version can parse the same PDF differently — the hash
// pins which parse these claims are anchored to.
const SOURCE_SHA256 = createHash('sha256').update(raw).digest('hex')
const PARSER = { parser_name: 'docling', parser_version: process.env.DOCLING_VERSION || '2.110.0' }
// Strip base64 image blobs — they bloat the prompt with no value
const chapter = raw
  .replace(/!\[Image\]\(data:image\/[^)]{0,500000}\)/g, '[IMAGE]')
  .replace(/\r\n/g, '\n').trim()

if (chapter.length < 200) {
  console.error(`\n❌ Chapter too short after stripping images (${chapter.length} chars). Check Docling output.\n`)
  process.exit(1)
}

console.log(`\n📖 Chapter: ${chapter.length.toLocaleString()} chars after stripping images`)

// ── Extraction prompt ─────────────────────────────────────────────────────
const SYSTEM = `You are a curriculum extraction engine, NOT a teacher and NOT a generator.
You will be given the raw text of ONE NCERT textbook chapter.
Extract knowledge objects that are EXPLICITLY present in the text.

HARD RULES:
- Use ONLY the provided chapter text. Do NOT add facts from your own knowledge.
- Every object MUST include "verbatim_span": an EXACT quote (≤ 200 chars) copied verbatim.
- If a field is not stated in the text, set it to null. Never guess.
- Extract AT MOST 12 objects. Choose the most pedagogically important ones.

For "proposed_kind" choose the most honest label:
  concept | skill | principle | procedure | misconception | representation | cultural | UNCLEAR
- misconception = the chapter explicitly identifies a wrong mental model
- principle = a reasoning rule, neither a definition nor a procedure
- representation = number line, fraction wall, diagram etc.
- cultural = historical or cultural context
- UNCLEAR = genuinely doesn't fit any single label
Set "fits_cleanly": false whenever you used UNCLEAR or hesitated.

For "assassinates", the ONE assumption this object best stress-tests:
  A1 = concept/skill two-way split covers all objects
  A2 = one identity per concept regardless of grade
  A3 = pairwise edges fully capture prerequisites (no AND-groups needed)
  A4 = a question maps cleanly to one or two concepts
  A5 = misconceptions are attributes, not standalone objects
  A6 = curriculum placement is metadata, not identity
  none = no assumption stressed

Return ONLY a valid JSON array. No prose, no markdown fences.
Each object must have exactly:
{
  "temp_id": "obj_01",
  "verbatim_span": "exact quote ≤ 200 chars",
  "source_section": "section heading or null",
  "proposed_kind": "...",
  "definition": "one sentence or null",
  "fits_cleanly": true,
  "assassinates": "A1|A2|A3|A4|A5|A6|none",
  "verdict": "",
  "note": "one sentence"
}`

const USER = `CHAPTER TEXT:\n"""\n${chapter}\n"""\n\nReturn the JSON array now.`

// ── Provider cascade ──────────────────────────────────────────────────────
async function tryProvider(name, url, apiKey, makeBody) {
  if (!apiKey) { console.log(`  ○ ${name} — no key`); return null }
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify(makeBody()),
      signal: AbortSignal.timeout(45000),
    })
    if (res.status === 429) { console.warn(`  ⚠ ${name} rate limited`); return null }
    if (!res.ok) { console.warn(`  ⚠ ${name} ${res.status}`); return null }
    const data = await res.json()
    const text = data.choices?.[0]?.message?.content?.trim() || ''
    if (!text) { console.warn(`  ⚠ ${name} empty`); return null }
    console.log(`  ✓ ${name}`)
    return text
  } catch (e) {
    console.warn(`  ⚠ ${name}: ${e.message}`)
    return null
  }
}

const messages = [{ role: 'system', content: SYSTEM }, { role: 'user', content: USER }]

async function callCascade() {
  const providers = [
    { name: 'SambaNova',   url: 'https://api.sambanova.ai/v1/chat/completions',         key: process.env.SAMBANOVA_API_KEY,  body: () => ({ model: 'Meta-Llama-3.3-70B-Instruct', messages, temperature: 0, max_tokens: 4000 }) },
    { name: 'Groq',        url: 'https://api.groq.com/openai/v1/chat/completions',       key: process.env.GROQ_API_KEY,       body: () => ({ model: 'llama-3.3-70b-versatile', messages, temperature: 0, max_tokens: 4000 }) },
    { name: 'Cerebras',    url: 'https://api.cerebras.ai/v1/chat/completions',           key: process.env.CEREBRAS_API_KEY,   body: () => ({ model: 'gpt-oss-120b', messages, temperature: 0, max_tokens: 4000 }) },
    { name: 'Gemini',      url: null,                                                    key: process.env.GEMINI_API_KEY,     body: null },
    { name: 'OpenRouter',  url: 'https://openrouter.ai/api/v1/chat/completions',         key: process.env.OPENROUTER_API_KEY, body: () => ({ model: 'meta-llama/llama-3.3-70b-instruct:free', messages, temperature: 0, max_tokens: 4000 }) },
  ]

  for (const p of providers) {
    console.log(`→ Trying ${p.name}…`)

    // Gemini has a different API shape
    if (p.name === 'Gemini') {
      if (!p.key) { console.log(`  ○ Gemini — no key`); continue }
      try {
        const body = {
          contents: [{ role: 'user', parts: [{ text: USER }] }],
          systemInstruction: { parts: [{ text: SYSTEM }] },
          generationConfig: { temperature: 0, maxOutputTokens: 4000 },
        }
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${p.key}`,
          { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(30000) }
        )
        if (!res.ok) { console.warn(`  ⚠ Gemini ${res.status}`); continue }
        const data = await res.json()
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || ''
        if (text) { console.log(`  ✓ Gemini`); return text }
      } catch (e) { console.warn(`  ⚠ Gemini: ${e.message}`) }
      continue
    }

    const result = await tryProvider(p.name, p.url, p.key, p.body)
    if (result) return result
  }
  throw new Error('All providers failed. Check .env.local')
}

// ── Run ────────────────────────────────────────────────────────────────────
console.log('\n🔍 Extracting…\n')
let rawResponse
try { rawResponse = await callCascade() }
catch (e) { console.error(`\n❌ ${e.message}\n`); process.exit(1) }

let objects
try {
  const clean = rawResponse.replace(/```json|```/g, '').trim()
  objects = JSON.parse(clean)
  if (!Array.isArray(objects)) throw new Error('Not an array')
} catch (e) {
  console.error('\n❌ Model did not return clean JSON.')
  writeFileSync('knowledge/_raw.txt', rawResponse)
  console.error('   Saved to knowledge/_raw.txt\n')
  process.exit(1)
}

// ── Three-stage validity ──────────────────────────────────────────────────
// SPAN       (automated here): does the quoted evidence exist in the parse?
// ENTAILMENT (human/AI review): does the evidence support the assertion?
// MAPPING    (human/AI review): was the assertion classified correctly?
// A found span is NOT a hallucination guarantee — it only proves the text
// exists. A missing span is NOT proof of hallucination — the parse may have
// mangled the source. Both need review, which is why the statuses are fields.
const norm = s => (s || '').replace(/\s+/g, ' ').trim().toLowerCase()
const chapterNorm = norm(chapter)
let flagged = 0

for (const o of objects) {
  o.verdict = o.verdict || ''
  o.note    = o.note    || ''
  const span = norm(o.verbatim_span)
  const found = span.length > 10 && chapterNorm.includes(span)
  o.span_found_in_source = found                          // kept for compatibility
  o.span_status       = found ? 'verified' : 'not_found'  // stage 1 (automated)
  o.entailment_status = 'unverified'                      // stage 2 (review)
  o.mapping_status    = 'unverified'                      // stage 3 (review)
  o.span_hash = createHash('sha256').update(o.verbatim_span || '').digest('hex').slice(0, 16)
  // Parser provenance travels with every object into the seed step
  o.parser_name = PARSER.parser_name
  o.parser_version = PARSER.parser_version
  o.source_file = CHAPTER_PATH
  o.source_markdown_sha256 = SOURCE_SHA256
  if (!found) flagged++
}

writeFileSync(OUT_PATH, JSON.stringify(objects, null, 2))

// ── Report ─────────────────────────────────────────────────────────────────
console.log(`\n✅ ${objects.length} objects → ${OUT_PATH}\n`)
console.log('SUMMARY')
console.log('─'.repeat(60))
for (const o of objects) {
  const ok    = o.span_status === 'verified' ? '✓ span' : '✗ SPAN NOT FOUND'
  const warn  = o.fits_cleanly === false ? '  ⚠ review kind' : ''
  const ass   = (o.assassinates || 'none').padEnd(4)
  const kind  = (o.proposed_kind || '').padEnd(14)
  console.log(`  [${ass}] ${kind} ${ok}${warn}  ${o.temp_id}`)
}
console.log('─'.repeat(60))
console.log(`\n${flagged} object(s) failed span verification.`)
console.log('A missing span means the quote was not found in THIS parse — it may be')
console.log('a fabricated quote OR a parse artifact (tables/equations often mangle).')
console.log('Check each against the source PDF before deleting.')
console.log('Entailment and mapping are separate review passes — a found span does')
console.log('NOT prove the definition is faithful or the kind label is right.')
console.log('\nNEXT: Open knowledge/objects.json, fill "verdict" for each object:')
console.log('  FITS | CHANGE | RESERVE | FUNDAMENTAL\n')
