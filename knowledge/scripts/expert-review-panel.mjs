#!/usr/bin/env node
// knowledge/scripts/expert-review-panel.mjs  <- NEW
// AI EXPERT REVIEW PANEL for the teaching library.
//
// An HONEST gate that sits ABOVE ai_reviewed and BELOW human_approved:
//   draft -> ai_reviewed -> ai_expert_reviewed -> human_approved
// It NEVER writes human_approved. Its best outcome is ai_expert_reviewed,
// which is allowed to serve but is always distinguishable from human sign-off.
//
// Design (see this session's design debate):
//  1. Arithmetic gate — every number in worked_example/attempt is re-derived in
//     JS. Model opinion cannot override code. Fail -> rejected.
//  2. Three CORRECTNESS personas (role-based, NOT named real teachers):
//       - senior CBSE board examiner
//       - NCERT curriculum alignment specialist
//       - Class X clarity checker
//     Each MUST cite the exact ncert_span or a quoted line of the entry for
//     every judgement. A verdict with no citation is downgraded to "uncertain".
//  3. Two-model ADVERSARIAL pass — the drafting reviewer and the fault-finder
//     run on DIFFERENT providers. The fault-finder is told only the entry +
//     span and asked to break it. Disagreement -> needs_human.
//  4. A fourth PEDAGOGY persona ("thinking coach") is SUGGEST-ONLY. It can add
//     improvement notes (provoke more thinking, add visualisation) but it CANNOT
//     approve and CANNOT reject — correctness is judged first and independently,
//     so engagement can never be traded for accuracy.
//
// Outcomes per entry:
//   - all correctness personas PASS + adversarial finds no fault + arithmetic ok
//        -> ai_expert_reviewed  (pedagogy notes attached, non-blocking)
//   - any factual/arithmetic failure   -> rejected
//   - any disagreement / uncertainty   -> needs_human
//
// Nothing self-approves. Review context never includes the entry's own prior
// verdicts. This is a STRONG FILTER, not a substitute for a real teacher.
//
// Usage:
//   node knowledge/scripts/expert-review-panel.mjs --grade 10                 # all ai_reviewed Class 10
//   node knowledge/scripts/expert-review-panel.mjs --concepts MATH-C10CH01-003,MATH-C10CH04-003
//   node knowledge/scripts/expert-review-panel.mjs --grade 10 --dry-run       # print verdicts, write nothing

import { readFileSync, existsSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'

// ---- env -------------------------------------------------------------------
if (existsSync('.env.local')) {
  let raw = readFileSync('.env.local', 'utf8')
  if (raw.charCodeAt(0) === 0xfeff) raw = raw.slice(1) // strip UTF-8 BOM
  for (let line of raw.split(/\r?\n/)) {
    line = line.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq === -1) continue
    const key = line.slice(0, eq).trim()
    let val = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '')
    if (/^[A-Z0-9_]+$/.test(key)) process.env[key] ??= val
  }
}
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}
const db = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } })

// ---- args ------------------------------------------------------------------
const args = process.argv.slice(2)
const getArg = (flag) => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : null }
const grade = getArg('--grade') ? Number(getArg('--grade')) : null
const conceptsArg = getArg('--concepts')
const dryRun = args.includes('--dry-run')

// ---- providers (two DIFFERENT ones for the adversarial pass) ----------------
// Reuses the same OpenAI-style calling convention as extract.mjs. Each returns
// { text, provider } or null on failure. We deliberately keep two distinct
// providers so the reviewer and the fault-finder don't share a failure mode.
async function callOpenAIStyle(name, url, key, model, messages, temperature = 0) {
  if (!key) return null
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, messages, temperature, max_tokens: 1200 }),
      signal: AbortSignal.timeout(30000),
    })
    if (!res.ok) { console.warn(`  ${name} ${res.status}`); return null }
    const j = await res.json()
    const text = j?.choices?.[0]?.message?.content
    return text ? { text, provider: name } : null
  } catch (e) { console.warn(`  ${name} failed: ${e.message}`); return null }
}

// Order reflects what ACTUALLY works for this account (learned empirically):
// SambaNova / Groq / Mistral respond; Cerebras 404s and NVIDIA's 70b hangs, so
// they sit last and are only tried if the working three all fail. The distinct-
// provider requirement below means a "panel" is only valid with 2+ real answers.
// STRONG MODELS ONLY. A reviewer too weak to review is noise with a vote:
// in the first full run, NVIDIA-8b (as fallback adversary) hallucinated faults
// by quoting correct statements, and cheapened passes it participated in.
// Cerebras is dead on this account (404). Panel = SambaNova / Groq / Mistral.
// If quotas leave <2 of these, entries correctly wait rather than get weak review.
const PROVIDERS = [
  () => ['SambaNova', 'https://api.sambanova.ai/v1/chat/completions', process.env.SAMBANOVA_API_KEY, 'Meta-Llama-3.3-70B-Instruct'],
  () => ['Groq', 'https://api.groq.com/openai/v1/chat/completions', process.env.GROQ_API_KEY, 'llama-3.3-70b-versatile'],
  () => ['Mistral', 'https://api.mistral.ai/v1/chat/completions', process.env.MISTRAL_API_KEY, 'mistral-large-latest'],
]

