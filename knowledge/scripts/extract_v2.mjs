#!/usr/bin/env node
// knowledge/scripts/extract.mjs
// LearnOS Knowledge Genome — extraction script v2.
// Uses your existing provider cascade (SambaNova→Groq→Cerebras→Gemini→…)
// NO separate API key needed. Reads from knowledge/chapter.md,
// writes verdicts to knowledge/objects.json.
//
// HOW TO RUN
//   1) Ensure chapter.md exists: copy your Docling output here
//      cp knowledge/source_markdown/fegp107.md knowledge/chapter.md
//   2) Run from your repo root:
//      node knowledge/scripts/extract.mjs
//   3) Open knowledge/objects.json, fill "verdict" for each object.

import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'

const CHAPTER_PATH = 'knowledge/chapter.md'
const OUT_PATH     = 'knowledge/objects.json'

// ── Sanity checks ─────────────────────────────────────────────────────────
if (!existsSync(CHAPTER_PATH)) {
  console.error(`\n❌ ${CHAPTER_PATH} not found.`)
  console.error(`   Run: cp knowledge/source_markdown/<chapter>.md knowledge/chapter.md\n`)
  process.exit(1)
}

// Strip base64 image blobs — they bloat the prompt without adding value
const raw = readFileSync(CHAPTER_PATH, 'utf8')
const chapter = raw
  .replace(/!\[Image\]\(data:image\/[^)]+\)/g, '[IMAGE]')
  .replace(/\r\n/g, '\n')
  .trim()

if (chapter.length < 200) {
  console.error(`\n❌ Chapter too short after stripping images (${chapter.length} chars).`)
  console.error(`   Check your Docling output.\n`)
  process.exit(1)
}

console.log(`→ Chapter loaded: ${chapter.length.toLocaleString()} chars`)

// ── Strict extraction prompt ───────────────────────────────────────────────
const SYSTEM = `You are a curriculum extraction engine, NOT a teacher and NOT a generator.
You will be given the raw text of ONE NCERT textbook chapter.
Extract knowledge objects that are EXPLICITLY present in the text.

HARD RULES:
- Use ONLY the provided chapter text. Do NOT add facts from your own knowledge.
- Every object MUST include "verbatim_span": an EXACT quote (≤ 200 chars) copied
  verbatim from the chapter that justifies the object. No paraphrase.
- If a field is not stated in the text, set it to null. Never guess.
- Extract AT MOST 12 objects. Prefer the most pedagogically important ones.

For "proposed_kind", choose the MOST HONEST label from this list:
  concept | skill | principle | procedure | misconception | representation | cultural | UNCLEAR
- Use "UNCLEAR" when the object genuinely does not fit any single label.
- Use "misconception" when the chapter explicitly identifies a wrong mental model.
- Use "principle" for reasoning rules that are neither definitions nor procedures.
- Use "representation" for diagrams, number lines, fraction walls etc.
- Use "cultural" for historical or cultural context content.
- Flag "fits_cleanly": false whenever you used UNCLEAR or hesitated between kinds.

For "assassinates", tag the ONE assumption this object best stress-tests:
  A1 = concept-vs-skill two-way split is sufficient for all objects
  A2 = one concept identity independent of curriculum context
  A3 = pairwise from→to edges fully capture prerequisites (no AND-groups needed)
  A4 = a question maps cleanly to one or two concepts
  A5 = misconceptions are attributes on concepts, not standalone objects
  A6 = curriculum placement (grade) is metadata, not part of identity
  none = this object does not stress-test any assumption

Return ONLY a valid JSON array. No prose, no markdown fences, no explanation before or after.

Each object in the array must have exactly these fields:
{
  "temp_id": "obj_01",
  "verbatim_span": "exact quote from chapter ≤ 200 chars",
  "source_section": "section heading or null",
  "proposed_kind": "one of the kinds above",
  "definition": "one sentence or null",
  "fits_cleanly": true or false,
  "assassinates": "A1|A2|A3|A4|A5|A6|none",
  "verdict": "",
  "note": "one sentence about what this reveals"
}`

const USER = `CHAPTER TEXT:\n"""\n${chapter}\n"""\n\nReturn the JSON array now.`

// ── Provider cascade (mirrors lib/ai.ts order) ─────────────────────────────
async function tryProvider(name, url, apiKey, bodyFn) {
  if (!apiKey) return null
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify(bodyFn()),
      signal: AbortSignal.timeout(30000),
    })
    if (res.status === 429) { console.warn(`  ⚠ ${name} rate limited, skipping`); return null }
    if (!res.ok) { console.warn(`  ⚠ ${name} ${res.status}`); return null }
    const data = await res.json()
    const text = data.choices?.[0]?.message?.content || ''
    if (!text) { console.warn(`  ⚠ ${name} empty response`); return null }
    console.log(`  ✓ ${name} responded`)
    return text
  } catch (e) {
    console.warn(`  ⚠ ${name} failed: ${e.message}`)
    return null
  }
}

