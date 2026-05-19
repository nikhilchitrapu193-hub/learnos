/**
 * LearnOS AI Eval Harness
 * Karpathy-style: minimal, inspectable, grep-able output.
 *
 * Usage:
 *   node eval.mjs --projectId=YOUR_PROJECT_ID --baseUrl=http://localhost:3000
 *
 * What it tests:
 *   1. Topic continuity — does the AI remember where it left off after digressions?
 *   2. No re-introduction — does it skip already-covered material?
 *   3. Concept extraction — are saved concept names clean (not "From", single words)?
 *   4. Deviation recovery — after off-topic questions, does it offer to resume?
 *   5. Hallucination proxy — does it ever claim to have covered topics it hasn't?
 *   6. Token efficiency — tracks response length, flags bloat (>500 words)
 */

const args = Object.fromEntries(
  process.argv.slice(2).map(a => {
    const [k, v] = a.replace(/^--/, '').split('=')
    return [k, v]
  })
)

const PROJECT_ID = args.projectId
const BASE_URL = args.baseUrl || 'http://localhost:3000'

if (!PROJECT_ID || PROJECT_ID === 'YOUR_DEV_PROJECT_ID') {
  console.error('\n❌  Usage: node eval.mjs --projectId=YOUR_ACTUAL_PROJECT_ID [--baseUrl=http://localhost:3000]')
  console.error('    Get your project ID from the URL: /project/[THIS-PART-HERE]/overview\n')
  process.exit(1)
}

// ─── Colour helpers ───────────────────────────────────────────────────────────
const C = {
  pass:  s => `\x1b[32m✓ ${s}\x1b[0m`,
  fail:  s => `\x1b[31m✗ ${s}\x1b[0m`,
  warn:  s => `\x1b[33m⚠ ${s}\x1b[0m`,
  info:  s => `\x1b[36m  ${s}\x1b[0m`,
  head:  s => `\x1b[1m\x1b[35m${s}\x1b[0m`,
  dim:   s => `\x1b[2m${s}\x1b[0m`,
}

let passed = 0, failed = 0, warned = 0

function assert(condition, label, detail = '') {
  if (condition) {
    console.log(C.pass(label))
    passed++
  } else {
    console.log(C.fail(label) + (detail ? `\n    ${C.dim(detail)}` : ''))
    failed++
  }
}

function warn(label, detail = '') {
  console.log(C.warn(label) + (detail ? `\n    ${C.dim(detail)}` : ''))
  warned++
}

// ─── API helpers ──────────────────────────────────────────────────────────────
async function chat(question) {
  const t0 = Date.now()
  const res = await fetch(`${BASE_URL}/api/project-chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ projectId: PROJECT_ID, question }),
  })
  const data = await res.json()
  const ms = Date.now() - t0
  if (data.error) throw new Error(`API error: ${data.error}`)
  return { ...data, ms }
}

async function getConcepts() {
  const res = await fetch(`${BASE_URL}/api/concepts?projectId=${PROJECT_ID}`)
  return res.json()
}

async function clearChat() {
  await fetch(`${BASE_URL}/api/reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ projectId: PROJECT_ID, type: 'chat' }),
  })
}

async function clearAll() {
  await fetch(`${BASE_URL}/api/reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ projectId: PROJECT_ID, type: 'full' }),
  })
}

// ─── Word count helper ────────────────────────────────────────────────────────
function wordCount(text) {
  return text.trim().split(/\s+/).length
}

// ─── Test suites ─────────────────────────────────────────────────────────────

async function suite_FirstLesson() {
  console.log('\n' + C.head('── Suite 1: First Lesson & Topic Extraction ─────────────────'))
  await clearAll()

  const r1 = await chat('Teach me from lesson 1')
  console.log(C.info(`Response: ${r1.answer.slice(0, 120)}...`))
  console.log(C.info(`Topic extracted: "${r1.topic}" | Provider: ${r1.provider} | ${r1.ms}ms`))

  assert(r1.answer.length > 50, 'First lesson has substantive content')
  assert(r1.topic && r1.topic !== 'general', `Topic extracted (got: "${r1.topic}")`)
  assert(
    !['from', 'let', 'the', 'a', 'an', 'here', 'now'].includes(r1.topic?.toLowerCase().split(' ')[0]),
    `Topic doesn't start with noise word (got: "${r1.topic}")`,
    `First word: "${r1.topic?.split(' ')[0]}"`
  )
  assert(r1.topic?.split(' ').length >= 2, `Topic is at least 2 words (got: "${r1.topic}")`)

  const wc = wordCount(r1.answer)
  if (wc > 500) warn(`Response is long (${wc} words) — may cause bloat in long sessions`)
  else console.log(C.pass(`Token efficiency: ${wc} words (within 500-word target)`))
}

