/**
 * run-exam.mjs — LearnOS Genome Exam · Stage 2 (the exam itself)
 * ---------------------------------------------------------------------------
 * For each question in the bank:
 *   1. Look up the genome provenance for the mapped concept.
 *   2. Ask the SAME 6-provider cascade the product uses to answer the question,
 *      grounded ONLY in that provenance (this is the real "show its work" path).
 *   3. Grade the answer against the expected answer with a separate grader call.
 *   4. Record everything to Supabase `genome_exam_results` (one row per question).
 *
 * This tests the DEPLOYED intelligence: genome retrieval + cascade + grounding.
 * A wrong answer is diagnosable — provenance_hit=false means a KNOWLEDGE gap
 * (concept/span missing), provenance_hit=true but is_correct=false means a
 * REASONING gap (the model had the fact and still failed). That separation is
 * the whole point of Path C.
 *
 * Usage:
 *   node exam/run-exam.mjs --grade=10 --label=c10-baseline
 *   node exam/run-exam.mjs --grade=10 --tier=synthesis     # hardest tier only
 *   node exam/run-exam.mjs --grade=10 --limit=20 --dry     # no DB writes, print only
 *
 * Requires .env.local with provider key(s) + SUPABASE_SERVICE_ROLE_KEY.
 * Run from repo root.
 */
import fs from 'node:fs'
import path from 'node:path'
import url from 'node:url'
import crypto from 'node:crypto'

const __dirname = path.dirname(url.fileURLToPath(import.meta.url))
const REPO_ROOT = path.resolve(__dirname, '..')

// Windows-safe dynamic import (see build-question-bank.mjs): drive-letter paths
// must be converted to file:// URLs for Node's ESM loader.
const fileUrl = p => url.pathToFileURL(p).href

const args = Object.fromEntries(process.argv.slice(2).map(a => {
  const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]
}))
const GRADE = args.grade ? Number(args.grade) : null
const TIER  = args.tier || null
const LIMIT = args.limit ? Number(args.limit) : Infinity
const DRY   = !!args.dry
const LABEL = args.label || `c${GRADE ?? 'all'}-${new Date().toISOString().slice(0,10)}`

const dotenv = await import('dotenv'); dotenv.config({ path: path.join(REPO_ROOT, '.env.local') })
const chat = (await import(fileUrl(path.join(REPO_ROOT, 'lib', 'ai.ts')))).chat

const PROV = JSON.parse(fs.readFileSync(path.join(__dirname, 'provenance_by_concept.json'), 'utf8'))

function loadBank(grade) {
  const p = path.join(__dirname, 'question_bank', `mathematics_c${grade}.json`)
  if (!fs.existsSync(p)) { console.error(`No bank for class ${grade}. Run build-question-bank.mjs first.`); process.exit(1) }
  return JSON.parse(fs.readFileSync(p, 'utf8')).questions
}

function stripFences(s){ return s.replace(/^```json\s*/i,'').replace(/```$/,'').trim() }

// ── answer one question, grounded in genome provenance ───────────────────────
async function answerQuestion(q) {
  const claims = (PROV[q.concept_id] || []).filter(c =>
    c.verbatim_span && !c.verbatim_span.startsWith('[INFERRED'))
  const grounding = claims.length
    ? claims.map(c => `- "${c.verbatim_span}" (${c.source_document})`).join('\n')
    : '(no verbatim provenance available for this concept)'

  const msgs = [
    { role: 'system', content:
`You are LearnOS, an NCERT mathematics tutor. Answer the exam question correctly and concisely.
You are given verbatim source spans from the Knowledge Genome. Ground your reasoning in them where relevant.
End with a line "PROVENANCE: <the single span you relied on, verbatim>" or "PROVENANCE: none" if none applied.` },
    { role: 'user', content:
`GENOME PROVENANCE for the relevant concept:
${grounding}

EXAM QUESTION (${q.tier}):
${q.question_text}
${q.options ? '\nOPTIONS:\n' + q.options.join('\n') : ''}` }
  ]
  const t0 = Date.now()
  const { answer, provider } = await chat(msgs, {})
  const latency = Date.now() - t0

  const provLine = (answer.match(/PROVENANCE:\s*(.+)$/m)?.[1] || '').trim()
  const provenance_hit = !!provLine && provLine.toLowerCase() !== 'none' &&
    claims.some(c => provLine.includes(c.verbatim_span.slice(0, 20)))

  return { model_answer: answer, provider, latency, provenance_span: provenance_hit ? provLine : null, provenance_hit }
}

