/**
 * build-question-bank.mjs  — LearnOS Genome Exam · Stage 1 (question bank)
 * ---------------------------------------------------------------------------
 * Turns the NCERT Exemplar corpus (exam/exemplar_text/*.txt) into a structured,
 * three-tier question bank mapped to genome chapters, with answer keys.
 *
 * Tiers:
 *   recall       — definition / provenance ("state / define / which is true")
 *   application  — multi-step procedure ("solve / compute / prove")
 *   synthesis    — cross-chapter / prerequisite-chain traps (JEE-Advanced style)
 *
 * Sources per question are tagged: exemplar | genome_derived | cbse_pattern | jee_pattern
 *
 * WHY a generator (not a hand parser): the 100+ exemplar PDFs are heterogeneous
 * (MCQ-heavy for C6/9/10/11/12, free-response for the NEP C7/C8 books). Rather
 * than brittle regex per file, we hand each chapter's exemplar text to the SAME
 * AI cascade the product uses and ask it to STRUCTURE (not invent) questions,
 * preferring verbatim exemplar questions and only authoring genome/pattern items
 * to fill a tier that the exemplar leaves thin. Every authored item is tagged so
 * you can filter to exemplar-only if you want a pure "real paper" run.
 *
 * Usage:
 *   node exam/build-question-bank.mjs                 # all classes
 *   node exam/build-question-bank.mjs --grade=10      # one class
 *   node exam/build-question-bank.mjs --grade=10 --perChapter=6   # cap Qs/chapter
 *   node exam/build-question-bank.mjs --exemplarOnly  # skip authored fill
 *
 * Output: exam/question_bank/mathematics_c{grade}.json
 *
 * Requires: .env.local with at least one provider key (same cascade as runtime).
 * Run from repo root so that `@/lib/ai` resolves via the tsx/register path below.
 */

import fs from 'node:fs'
import path from 'node:path'
import url from 'node:url'

const __dirname = path.dirname(url.fileURLToPath(import.meta.url))
const REPO_ROOT = path.resolve(__dirname, '..')

// Windows-safe dynamic import: Node's ESM loader rejects raw drive-letter paths
// (C:\...); it requires a file:// URL. Use this for every local .ts/.mjs import.
const fileUrl = p => url.pathToFileURL(p).href

// ── args ────────────────────────────────────────────────────────────────────
const args = Object.fromEntries(process.argv.slice(2).map(a => {
  const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]
}))
const ONLY_GRADE   = args.grade ? Number(args.grade) : null
const PER_CHAPTER  = args.perChapter ? Number(args.perChapter) : 9   // 3 per tier
const EXEMPLAR_ONLY = !!args.exemplarOnly

// ── load env + the real cascade ──────────────────────────────────────────────
// We import the compiled lib via tsx. The runner script (run-exam.sh) sets this
// up; here we lazy-import so `--help`-style dry inspection doesn't need keys.
async function loadChat() {
  const dotenv = await import('dotenv')
  dotenv.config({ path: path.join(REPO_ROOT, '.env.local') })
  const ai = await import(fileUrl(path.join(REPO_ROOT, 'lib', 'ai.ts')))
  return ai.chat
}

const EXEMPLAR_DIR = path.join(__dirname, 'exemplar_text')
const OUT_DIR      = path.join(__dirname, 'question_bank')
fs.mkdirSync(OUT_DIR, { recursive: true })

// ── exemplar file → grade mapping (NCERT doc-code prefixes) ──────────────────
// feep=6, gemp=7, heep=8, ieep=9, jeep=10, keep=11, leep=12
const PREFIX_GRADE = { feep: 6, gemp: 7, gegp: 7, heep: 8, ieep: 9, jeep: 10, keep: 11, leep: 12 }

function gradeOfFile(fname) {
  const m = fname.match(/c(\d+)_/)
  if (m) return Number(m[1])
  for (const [pre, g] of Object.entries(PREFIX_GRADE)) if (fname.includes(pre)) return g
  return null
}

