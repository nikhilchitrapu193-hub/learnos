#!/usr/bin/env node
// knowledge/scripts/extract.mjs  ← REPLACE (v3)
// Extracts knowledge OBJECTS + EDGES from one chapter in a single pass.
// Usage:
//   node knowledge/scripts/extract.mjs <chapter.md> <SUBJECT> <GRADE> <CHAPTER_CODE>
// Example:
//   node knowledge/scripts/extract.mjs knowledge/source_markdown/fegp108.md mathematics 6 MATH-C6CH8
// Output: knowledge/extracted/<CHAPTER_CODE>.json  (objects + edges + metadata)

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'

// ── Args ──────────────────────────────────────────────────────────────────
const [,, chapterPath, subject, gradeStr, chapterCode] = process.argv
if (!chapterPath || !subject || !gradeStr || !chapterCode) {
  console.error('\nUsage: node knowledge/scripts/extract.mjs <chapter.md> <subject> <grade> <CHAPTER_CODE>')
  console.error('Example: node knowledge/scripts/extract.mjs knowledge/source_markdown/fegp108.md mathematics 6 MATH-C6CH8\n')
  process.exit(1)
}
const grade = parseInt(gradeStr, 10)

// ── Load .env.local ───────────────────────────────────────────────────────
if (existsSync('.env.local')) {
  for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/)
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
}

if (!existsSync(chapterPath)) { console.error(`\n❌ ${chapterPath} not found\n`); process.exit(1) }
const raw = readFileSync(chapterPath, 'utf8')
const chapter = raw.replace(/!\[Image\]\(data:image\/[^)]{0,500000}\)/g, '[IMAGE]').replace(/\r\n/g, '\n').trim()
if (chapter.length < 200) { console.error(`\n❌ Chapter too short (${chapter.length} chars)\n`); process.exit(1) }
console.log(`\n📖 ${chapterPath} — ${chapter.length.toLocaleString()} chars — ${subject} grade ${grade} [${chapterCode}]`)

// ── Prompt: objects AND edges in one pass ─────────────────────────────────
const SYSTEM = `You are a curriculum extraction engine, NOT a teacher, NOT a generator.
Extract knowledge objects AND relationships EXPLICITLY present in the given textbook chapter.

HARD RULES:
- Use ONLY the chapter text. Never add outside knowledge.
- Every object MUST include "verbatim_span": an EXACT quote (≤200 chars) copied verbatim from the chapter.
- Null for anything not stated. Never guess.
- AT MOST 15 objects, the most pedagogically important.

"kind" — the most honest label:
  concept | skill | principle | procedure | misconception | representation | cultural | agent | taxonomy | UNCLEAR
- misconception = chapter explicitly identifies a wrong mental model
- principle = a reasoning rule (not a definition, not a procedure)
- representation = number line, map, diagram, model
- cultural = historical/cultural context
- agent = a role or person-type (e.g. scientist)
Set "fits_cleanly": false if you hesitated.

"edges" — relationships between YOUR extracted objects only (use temp_ids):
  relationship: prerequisite | sequential | has_component | is_type_of | leads_to
  tier: EXPLICIT (text states it) | CURRICULUM_INFERRED (order implies it)
  and_group: string key if MULTIPLE prerequisites are required TOGETHER for the same target, else null

Return ONLY valid JSON (no fences, no prose) with this exact shape:
{
  "objects": [
    { "temp_id": "obj_01", "canonical_name": "...", "aliases": ["..."],
      "kind": "...", "verbatim_span": "...", "source_section": "...",
      "definition": "one sentence or null", "difficulty": "easy|medium|hard",
      "bloom_level": "remember|understand|apply|analyse|evaluate|create",
      "fits_cleanly": true }
  ],
  "edges": [
    { "from": "obj_01", "to": "obj_02", "relationship": "prerequisite",
      "tier": "EXPLICIT", "and_group": null }
  ]
}`

const USER = `CHAPTER TEXT:\n"""\n${chapter}\n"""\n\nReturn the JSON now.`
const messages = [{ role: 'system', content: SYSTEM }, { role: 'user', content: USER }]

// ── Cascade ───────────────────────────────────────────────────────────────
async function tryOpenAIStyle(name, url, key, model) {
  if (!key) { console.log(`  ○ ${name} — no key`); return null }
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, messages, temperature: 0, max_tokens: 6000 }),
      signal: AbortSignal.timeout(60000),
    })
    if (!res.ok) { console.warn(`  ⚠ ${name} ${res.status}`); return null }
    const data = await res.json()
    const text = data.choices?.[0]?.message?.content?.trim() || ''
    if (text) { console.log(`  ✓ ${name}`); return text }
    return null
  } catch (e) { console.warn(`  ⚠ ${name}: ${e.message}`); return null }
}