async function callCascade() {
  const messages = [
    { role: 'system', content: SYSTEM },
    { role: 'user',   content: USER   },
  ]

  const providers = [
    {
      name: 'SambaNova',
      url: 'https://api.sambanova.ai/v1/chat/completions',
      key: process.env.SAMBANOVA_API_KEY,
      body: () => ({ model: 'Meta-Llama-3.3-70B-Instruct', messages, temperature: 0, max_tokens: 4000 }),
    },
    {
      name: 'Groq',
      url: 'https://api.groq.com/openai/v1/chat/completions',
      key: process.env.GROQ_API_KEY,
      body: () => ({ model: 'llama-3.3-70b-versatile', messages, temperature: 0, max_tokens: 4000 }),
    },
    {
      name: 'Cerebras',
      url: 'https://api.cerebras.ai/v1/chat/completions',
      key: process.env.CEREBRAS_API_KEY,
      body: () => ({ model: 'gpt-oss-120b', messages, temperature: 0, max_tokens: 4000 }),
    },
    {
      name: 'OpenRouter',
      url: 'https://openrouter.ai/api/v1/chat/completions',
      key: process.env.OPENROUTER_API_KEY,
      body: () => ({ model: 'meta-llama/llama-3.3-70b-instruct:free', messages, temperature: 0, max_tokens: 4000 }),
    },
  ]

  for (const p of providers) {
    console.log(`→ Trying ${p.name}…`)
    const result = await tryProvider(p.name, p.url, p.key, p.body)
    if (result) return result
  }

  throw new Error('All providers failed. Check your .env.local keys.')
}

// ── Run ────────────────────────────────────────────────────────────────────
console.log('\n📖 Extracting knowledge objects…\n')

let rawResponse
try {
  rawResponse = await callCascade()
} catch (e) {
  console.error(`\n❌ ${e.message}\n`)
  process.exit(1)
}

// Parse JSON
let objects
try {
  const clean = rawResponse.replace(/```json|```/g, '').trim()
  objects = JSON.parse(clean)
  if (!Array.isArray(objects)) throw new Error('Response is not a JSON array')
} catch (e) {
  console.error('\n❌ Model did not return clean JSON.')
  writeFileSync('knowledge/_raw.txt', rawResponse)
  console.error('   Raw output saved to knowledge/_raw.txt — paste it to Rapa.\n')
  process.exit(1)
}

// ── Span verification (anti-hallucination) ─────────────────────────────────
const norm = s => (s || '').replace(/\s+/g, ' ').trim().toLowerCase()
const chapterNorm = norm(chapter)
let flagged = 0

for (const o of objects) {
  o.verdict = o.verdict || ''
  o.note    = o.note    || ''
  const span = norm(o.verbatim_span)
  o.span_found_in_source = span.length > 10 && chapterNorm.includes(span)
  o.span_hash = createHash('sha256').update(o.verbatim_span || '').digest('hex').slice(0, 16)
  if (!o.span_found_in_source) flagged++
}

writeFileSync(OUT_PATH, JSON.stringify(objects, null, 2))

// ── Report ─────────────────────────────────────────────────────────────────
console.log(`\n✅ Wrote ${objects.length} objects to ${OUT_PATH}\n`)
console.log('SUMMARY')
console.log('─'.repeat(60))
for (const o of objects) {
  const ok    = o.span_found_in_source ? '✓span' : '✗SPAN-NOT-FOUND'
  const clean = o.fits_cleanly === false ? '  ⚠ review kind' : ''
  const ass   = (o.assassinates || 'none').padEnd(4)
  const kind  = (o.proposed_kind || '').padEnd(14)
  console.log(`  [${ass}] ${kind} ${ok}${clean}  ${o.temp_id || ''}`)
}
console.log('─'.repeat(60))
console.log(`\n${flagged} span(s) NOT found in source → likely hallucinations, delete those objects.`)
console.log(`Objects with "⚠ review kind" → stress-test your schema assumptions.\n`)
console.log('NEXT STEPS:')
console.log('  1. Open knowledge/objects.json in Cursor')
console.log('  2. Fill "verdict" for each: FITS | CHANGE | RESERVE | FUNDAMENTAL')
console.log('  3. See EXTRACTION_SCHEMA.md for what each verdict means')
console.log('  4. Send filled objects.json back — migration SQL will be generated from it\n')