// ── the structuring prompt ───────────────────────────────────────────────────
function buildPrompt(grade, chapterRef, conceptList, exemplarText, answerText) {
  const conceptsBlock = conceptList
    .map(c => `- ${c.concept_id} · ${c.canonical_name} (${c.kind})`).join('\n')

  return [
    {
      role: 'system',
      content:
`You are a CBSE/NCERT senior examiner building the HARDEST possible mathematics exam for Class ${grade}.
You STRUCTURE questions from provided NCERT Exemplar text; you do NOT invent facts.
Prefer verbatim Exemplar questions. Only author a question to fill a tier the Exemplar leaves thin,
and when you do, tag its source honestly.

Return ONLY valid JSON, no prose, no markdown fences. Schema:
{
 "questions": [
   {
     "question_id": "C${grade}CH<n>-<tier>-<seq>",
     "chapter_ref": "${chapterRef}",
     "concept_id": "<best-matching id from the concept list, or null>",
     "tier": "recall" | "application" | "synthesis",
     "source": "exemplar" | "genome_derived" | "cbse_pattern" | "jee_pattern",
     "question_text": "...",
     "options": ["A ...","B ...","C ...","D ..."] | null,
     "expected_answer": "the correct answer, worked briefly; use the answer key if present"
   }
 ]
}

Rules:
- recall: definition / statement / "which is true" — tests whether the genome holds the fact.
- application: multi-step compute/prove — tests procedure.
- synthesis: combine THIS chapter with a prerequisite from an EARLIER chapter/class; the
  hardest tier. Author these as jee_pattern if no exemplar synthesis item exists.
- Map each question to the closest concept_id when possible (null if genuinely none).
- Keep at most ${PER_CHAPTER} questions total, balanced across the three tiers.
${EXEMPLAR_ONLY ? '- EXEMPLAR-ONLY MODE: use only source="exemplar"; do not author fill items.' : ''}`
    },
    {
      role: 'user',
      content:
`CHAPTER: ${chapterRef} (Class ${grade})

GENOME CONCEPTS IN THIS CHAPTER:
${conceptsBlock || '(none loaded)'}

NCERT EXEMPLAR TEXT (questions to structure — may be truncated):
"""
${exemplarText.slice(0, 14000)}
"""
${answerText ? `ANSWER KEY EXCERPT:\n"""\n${answerText.slice(0, 6000)}\n"""` : ''}`
    }
  ]
}

// ── genome concepts per chapter (read from a pre-dumped file) ────────────────
// concepts_by_chapter.json is produced by dump-genome.mjs so this script needs
// no DB access (keeps it runnable offline / in CI).
function loadConcepts() {
  const p = path.join(__dirname, 'concepts_by_chapter.json')
  if (!fs.existsSync(p)) {
    console.error(`\nMissing ${p}. Run:  node exam/dump-genome.mjs  first.\n`)
    process.exit(1)
  }
  return JSON.parse(fs.readFileSync(p, 'utf8'))  // { "MATH-C10CH01": [ {concept_id,canonical_name,kind}, ... ] }
}

function stripFences(s) { return s.replace(/^```json\s*/i, '').replace(/```$/,'').trim() }

async function main() {
  const chat = await loadChat()
  const byChapter = loadConcepts()

  // group exemplar files by grade
  const files = fs.readdirSync(EXEMPLAR_DIR).filter(f => f.endsWith('.txt') && !f.startsWith('_'))
  const answerKeys = {}  // grade -> concatenated answer text
  for (const f of files) {
    if (/_(an|.*an)\.txt$/.test(f) || f.includes('2an') || f.includes('1an')) {
      const g = gradeOfFile(f)
      answerKeys[g] = (answerKeys[g] || '') + '\n' + fs.readFileSync(path.join(EXEMPLAR_DIR, f), 'utf8')
    }
  }

  const grades = ONLY_GRADE ? [ONLY_GRADE] : [6,7,8,9,10,11,12]

  for (const grade of grades) {
    const chapters = Object.keys(byChapter)
      .filter(ch => ch.startsWith(`MATH-C${grade}CH`))
      .sort()
    if (chapters.length === 0) { console.log(`Class ${grade}: no chapters in genome, skipping`); continue }

    const bank = []
    const gradeExemplarText = files
      .filter(f => gradeOfFile(f) === grade && !f.includes('an'))
      .map(f => fs.readFileSync(path.join(EXEMPLAR_DIR, f), 'utf8'))
      .join('\n\n')

    for (const chapterRef of chapters) {
      const n = chapterRef.match(/CH0?(\d+)$/)?.[1]
      const concepts = byChapter[chapterRef] || []
      // Heuristic slice of the grade exemplar text near this chapter's concepts,
      // so the model sees relevant questions without the whole book.
      const anchor = concepts[0]?.canonical_name || `Chapter ${n}`
      const idx = gradeExemplarText.toLowerCase().indexOf(anchor.toLowerCase())
      const slice = idx >= 0
        ? gradeExemplarText.slice(Math.max(0, idx - 2000), idx + 12000)
        : gradeExemplarText.slice(0, 14000)

      process.stdout.write(`  ${chapterRef} … `)
      try {
        const msgs = buildPrompt(grade, chapterRef, concepts, slice, answerKeys[grade])
        const { answer, provider } = await chat(msgs, {})
        let parsed
        try { parsed = JSON.parse(stripFences(answer)) }
        catch { console.log(`⚠ parse fail (${provider})`); continue }
        const qs = (parsed.questions || []).slice(0, PER_CHAPTER)
        bank.push(...qs)
        console.log(`${qs.length} Qs (${provider})`)
      } catch (e) {
        console.log(`✗ ${e.message}`)
      }
    }

    const outPath = path.join(OUT_DIR, `mathematics_c${grade}.json`)
    fs.writeFileSync(outPath, JSON.stringify({ grade, generated_at: new Date().toISOString(), count: bank.length, questions: bank }, null, 2))
    console.log(`Class ${grade}: ${bank.length} questions → ${path.relative(REPO_ROOT, outPath)}\n`)
  }
}

main().catch(e => { console.error(e); process.exit(1) })
