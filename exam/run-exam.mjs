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
// Throttle: ms to wait between questions, to stay under free-tier per-minute /
// per-day limits so a full run actually finishes. Each question = 2 model calls
// (answer + grade). Default 3500ms ≈ ~17 questions/min. Raise if you keep hitting caps.
const THROTTLE = args.throttle ? Number(args.throttle) : 3500
// Teaching mode: also score HOW the answer teaches (step-by-step, explains why,
// grade-appropriate, anticipates misconception, book-grounded), not just correctness.
const TEACH = args.teach !== 'false'  // on by default; --teach=false to skip

const sleep = ms => new Promise(r => setTimeout(r, ms))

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

  const gradeNum = String(q.chapter_ref || '').match(/C(\d+)CH/)?.[1] || '?'
  const msgs = [
    { role: 'system', content:
`You are LearnOS, an NCERT mathematics tutor teaching a Class ${gradeNum} student in a classroom.
Answer the question the way a good teacher would explain it so the student UNDERSTANDS — not just the final result:
- Work the problem step by step; do not merely state the answer.
- Explain WHY at each step, in language a Class ${gradeNum} student can follow.
- Where students commonly go wrong, point out the mistake and how to avoid it.
- Ground every factual claim in the NCERT verbatim spans provided; if you add anything beyond them, mark it "(general knowledge, not in NCERT)".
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

// ── grade TEACHING quality (separate from correctness) ───────────────────────
// Scores HOW the answer teaches, on 5 classroom-teacher dimensions.
async function gradeTeaching(q, modelAnswer) {
  const gradeNum = String(q.chapter_ref || '').match(/C(\d+)CH/)?.[1] || '?'
  const msgs = [
    { role: 'system', content:
`You evaluate how well a maths answer TEACHES a Class ${gradeNum} student — separate from whether it is correct.
Judge these five dimensions, each true/false:
- step_by_step: works the problem in visible steps rather than only stating the result
- explains_why: gives the reasoning/justification behind steps, not just what to do
- grade_appropriate: language and depth suit a Class ${gradeNum} student (not too advanced, not too shallow)
- anticipates_error: points out a common mistake or misconception and how to avoid it
- book_grounded: ties the explanation to NCERT content / cites the provided span
Return ONLY JSON:
{"step_by_step":bool,"explains_why":bool,"grade_appropriate":bool,"anticipates_error":bool,"book_grounded":bool,"note":"one short reason"}` },
    { role: 'user', content:
`QUESTION (Class ${gradeNum}, ${q.tier}): ${q.question_text}
ANSWER TO EVALUATE:
${modelAnswer}` }
  ]
  try {
    const { answer } = await chat(msgs, {})
    const g = JSON.parse(stripFences(answer))
    const flags = {
      t_step_by_step: !!g.step_by_step,
      t_explains_why: !!g.explains_why,
      t_grade_appropriate: !!g.grade_appropriate,
      t_anticipates_error: !!g.anticipates_error,
      t_book_grounded: !!g.book_grounded,
    }
    const teaching_score = Object.values(flags).filter(Boolean).length
    return { ...flags, teaching_score, teaching_note: g.note || '' }
  } catch {
    return { t_step_by_step:null, t_explains_why:null, t_grade_appropriate:null,
             t_anticipates_error:null, t_book_grounded:null, teaching_score:null,
             teaching_note:'teaching-grader parse fail' }
  }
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

  const tally = { total:0, correct:0, provHit:0, teachSum:0, teachN:0, byTier:{} }

  for (const grade of grades) {
    let qs = loadBank(grade)
    if (TIER) qs = qs.filter(q => q.tier === TIER)
    qs = qs.slice(0, LIMIT)
    console.log(`── Class ${grade}: ${qs.length} questions ──`)

    for (const q of qs) {
      process.stdout.write(`  ${q.question_id} [${q.tier}] … `)
      let ans, grade_, teach_ = {}
      try {
        ans = await answerQuestion(q)
        grade_ = await gradeAnswer(q, ans.model_answer)
        if (TEACH) teach_ = await gradeTeaching(q, ans.model_answer)
      } catch (e) {
        console.log(`✗ ${e.message}`)
        await recordRow(sb, { run_id:runId, run_label:LABEL, grade, chapter_ref:q.chapter_ref,
          concept_id:q.concept_id, question_id:q.question_id, tier:q.tier, source:q.source,
          question_text:q.question_text, expected_answer:q.expected_answer, error:String(e.message) })
        await sleep(THROTTLE)
        continue
      }

      tally.total++
      const T = (tally.byTier[q.tier] ||= { n:0, correct:0, provHit:0, teachSum:0, teachN:0 }); T.n++
      if (grade_.is_correct) { tally.correct++; T.correct++ }
      if (ans.provenance_hit) { tally.provHit++; T.provHit++ }
      if (TEACH && typeof teach_.teaching_score === 'number') {
        tally.teachSum += teach_.teaching_score; tally.teachN++
        T.teachSum += teach_.teaching_score; T.teachN++
      }

      const teachStr = TEACH && typeof teach_.teaching_score === 'number' ? ` teach=${teach_.teaching_score}/5` : ''
      console.log(`${grade_.is_correct ? '✓' : '✗'}  prov=${ans.provenance_hit ? 'Y':'n'}${teachStr}  ${ans.provider}  ${ans.latency}ms  ${grade_.note}`)

      await recordRow(sb, {
        run_id:runId, run_label:LABEL, grade, chapter_ref:q.chapter_ref, concept_id:q.concept_id,
        question_id:q.question_id, tier:q.tier, source:q.source, question_text:q.question_text,
        expected_answer:q.expected_answer, model_answer:ans.model_answer, provider:ans.provider,
        is_correct:grade_.is_correct, grade_confidence:grade_.confidence,
        provenance_hit:ans.provenance_hit, provenance_span:ans.provenance_span, latency_ms:ans.latency,
        ...teach_,
      })

      await sleep(THROTTLE)
    }
  }

  // ── scorecard ──────────────────────────────────────────────────────────────
  const pct = (a,b) => b ? (100*a/b).toFixed(1)+'%' : '—'
  const avg = (s,n) => n ? (s/n).toFixed(2)+'/5' : '—'
  console.log(`\n═══ SCORECARD  run=${LABEL} ═══`)
  console.log(`Overall:    ${tally.correct}/${tally.total}  (${pct(tally.correct,tally.total)})`)
  console.log(`Provenance: ${tally.provHit}/${tally.total} cited a real genome span (${pct(tally.provHit,tally.total)})`)
  if (TEACH) console.log(`Teaching:   avg ${avg(tally.teachSum,tally.teachN)} across ${tally.teachN} graded`)
  for (const [tier, T] of Object.entries(tally.byTier)) {
    const t = TEACH ? ` · teach ${avg(T.teachSum,T.teachN)}` : ''
    console.log(`  ${tier.padEnd(12)} ${T.correct}/${T.n} correct (${pct(T.correct,T.n)}) · prov ${pct(T.provHit,T.n)}${t}`)
  }
  if (!DRY) console.log(`\nRows in genome_exam_results where run_id='${runId}'.`)
  console.log('')
}

main().catch(e => { console.error(e); process.exit(1) })