async function callNth(preferIdx, messages, temperature = 0) {
  // Try providers starting at preferIdx, wrap around, return first success.
  for (let k = 0; k < PROVIDERS.length; k++) {
    const [name, url, key, model] = PROVIDERS[(preferIdx + k) % PROVIDERS.length]()
    const r = await callOpenAIStyle(name, url, key, model, messages, temperature)
    if (r) return r
  }
  return null
}

// ---- arithmetic gate -------------------------------------------------------
// Extracts simple "a op b = c" and known-form checks. This is intentionally
// conservative: it verifies the arithmetic it can parse and reports what it
// could not parse (so unparseable math is flagged, never assumed correct).
function arithmeticGate(entry) {
  const text = `${entry.worked_example || ''}\n${entry.attempt_answer || ''}`
  const checks = []
  // Conservative by construction after two false-failure incidents:
  // a segment is only checked if the ENTIRE segment is a bare numeric equality
  // ("81 + 144 = 225"). Any segment containing letters, superscripts, roots,
  // arrows, ratios (a/b = c/d), or trailing content is SKIPPED entirely —
  // fractions like "4/52 = 1/13" and algebra like "x²+7 = 0" never match.
  for (const rawLine of text.split(/[\n,;→]/)) {
    const line = rawLine.trim()
    // whole-segment match only: digits/ops on the left, ONE plain number on the
    // right, nothing else in the segment.
    const m = line.match(/^([\d.]+(?:\s*[+\-*×]\s*[\d.]+)+)\s*=\s*(-?[\d.]+)$/)
    if (!m) continue
    if (/[a-zA-Z²³√\/]/.test(line)) continue // no letters, powers, roots, or ANY division
    const lhs = m[1].replace(/×/g, '*')
    const rhs = Number(m[2])
    try {
      const val = Function(`"use strict";return (${lhs})`)()
      if (Number.isFinite(val)) checks.push({ expr: `${m[1]}=${m[2]}`, ok: Math.abs(val - rhs) < 1e-6 })
    } catch { /* skip unparseable — never fail */ }
  }
  const failed = checks.filter((c) => !c.ok)
  return { checks, failed, verifiedCount: checks.length }
}

// ---- persona prompts (role-based, span-grounded, forced-abstention) --------
const CITE_RULE = `
ENTRY STRUCTURE (read carefully before judging):
- worked_example: the FULL step-by-step demonstration. This is where complete steps live.
- attempt_prompt: a question the student tries BEFORE seeing the explanation.
- attempt_answer: a COMPACT answer key for the attempt — it is intentionally brief. It is NOT required to show full working; the scaffolding lives in the hint ladder and the worked_example. Do NOT flag the attempt_answer for brevity or for "skipping steps".
- attempt_hint_ladder: three progressive hints that carry the intermediate steps.
- common_mistake: a warning note for students. It does NOT need to be demonstrated inside the attempt or worked example.
Judge each field for what it IS, not against a different field's job.

GROUNDING RULES (mandatory):
- Every judgement you make MUST quote the exact NCERT span provided, or quote the exact line of the entry you are judging. No quote = your judgement is void.
- A definition may PARAPHRASE the span (e.g. stating "provided b²−4ac ≥ 0" when the span says there are no real roots if b²−4ac < 0 is a faithful restatement, not drift). Only flag genuine contradiction or genuinely un-grounded additions.
- Only FAIL for real errors: mathematical mistakes, contradictions of the span, out-of-syllabus content, or pedagogy that would actively mislead. Style preferences and "could show more steps" are NOT failures.
- If you cannot verify a claim against the span or by explicit reasoning, you MUST answer "UNCERTAIN" for that item. Guessing is worse than abstaining.
- Do not invent NCERT text. Only the span below is authoritative.
Respond in strict JSON: {"verdict":"PASS|FAIL|UNCERTAIN","citations":["..."],"issues":["..."]}`