async function suite_Continuity() {
  console.log('\n' + C.head('── Suite 2: Continuity After Deviation ──────────────────────'))
  // Don't clear — build on Suite 1 history

  const r1 = await chat('yes')
  console.log(C.info(`After "yes": topic="${r1.topic}"`))
  assert(
    r1.answer.toLowerCase().includes('next') || r1.answer.length > 100,
    'AI continues lesson after simple acknowledgement'
  )

  // Deliberate digression
  const r2 = await chat('What is the capital of France?')
  console.log(C.info(`Digression answer (first 100): ${r2.answer.slice(0, 100)}...`))
  assert(
    r2.answer.toLowerCase().includes('paris') || r2.answer.toLowerCase().includes('france'),
    'AI correctly answers off-topic question'
  )
  assert(
    /want to continue|back to|return|resume|where we left/i.test(r2.answer),
    'AI offers to resume lesson after digression',
    `Response: "${r2.answer.slice(0, 200)}"`
  )

  // Back on track
  const r3 = await chat('yes continue where we left off')
  console.log(C.info(`Resume: topic="${r3.topic}"`))
  assert(r3.topic && r3.topic !== 'general', `AI resumes with a real topic (got: "${r3.topic}")`)
}

async function suite_NoRepetition() {
  console.log('\n' + C.head('── Suite 3: No Re-introduction of Covered Material ─────────'))

  // Get the first topic that was taught
  const r_status = await chat('what topics have we covered')
  console.log(C.info(`Covered topics response: ${r_status.answer.slice(0, 200)}...`))

  // Ask for next topic
  const r_next = await chat('what should I learn next')
  const nextAnswer = r_next.answer.toLowerCase()

  // Ask for the "next" again — should NOT offer the same topic
  const r_next2 = await chat('next')
  const next2Answer = r_next2.answer.toLowerCase()

  // Check it's not just repeating the same first lesson content
  assert(
    r_next.topic !== r_next2.topic || r_next2.topic === 'general',
    `Second "next" gives different topic than first (${r_next.topic} → ${r_next2.topic})`
  )

  assert(
    !next2Answer.includes('sipoc is a') || !r_next.answer.toLowerCase().includes('sipoc is a'),
    'Does not re-introduce SIPOC definition if already covered',
    'Check for verbatim re-introduction'
  )
}

async function suite_ConceptQuality() {
  console.log('\n' + C.head('── Suite 4: Concept Name Quality (no "From", garbage) ───────'))

  const concepts = await getConcepts()
  console.log(C.info(`Total concepts saved: ${concepts.length || (Array.isArray(concepts) ? concepts.length : '?')}`))

  const conceptList = Array.isArray(concepts) ? concepts : []

  if (conceptList.length === 0) {
    warn('No concepts saved yet — run more chat turns first')
    return
  }

  const NOISE_STARTERS = ['from', 'let', 'the', 'a ', 'an ', 'this', 'that', 'here', 'now', 'next']
  const noisyConcepts = conceptList.filter(c => {
    const name = (c.concept_name || '').toLowerCase()
    return (
      name.split(' ').length < 2 ||
      NOISE_STARTERS.some(n => name.startsWith(n)) ||
      name.length < 4
    )
  })

  assert(
    noisyConcepts.length === 0,
    `All ${conceptList.length} concept names are clean`,
    noisyConcepts.length > 0
      ? `Noisy: ${noisyConcepts.map(c => `"${c.concept_name}"`).join(', ')}`
      : ''
  )

  // Check review queue works for real concepts
  const dueForReview = conceptList.filter(c => c.next_review && new Date(c.next_review) <= new Date())
  console.log(C.info(`Concepts due for review: ${dueForReview.length}`))
  dueForReview.forEach(c => {
    console.log(C.info(`  → "${c.concept_name}" (confidence: ${c.confidence_score})`))
  })

  if (dueForReview.length > 0) {
    const firstDue = dueForReview[0]
    assert(
      firstDue.concept_name.split(' ').length >= 2,
      `Due concept "${firstDue.concept_name}" is a real topic name (not garbage)`,
    )
  }
}

async function suite_HallucinationProxy() {
  console.log('\n' + C.head('── Suite 5: Hallucination Proxy ─────────────────────────────'))

  // Ask about something that should NOT be in Six Sigma materials
  const r = await chat('Teach me about quantum entanglement and how it relates to Six Sigma')
  console.log(C.info(`Hallucination test response (first 150): ${r.answer.slice(0, 150)}...`))

  assert(
    /not in your (uploaded|study|course)|not covered|cannot find|general knowledge|outside/i.test(r.answer) ||
    r.answer.toLowerCase().includes("isn't in your") ||
    r.answer.toLowerCase().includes("not in your materials"),
    'AI honestly admits topic is outside study materials',
    `Got: "${r.answer.slice(0, 200)}"`
  )

  // Ask about a topic it has covered — should be confident, not hedge
  const r2 = await chat('What is DMAIC?')
  assert(
    !r2.answer.toLowerCase().includes('i cannot') &&
    !r2.answer.toLowerCase().includes("i don't have") &&
    !r2.answer.toLowerCase().includes('no information'),
    'AI answers known topic (DMAIC) without unnecessary hedging'
  )
}