// ── grade the answer against the key ─────────────────────────────────────────
async function gradeAnswer(q, modelAnswer) {
  const msgs = [
    { role: 'system', content:
`You are a strict mathematics grader. Compare the STUDENT ANSWER to the EXPECTED ANSWER.
Award correct ONLY if the final result/claim matches (method may differ). Return ONLY JSON:
{"is_correct": true|false, "confidence": 0.0-1.0, "note": "one short reason"}` },
    { role: 'user', content:
`QUESTION: ${q.question_text}
EXPECTED ANSWER: ${q.expected_answer || '(none provided — judge mathematical correctness)'}
STUDENT ANSWER: ${modelAnswer}` }
  ]
  try {
    const { answer } = await chat(msgs, {})
    const g = JSON.parse(stripFences(answer))
    return { is_correct: !!g.is_correct, confidence: Number(g.confidence) || 0, note: g.note || '' }
  } catch { return { is_correct: null, confidence: 0, note: 'grader parse fail' } }
}

async function recordRow(sb, row) {
  if (DRY) return
  const { error } = await sb.from('genome_exam_results').insert(row)
  if (error) console.warn('  DB insert warn:', error.message)
}

async function main() {
  let sb = null
  if (!DRY) {
    const { createClient } = await import('@supabase/supabase-js')
    sb = createClient(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
  }
  const runId = crypto.randomUUID()
  const grades = GRADE ? [GRADE] : [6,7,8,9,10,11,12]
  console.log(`\nRUN ${runId}  label=${LABEL}  ${DRY ? '(DRY — no DB writes)' : ''}\n`)

  const tally = { total:0, correct:0, provHit:0, byTier:{} }

  for (const grade of grades) {
    let qs = loadBank(grade)
    if (TIER) qs = qs.filter(q => q.tier === TIER)
    qs = qs.slice(0, LIMIT)
    console.log(`── Class ${grade}: ${qs.length} questions ──`)

    for (const q of qs) {
      process.stdout.write(`  ${q.question_id} [${q.tier}] … `)
      let ans, grade_
      try {
        ans = await answerQuestion(q)
        grade_ = await gradeAnswer(q, ans.model_answer)
      } catch (e) {
        console.log(`✗ ${e.message}`)
        await recordRow(sb, { run_id:runId, run_label:LABEL, grade, chapter_ref:q.chapter_ref,
          concept_id:q.concept_id, question_id:q.question_id, tier:q.tier, source:q.source,
          question_text:q.question_text, expected_answer:q.expected_answer, error:String(e.message) })
        continue
      }

      tally.total++
      const T = (tally.byTier[q.tier] ||= { n:0, correct:0, provHit:0 }); T.n++
      if (grade_.is_correct) { tally.correct++; T.correct++ }
      if (ans.provenance_hit) { tally.provHit++; T.provHit++ }

      console.log(`${grade_.is_correct ? '✓' : '✗'}  prov=${ans.provenance_hit ? 'Y':'n'}  ${ans.provider}  ${ans.latency}ms  ${grade_.note}`)

      await recordRow(sb, {
        run_id:runId, run_label:LABEL, grade, chapter_ref:q.chapter_ref, concept_id:q.concept_id,
        question_id:q.question_id, tier:q.tier, source:q.source, question_text:q.question_text,
        expected_answer:q.expected_answer, model_answer:ans.model_answer, provider:ans.provider,
        is_correct:grade_.is_correct, grade_confidence:grade_.confidence,
        provenance_hit:ans.provenance_hit, provenance_span:ans.provenance_span, latency_ms:ans.latency,
      })
    }
  }

  // ── scorecard ──────────────────────────────────────────────────────────────
  const pct = (a,b) => b ? (100*a/b).toFixed(1)+'%' : '—'
  console.log(`\n═══ SCORECARD  run=${LABEL} ═══`)
  console.log(`Overall:   ${tally.correct}/${tally.total}  (${pct(tally.correct,tally.total)})`)
  console.log(`Provenance: ${tally.provHit}/${tally.total} cited a real genome span (${pct(tally.provHit,tally.total)})`)
  for (const [tier, T] of Object.entries(tally.byTier)) {
    console.log(`  ${tier.padEnd(12)} ${T.correct}/${T.n} correct (${pct(T.correct,T.n)}) · prov ${pct(T.provHit,T.n)}`)
  }
  if (!DRY) console.log(`\nRows in genome_exam_results where run_id='${runId}'.`)
  console.log('')
}

main().catch(e => { console.error(e); process.exit(1) })