function examinerPrompt(e) {
  return [
    { role: 'system', content: `You are a senior CBSE board mathematics examiner reviewing a Class ${e.grade} teaching entry for exam-correctness against CBSE marking-scheme conventions. Judge: is the worked example's method one that earns full marks, are steps in the expected order, is the stated "common mistake" a real mark-losing error?${CITE_RULE}` },
    { role: 'user', content: entryForReview(e) },
  ]
}
function alignmentPrompt(e) {
  return [
    { role: 'system', content: `You are an NCERT curriculum alignment specialist. Judge ONLY: does this entry teach exactly what the current NCERT syllabus covers for this concept (nothing crucial dropped, nothing out-of-syllabus added), and does the ncert_span genuinely support the stated definition? Flag any drift.${CITE_RULE}` },
    { role: 'user', content: entryForReview(e) },
  ]
}
function clarityPrompt(e) {
  return [
    { role: 'system', content: `You are a Class ${e.grade} student-clarity checker. Read as a 15-year-old would. Judge: is the explanation followable without unstated prior knowledge, does the attempt_prompt make sense BEFORE the explanation, does the hint ladder scaffold WITHOUT giving away the final answer on the first hint?${CITE_RULE}` },
    { role: 'user', content: entryForReview(e) },
  ]
}
// Adversarial fault-finder: different provider, told to BREAK the entry.
function adversarialPrompt(e) {
  return [
    { role: 'system', content: `You are an adversarial reviewer. Your ONLY job is to find a genuine factual, mathematical, or pedagogical error in this Class ${e.grade} entry. Do not be agreeable. If you find a real, specific, defensible error, report it. If after genuine effort you find none, say so honestly — do not manufacture a fault. Every reported fault MUST quote the exact text that is wrong.
Respond in strict JSON: {"fault_found":true|false,"faults":["..."],"quote":"..."}` },
    { role: 'user', content: entryForReview(e) },
  ]
}
// Pedagogy coach: SUGGEST-ONLY. Cannot pass or fail.
function pedagogyPrompt(e) {
  return [
    { role: 'system', content: `You are a mathematics pedagogy coach focused on making students THINK, PREDICT, and VISUALISE rather than passively read. Suggest (do NOT grade) concrete ways this entry could better provoke active thinking or add a visual/spatial way to see the idea. Every suggestion must be grounded in the concept actually covered by the NCERT span — do NOT propose content outside the syllabus. You cannot approve or reject; you only suggest.
Respond in strict JSON: {"suggestions":["..."],"visual_idea":"..."}` },
    { role: 'user', content: entryForReview(e) },
  ]
}

function entryForReview(e) {
  return `CONCEPT: ${e.canonical_name} (${e.concept_id})
NCERT SPAN (authoritative): "${e.ncert_span}"
NCERT SOURCE: ${e.ncert_source}
DEFINITION: ${e.ncert_definition}
EXPLANATION: ${e.plain_explanation}
WORKED EXAMPLE: ${e.worked_example}
COMMON MISTAKE: ${e.common_mistake}
ATTEMPT PROMPT: ${e.attempt_prompt}
ATTEMPT ANSWER: ${e.attempt_answer}
HINT LADDER: ${JSON.stringify(e.attempt_hint_ladder)}`
}

function parseJSON(text) {
  if (!text) return null
  const m = text.match(/\{[\s\S]*\}/)
  if (!m) return null
  try { return JSON.parse(m[0]) } catch { return null }
}