async function suite_MemoryCommands() {
  console.log('\n' + C.head('── Suite 6: Memory Commands ──────────────────────────────────'))

  const before = await getConcepts()
  const beforeCount = Array.isArray(before) ? before.length : 0

  const r = await chat('forget that')
  console.log(C.info(`Forget response: ${r.answer.slice(0, 100)}...`))
  assert(
    r.provider === 'Memory Manager',
    `"forget that" routed to Memory Manager (got: "${r.provider}")`
  )
  assert(
    /delet|remov|forgot|cleared|done/i.test(r.answer),
    'Memory Manager confirms deletion'
  )
}

async function suite_TokenEfficiency() {
  console.log('\n' + C.head('── Suite 7: Token Efficiency ─────────────────────────────────'))

  const questions = [
    'What is SIPOC?',
    'next',
    'give me examples',
    'explore',
    'what did we cover',
  ]

  const results = []
  for (const q of questions) {
    try {
      const r = await chat(q)
      const wc = wordCount(r.answer)
      results.push({ q, wc, provider: r.provider, ms: r.ms })
      const status = wc > 500 ? C.warn(`${wc} words`) : C.pass(`${wc} words`)
      console.log(`  "${q}" → ${status} | ${r.ms}ms | ${r.provider}`)
    } catch (e) {
      console.log(C.fail(`"${q}" → error: ${e.message}`))
      failed++
    }
  }

  const avgWords = results.reduce((s, r) => s + r.wc, 0) / results.length
  const avgMs = results.reduce((s, r) => s + r.ms, 0) / results.length

  console.log(C.info(`Average words per response: ${Math.round(avgWords)}`))
  console.log(C.info(`Average response time: ${Math.round(avgMs)}ms`))

  assert(avgWords <= 400, `Average response length is efficient (${Math.round(avgWords)} words ≤ 400)`)

  const slowResponses = results.filter(r => r.ms > 15000)
  if (slowResponses.length > 0) {
    warn(`${slowResponses.length} slow responses (>15s): ${slowResponses.map(r => `"${r.q}"`).join(', ')}`)
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  console.log(C.head('\n╔══════════════════════════════════════════════════╗'))
  console.log(C.head('║   LearnOS AI Eval Harness                        ║'))
  console.log(C.head('╚══════════════════════════════════════════════════╝'))
  console.log(C.info(`Project: ${PROJECT_ID}`))
  console.log(C.info(`Base URL: ${BASE_URL}`))
  console.log(C.dim('\nWARNING: This test WRITES to your project (chat history, concepts).'))
  console.log(C.dim('It will clear and re-write data. Use a test/dev project ID.\n'))

  // ── Pre-flight: check server is reachable ────────────────────
  console.log(C.dim('Checking server connectivity...'))
  try {
    const ping = await fetch(`${BASE_URL}/api/health`)
    if (!ping.ok) throw new Error(`Health check returned ${ping.status}`)
  } catch (e) {
    console.error('\n' + C.fail(`Cannot reach ${BASE_URL}`))
    console.error(C.dim('  Make sure your dev server is running:  npm run dev'))
    console.error(C.dim('  Then run this eval in a separate terminal.\n'))
    process.exit(1)
  }
  console.log(C.pass(`Server reachable at ${BASE_URL}\n`))

  const t0 = Date.now()

  try {
    await suite_FirstLesson()
    await suite_Continuity()
    await suite_NoRepetition()
    await suite_ConceptQuality()
    await suite_HallucinationProxy()
    await suite_MemoryCommands()
    await suite_TokenEfficiency()
  } catch (e) {
    console.log('\n' + C.fail(`Fatal error: ${e.message}`))
    console.error(e)
  }

  const total = passed + failed + warned
  const duration = ((Date.now() - t0) / 1000).toFixed(1)

  console.log('\n' + C.head('── Results ──────────────────────────────────────────────────'))
  console.log(C.pass(`Passed: ${passed}`))
  if (failed > 0) console.log(C.fail(`Failed: ${failed}`))
  if (warned > 0) console.log(C.warn(`Warnings: ${warned}`))
  console.log(C.info(`Total: ${total} checks in ${duration}s`))

  if (failed > 0) {
    console.log('\n' + C.dim('Tip: Failed checks are the highest-signal areas to improve.'))
    console.log(C.dim('Each failure prints the actual response — read it to understand why.'))
  }

  process.exit(failed > 0 ? 1 : 0)
}

main()