async function callCascade() {
  const r1 = await tryOpenAIStyle('SambaNova','https://api.sambanova.ai/v1/chat/completions',process.env.SAMBANOVA_API_KEY,'Meta-Llama-3.3-70B-Instruct'); if (r1) return r1
  const r2 = await tryOpenAIStyle('Groq','https://api.groq.com/openai/v1/chat/completions',process.env.GROQ_API_KEY,'llama-3.3-70b-versatile'); if (r2) return r2
  const r3 = await tryOpenAIStyle('Cerebras','https://api.cerebras.ai/v1/chat/completions',process.env.CEREBRAS_API_KEY,'gpt-oss-120b'); if (r3) return r3
  if (process.env.GEMINI_API_KEY) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: USER }] }], systemInstruction: { parts: [{ text: SYSTEM }] }, generationConfig: { temperature: 0, maxOutputTokens: 6000 } }),
        signal: AbortSignal.timeout(45000),
      })
      if (res.ok) {
        const data = await res.json()
        const t = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || ''
        if (t) { console.log('  ✓ Gemini'); return t }
      } else console.warn(`  ⚠ Gemini ${res.status}`)
    } catch (e) { console.warn(`  ⚠ Gemini: ${e.message}`) }
  }
  const r5 = await tryOpenAIStyle('OpenRouter','https://openrouter.ai/api/v1/chat/completions',process.env.OPENROUTER_API_KEY,'meta-llama/llama-3.3-70b-instruct:free'); if (r5) return r5
  throw new Error('All providers failed')
}

// ── Run ───────────────────────────────────────────────────────────────────
console.log('\n🔍 Extracting objects + edges…')
let rawResp
try { rawResp = await callCascade() } catch (e) { console.error(`\n❌ ${e.message}\n`); process.exit(1) }

let out
try {
  out = JSON.parse(rawResp.replace(/```json|```/g, '').trim())
  if (!Array.isArray(out.objects)) throw new Error('missing objects[]')
  if (!Array.isArray(out.edges)) out.edges = []
} catch (e) {
  mkdirSync('knowledge/extracted', { recursive: true })
  writeFileSync('knowledge/_raw.txt', rawResp)
  console.error('\n❌ Bad JSON — saved to knowledge/_raw.txt\n')
  process.exit(1)
}

// ── Span verification + concept_id assignment ─────────────────────────────
const norm = s => (s || '').replace(/\s+/g, ' ').trim().toLowerCase()
const hay = norm(chapter)
let flagged = 0, idx = 0

for (const o of out.objects) {
  idx++
  o.concept_id = `${chapterCode}-${String(idx).padStart(3, '0')}`
  o.verdict = ''
  const span = norm(o.verbatim_span)
  o.span_found_in_source = span.length > 10 && hay.includes(span)
  o.span_hash = createHash('sha256').update(o.verbatim_span || '').digest('hex').slice(0, 16)
  if (!o.span_found_in_source) flagged++
}

// Validate edges reference real temp_ids
const validIds = new Set(out.objects.map(o => o.temp_id))
out.edges = out.edges.filter(e => validIds.has(e.from) && validIds.has(e.to))

const result = {
  meta: { chapterCode, subject, grade, curriculum: 'NCERT',
          source_document: chapterPath.split('/').pop().replace('.md',''),
          extracted_at: new Date().toISOString(), extractor_version: 'extract.mjs@v3' },
  objects: out.objects,
  edges: out.edges,
}

mkdirSync('knowledge/extracted', { recursive: true })
const outPath = `knowledge/extracted/${chapterCode}.json`
writeFileSync(outPath, JSON.stringify(result, null, 2))

// ── Report ────────────────────────────────────────────────────────────────
console.log(`\n✅ ${out.objects.length} objects, ${out.edges.length} edges → ${outPath}\n`)
for (const o of out.objects) {
  const ok = o.span_found_in_source ? '✓' : '✗ HALLUCINATION'
  const w = o.fits_cleanly === false ? ' ⚠' : ''
  console.log(`  ${(o.kind||'').padEnd(14)} ${ok}${w}  ${o.canonical_name}`)
}
console.log(`\n${flagged} hallucination(s) — delete those objects from the JSON.`)
console.log(`REVIEW the file (spans + edges), then seed with:`)
console.log(`  node knowledge/scripts/seed-generic.mjs ${outPath}\n`)