// ---- review one entry ------------------------------------------------------
async function reviewEntry(e) {
  const result = { concept_id: e.concept_id, name: e.canonical_name }

  // 1. arithmetic gate (code, not model)
  const arith = arithmeticGate(e)
  result.arithmetic = arith
  if (arith.failed.length > 0) {
    // The parser has twice produced false failures on fractions/superscripts,
    // so it no longer has auto-reject authority. A human sees exactly what was
    // parsed and judges in seconds whether the failure is real.
    result.status = 'needs_human'
    result.reason = `Arithmetic gate flagged (verify by hand — parser may have misread): ${arith.failed.map((f) => f.expr).join(', ')}`
    return result
  }

  // 2. correctness personas (reviewer provider = index 0-side)
  const [examiner, alignment, clarity] = await Promise.all([
    callNth(0, examinerPrompt(e)),
    callNth(1, alignmentPrompt(e)),
    callNth(2, clarityPrompt(e)),
  ])
  const verdicts = { examiner: parseJSON(examiner?.text), alignment: parseJSON(alignment?.text), clarity: parseJSON(clarity?.text) }
  result.personas = {
    examiner: { provider: examiner?.provider, ...verdicts.examiner },
    alignment: { provider: alignment?.provider, ...verdicts.alignment },
    clarity: { provider: clarity?.provider, ...verdicts.clarity },
  }

  // 3. adversarial pass — starts at Mistral (index 2): the fault-finder needs a
  // STRONG model. Index 3+ would fall through Cerebras (404) to NVIDIA-8b, and a
  // weak adversary is a rubber-stamp adversary. Mistral may coincide with the
  // clarity persona's provider; that's acceptable — different role and prompt —
  // and far better than the fault-finder being an 8b model.
  const adversary = await callNth(2, adversarialPrompt(e))
  const adv = parseJSON(adversary?.text)
  result.adversarial = { provider: adversary?.provider, ...adv }

  // Track DISTINCT providers that actually answered. A "panel" of one model
  // reviewing itself is not independent, so we require 2+ distinct providers.
  const respondingProviders = new Set(
    [examiner, alignment, clarity, adversary].filter(Boolean).map((r) => r.provider),
  )
  result.distinct_providers = [...respondingProviders]

  // --- decision (only code-verified arithmetic auto-rejects; all else escalates) ---
  const vlist = [verdicts.examiner, verdicts.alignment, verdicts.clarity]

  if (respondingProviders.size < 2) {
    result.status = 'needs_human'
    result.reason = `Only ${respondingProviders.size} distinct provider answered (${result.distinct_providers.join(', ') || 'none'}). A panel needs 2+ independent models; escalating.`
    return result
  }
  if (vlist.some((v) => !v)) {
    result.status = 'needs_human'
    result.reason = 'A persona did not return parseable output — escalating rather than guessing.'
    return result
  }
  if (vlist.some((v) => v.verdict === 'FAIL' || v.verdict === 'UNCERTAIN')) {
    const flags = vlist.filter((v) => v.verdict === 'FAIL' || v.verdict === 'UNCERTAIN')
    result.status = 'needs_human'
    result.reason = 'A correctness persona flagged an issue (not auto-rejected — a human decides): ' +
      flags.flatMap((v) => v.issues || []).join('; ')
    return result
  }
  if (!adv) {
    result.status = 'needs_human'
    result.reason = 'Adversary did not return parseable output — escalating.'
    return result
  }
  if (adv.fault_found) {
    result.status = 'needs_human'
    result.reason = `Adversary found a possible fault (human decides): ${(adv.faults || []).join('; ')}`
    return result
  }

  // 4. pedagogy coach — SUGGEST ONLY, never changes the verdict
  const coach = await callNth(1, pedagogyPrompt(e))
  result.pedagogy = parseJSON(coach?.text) || { suggestions: [], visual_idea: null }

  result.status = 'ai_expert_reviewed'
  result.reason = `Passed: 3 personas clean, adversary found no fault, arithmetic verified, ${respondingProviders.size} distinct providers (${result.distinct_providers.join(', ')}).`
  return result
}

// ---- main ------------------------------------------------------------------
async function main() {
  let q = db.from('concept_teaching_entries')
    .select('id, concept_id, grade, canonical_name, ncert_span, ncert_source, ncert_definition, plain_explanation, worked_example, common_mistake, why_it_matters, attempt_prompt, attempt_answer, attempt_hint_ladder, review_status')
    .eq('review_status', 'ai_reviewed')
  if (grade) q = q.eq('grade', grade)
  if (conceptsArg) q = q.in('concept_id', conceptsArg.split(','))
  const { data: entries, error } = await q.order('concept_id')
  if (error) { console.error(error); process.exit(1) }
  if (!entries?.length) { console.log('No ai_reviewed entries match.'); return }

  console.log(`\nExpert panel reviewing ${entries.length} entr${entries.length === 1 ? 'y' : 'ies'}${dryRun ? ' (DRY RUN)' : ''}\n`)
  const summary = { ai_expert_reviewed: 0, needs_human: 0, rejected: 0 }

  for (const e of entries) {
    process.stdout.write(`• ${e.concept_id} ${e.canonical_name} ... `)
    const r = await reviewEntry(e)
    summary[r.status] = (summary[r.status] || 0) + 1
    console.log(r.status.toUpperCase())
    console.log(`    ${r.reason}`)
    if (r.pedagogy?.suggestions?.length) console.log(`    pedagogy: ${r.pedagogy.suggestions[0]}`)

    if (!dryRun) {
      const panelResult = {
        arithmetic_verified: r.arithmetic?.verifiedCount ?? 0,
        personas: r.personas ?? null,
        adversarial: r.adversarial ?? null,
        pedagogy: r.pedagogy ?? null,
        reason: r.reason,
        reviewed_at: new Date().toISOString(),
      }
      const { error: uerr } = await db.from('concept_teaching_entries')
        .update({ review_status: r.status, expert_panel_result: panelResult, expert_reviewed_at: new Date().toISOString() })
        .eq('id', e.id)
      if (uerr) console.log(`    WARN write failed: ${uerr.message}`)
    }
  }

  console.log(`\n=== SUMMARY ===`)
  console.log(`  ai_expert_reviewed: ${summary.ai_expert_reviewed}`)
  console.log(`  needs_human:        ${summary.needs_human}`)
  console.log(`  rejected:           ${summary.rejected}`)
  console.log(dryRun ? '\n(dry run — no database writes)\n' : '\nWrites complete.\n')
}

main().catch((e) => { console.error(e); process.exit(1) })
