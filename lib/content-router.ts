// lib/content-router.ts
// P2.1 Content Source Router.
// Classifies (subject, intent) and picks the right free sources, then produces
// an ORIGINAL grounded explanation with references (ChatGPT-style).
//
// Flow: classify → fetch facts from 1-3 best sources → AI writes original
// answer grounded in those facts → return answer + reference list.
import 'server-only'
import { chat, type UserKeys } from './ai'
import { classifySubject, classifyIntent, type Subject, type Intent } from './content-classify'
import { getSupabaseAdmin } from './supabase-admin'
import {
  fetchWikipedia, fetchArxiv, fetchPubmed, fetchStackExchange, fetchGutenberg, fetchOpenAlex,
  type GroundingSource,
} from './content-sources'

export { classifySubject, classifyIntent }
export type { Subject, Intent }

export type Reference = {
  provider: string
  title: string
  url: string
  authors?: string[]
  license: string
  licenseUrl?: string
}

export type GroundedAnswer = {
  answer: string
  references: Reference[]
  subject: Subject
  intent: Intent
}

// ── Source selection matrix: subject + intent → ordered fetchers ─────────────
type Fetcher = (topic: string) => Promise<GroundingSource | null>

function selectSources(subject: Subject, intent: Intent): Fetcher[] {
  // Research intent always prioritises scholarly sources
  if (intent === 'research') {
    if (subject === 'medicine') return [fetchPubmed, fetchOpenAlex, fetchWikipedia]
    if (subject === 'physics' || subject === 'cs' || subject === 'math') return [fetchArxiv, fetchOpenAlex, fetchWikipedia]
    return [fetchOpenAlex, fetchWikipedia]
  }
  // Worked examples: Stack Exchange shines for STEM
  if (intent === 'worked_example' && (subject === 'cs' || subject === 'math' || subject === 'physics' || subject === 'engineering')) {
    const site = subject === 'cs' ? 'stackoverflow' : subject === 'math' ? 'math' : subject === 'physics' ? 'physics' : 'engineering'
    return [(topic: string) => fetchStackExchange(topic, site), fetchWikipedia]
  }
  // Per-subject defaults
  switch (subject) {
    case 'medicine':   return [fetchPubmed, fetchWikipedia]
    case 'physics':    return [fetchWikipedia, fetchArxiv]
    case 'cs':         return [fetchWikipedia, (t: string) => fetchStackExchange(t, 'stackoverflow')]
    case 'math':       return [fetchWikipedia, (t: string) => fetchStackExchange(t, 'math')]
    case 'engineering':return [fetchWikipedia, fetchArxiv]
    case 'humanities': return [fetchWikipedia, fetchGutenberg]
    case 'law':        return [fetchWikipedia, fetchOpenAlex]
    case 'business':   return [fetchWikipedia, fetchOpenAlex]
    default:           return [fetchWikipedia]
  }
}

// ── Fetch grounding facts (tries selected sources, collects up to `max`) ──────
async function gatherSources(topic: string, subject: Subject, intent: Intent, max = 3): Promise<GroundingSource[]> {
  const fetchers = selectSources(subject, intent)
  const found: GroundingSource[] = []
  for (const fetcher of fetchers) {
    if (found.length >= max) break
    try {
      const src = await fetcher(topic)
      if (src) found.push(src)
    } catch { /* skip failed source */ }
  }
  return found
}

// ── Main: produce a grounded, original answer with references ─────────────────
export async function generateGroundedAnswer(
  topic: string,
  userKeys: UserKeys = {},
  opts: { subject?: Subject; intent?: Intent } = {}
): Promise<GroundedAnswer> {
  const subject = opts.subject ?? classifySubject(topic)
  const intent = opts.intent ?? classifyIntent(topic)

  const sources = await gatherSources(topic, subject, intent)

  // Build a grounding context from the facts (used transiently, never stored verbatim)
  const groundingBlock = sources.length > 0
    ? sources.map((s, i) => `[Source ${i + 1} — ${s.provider}] ${s.title}\n${s.extract.slice(0, 700)}`).join('\n\n')
    : ''

  const prompt = groundingBlock
    ? `You are an expert tutor. Using the reference material below as your factual basis, write an ORIGINAL, clear explanation of "${topic}" in your own words. Do NOT copy sentences verbatim from the references — synthesise and rewrite. Be accurate and pedagogically clear. Aim for a focused explanation a student can learn from.

REFERENCE MATERIAL (facts to ground on, do not copy verbatim):
${groundingBlock}

Write the explanation now:`
    : `You are an expert tutor. Write a clear, original explanation of "${topic}" that a student can learn from. Be accurate and pedagogically clear.`

  let answer = ''
  try {
    const result = await chat([{ role: 'user', content: prompt }], userKeys)
    answer = result.answer.trim()
  } catch {
    answer = `I couldn't generate a grounded explanation for "${topic}" right now. Please try again.`
  }

  const references: Reference[] = sources.map(s => ({
    provider: s.provider, title: s.title, url: s.url,
    authors: s.authors, license: s.license, licenseUrl: s.licenseUrl,
  }))

  return { answer, references, subject, intent }
}

// ── Persist source metadata + our generated explanation (attribution trail) ──
// Stores ONLY metadata + our own text — never verbatim third-party content.
export async function saveGroundedExplanation(params: {
  projectId: string
  topic: string
  result: GroundedAnswer
  model?: string
}): Promise<void> {
  try {
    const supabase = getSupabaseAdmin()

    // Upsert each source's metadata, collect ids
    const sourceIds: string[] = []
    for (const ref of params.result.references) {
      const { data } = await supabase
        .from('content_sources')
        .upsert({
          source_system: ref.provider,
          external_id: ref.url,
          title: ref.title,
          authors: ref.authors ?? [],
          license_code: ref.license,
          license_url: ref.licenseUrl ?? null,
          commercial_ok: ['CC0', 'CC-BY', 'CC-BY-SA', 'PD'].includes(ref.license),
          derivatives_ok: ['CC0', 'CC-BY', 'CC-BY-SA', 'PD'].includes(ref.license),
          share_alike: ref.license === 'CC-BY-SA',
          canonical_url: ref.url,
        }, { onConflict: 'source_system,external_id' })
        .select('id')
        .maybeSingle()
      if (data?.id) sourceIds.push(data.id)
    }

    const queryHash = `${params.topic.toLowerCase().trim()}::${params.result.subject}::${params.result.intent}`
    await supabase.from('grounded_explanations').insert({
      project_id: params.projectId,
      query_hash: queryHash,
      subject: params.result.subject,
      intent: params.result.intent,
      body: params.result.answer,
      source_ids: sourceIds,
      model: params.model ?? null,
    })
  } catch {
    // Non-fatal — attribution persistence must never break the answer
  }
}
