// lib/external-sources.ts
// Sprint 5: free, no-key educational content sources for grounded gap-filling.
// Replaces pure model-knowledge supplements with real sourced content.
//
// Sources (all free, no API key):
//   - Wikipedia REST API: definitions + context
//   - arXiv API: research-level depth for technical topics
//
// Both require a descriptive User-Agent (Wikipedia policy) and arXiv asks for
// a 3-second delay between calls. We fetch with timeouts so a slow source
// never blocks gap-filling.
import 'server-only'

export type ExternalSource = {
  title: string
  extract: string
  url: string
  provider: 'wikipedia' | 'arxiv'
}

const UA = 'LearnOS/1.0 (educational gap-filling; contact: support@learnos.app)'

// ── Wikipedia summary ────────────────────────────────────────────────────────
// GET /api/rest_v1/page/summary/{title} returns a plain-text extract.
export async function fetchWikipediaSummary(topic: string): Promise<ExternalSource | null> {
  try {
    const title = encodeURIComponent(topic.trim().replace(/\s+/g, '_'))
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${title}`,
      {
        headers: { 'User-Agent': UA, 'Api-User-Agent': UA },
        signal: AbortSignal.timeout(6000),
      }
    )
    if (!res.ok) return null
    const data = await res.json() as {
      type?: string
      title?: string
      extract?: string
      content_urls?: { desktop?: { page?: string } }
    }
    // Skip disambiguation pages and empty extracts
    if (data.type === 'disambiguation' || !data.extract || data.extract.length < 80) {
      return null
    }
    return {
      title: data.title ?? topic,
      extract: data.extract,
      url: data.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/${title}`,
      provider: 'wikipedia',
    }
  } catch {
    return null
  }
}

// ── arXiv abstract search ────────────────────────────────────────────────────
// Returns the most relevant paper's abstract for technical/research topics.
export async function fetchArxivAbstract(topic: string): Promise<ExternalSource | null> {
  try {
    const query = encodeURIComponent(`all:${topic}`)
    const res = await fetch(
      `https://export.arxiv.org/api/query?search_query=${query}&start=0&max_results=1`,
      {
        headers: { 'User-Agent': UA },
        signal: AbortSignal.timeout(8000),
      }
    )
    if (!res.ok) return null
    const xml = await res.text()

    // Minimal XML extraction (no parser dependency) for the first entry
    const entryMatch = xml.match(/<entry>([\s\S]*?)<\/entry>/)
    if (!entryMatch) return null
    const entry = entryMatch[1]

    const titleMatch = entry.match(/<title>([\s\S]*?)<\/title>/)
    const summaryMatch = entry.match(/<summary>([\s\S]*?)<\/summary>/)
    const idMatch = entry.match(/<id>([\s\S]*?)<\/id>/)

    const extract = summaryMatch?.[1]?.trim().replace(/\s+/g, ' ')
    if (!extract || extract.length < 100) return null

    return {
      title: titleMatch?.[1]?.trim().replace(/\s+/g, ' ') ?? topic,
      extract: extract.slice(0, 1500),
      url: idMatch?.[1]?.trim() ?? 'https://arxiv.org',
      provider: 'arxiv',
    }
  } catch {
    return null
  }
}

// ── Combined: best available source for a topic ──────────────────────────────
// Tries Wikipedia first (broad coverage), then arXiv for technical depth.
// Returns whichever responds with usable content, or null.
export async function fetchGroundingSource(
  topic: string,
  preferTechnical = false
): Promise<ExternalSource | null> {
  if (preferTechnical) {
    const arxiv = await fetchArxivAbstract(topic)
    if (arxiv) return arxiv
    return fetchWikipediaSummary(topic)
  }
  const wiki = await fetchWikipediaSummary(topic)
  if (wiki) return wiki
  return fetchArxivAbstract(topic)
}
