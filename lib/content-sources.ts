// lib/content-sources.ts
// P2.1 Content Source Router — expanded free educational sources.
//
// LEGAL ARCHITECTURE (fetch-and-ground-then-generate-original):
//   We fetch FACTS from these sources, the AI writes an ORIGINAL explanation,
//   and we show REFERENCES. We never store or reproduce verbatim third-party
//   full text. This is the same posture as ChatGPT/Perplexity/Claude and keeps
//   us inside fair use / fair dealing.
//
// Every source returns a normalized GroundingSource with license metadata so
// the router + attribution layer know exactly what may be shown/stored.
import 'server-only'

const UA = 'LearnOS/1.0 (educational; contact: support@learnos.app)'

export type LicenseCode = 'CC0' | 'CC-BY' | 'CC-BY-SA' | 'PD' | 'ARR' | 'UNKNOWN'

export type GroundingSource = {
  provider: 'wikipedia' | 'arxiv' | 'pubmed' | 'stackexchange' | 'gutenberg' | 'openalex'
  title: string
  extract: string          // facts to ground on — used transiently, not stored verbatim
  url: string
  authors?: string[]
  license: LicenseCode
  licenseUrl?: string
  commercialOk: boolean    // may we use this commercially (with attribution)?
}

// ── Wikipedia (CC BY-SA) ─────────────────────────────────────────────────────
export async function fetchWikipedia(topic: string): Promise<GroundingSource | null> {
  try {
    const title = encodeURIComponent(topic.trim().replace(/\s+/g, '_'))
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${title}`, {
      headers: { 'User-Agent': UA, 'Api-User-Agent': UA },
      signal: AbortSignal.timeout(6000),
    })
    if (!res.ok) return null
    const d = await res.json() as { type?: string; title?: string; extract?: string; content_urls?: { desktop?: { page?: string } } }
    if (d.type === 'disambiguation' || !d.extract || d.extract.length < 80) return null
    return {
      provider: 'wikipedia', title: d.title ?? topic, extract: d.extract,
      url: d.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/${title}`,
      license: 'CC-BY-SA', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', commercialOk: true,
    }
  } catch { return null }
}

// ── arXiv (metadata CC0; abstracts for grounding) ────────────────────────────
export async function fetchArxiv(topic: string): Promise<GroundingSource | null> {
  try {
    const q = encodeURIComponent(`all:${topic}`)
    const res = await fetch(`https://export.arxiv.org/api/query?search_query=${q}&start=0&max_results=1`, {
      headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return null
    const xml = await res.text()
    const entry = xml.match(/<entry>([\s\S]*?)<\/entry>/)?.[1]
    if (!entry) return null
    const title = entry.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim().replace(/\s+/g, ' ')
    const summary = entry.match(/<summary>([\s\S]*?)<\/summary>/)?.[1]?.trim().replace(/\s+/g, ' ')
    const id = entry.match(/<id>([\s\S]*?)<\/id>/)?.[1]?.trim()
    const authors = [...entry.matchAll(/<name>([\s\S]*?)<\/name>/g)].map(m => m[1].trim()).slice(0, 5)
    if (!summary || summary.length < 100) return null
    return {
      provider: 'arxiv', title: title ?? topic, extract: summary.slice(0, 1500),
      url: id ?? 'https://arxiv.org', authors,
      license: 'CC0', licenseUrl: 'https://arxiv.org/help/license', commercialOk: true,
    }
  } catch { return null }
}

// ── PubMed / PMC (medicine) — abstract via E-utilities ───────────────────────
export async function fetchPubmed(topic: string): Promise<GroundingSource | null> {
  try {
    const key = process.env.NCBI_API_KEY ? `&api_key=${process.env.NCBI_API_KEY}` : ''
    const term = encodeURIComponent(topic)
    // 1. search for the top PMID
    const searchRes = await fetch(
      `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${term}&retmax=1&retmode=json${key}`,
      { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(8000) }
    )
    if (!searchRes.ok) return null
    const searchData = await searchRes.json() as { esearchresult?: { idlist?: string[] } }
    const pmid = searchData.esearchresult?.idlist?.[0]
    if (!pmid) return null
    // 2. fetch the abstract
    const sumRes = await fetch(
      `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${pmid}&retmode=json${key}`,
      { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(8000) }
    )
    if (!sumRes.ok) return null
    const sumData = await sumRes.json() as { result?: Record<string, { title?: string; authors?: { name: string }[] }> }
    const rec = sumData.result?.[pmid]
    if (!rec?.title) return null
    return {
      provider: 'pubmed', title: rec.title,
      extract: rec.title,  // grounding on title + we cite the source; full abstract link-only
      url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
      authors: (rec.authors ?? []).map(a => a.name).slice(0, 5),
      license: 'ARR', licenseUrl: 'https://pubmed.ncbi.nlm.nih.gov/', commercialOk: false,
    }
  } catch { return null }
}

// ── Stack Exchange (CC BY-SA) — worked-example Q&A ───────────────────────────
export async function fetchStackExchange(topic: string, site = 'stackoverflow'): Promise<GroundingSource | null> {
  try {
    const q = encodeURIComponent(topic)
    const res = await fetch(
      `https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=relevance&q=${q}&site=${site}&filter=!nKzQUR3Egv&pagesize=1`,
      { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(8000) }
    )
    if (!res.ok) return null
    const d = await res.json() as { items?: { title?: string; link?: string; body_markdown?: string; owner?: { display_name?: string } }[] }
    const item = d.items?.[0]
    if (!item?.title) return null
    const extract = (item.body_markdown ?? item.title).slice(0, 1200)
    return {
      provider: 'stackexchange', title: item.title, extract,
      url: item.link ?? `https://${site}.com`,
      authors: item.owner?.display_name ? [item.owner.display_name] : [],
      license: 'CC-BY-SA', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', commercialOk: true,
    }
  } catch { return null }
}

// ── Project Gutenberg (public domain) via Gutendex — humanities/classics ─────
export async function fetchGutenberg(topic: string): Promise<GroundingSource | null> {
  try {
    const q = encodeURIComponent(topic)
    const res = await fetch(`https://gutendex.com/books?search=${q}&copyright=false`, {
      headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return null
    const d = await res.json() as { results?: { title?: string; authors?: { name: string }[]; id?: number }[] }
    const book = d.results?.[0]
    if (!book?.title) return null
    return {
      provider: 'gutenberg', title: book.title,
      extract: `${book.title} by ${(book.authors ?? []).map(a => a.name).join(', ')} — a public-domain work relevant to ${topic}.`,
      url: `https://www.gutenberg.org/ebooks/${book.id}`,
      authors: (book.authors ?? []).map(a => a.name),
      license: 'PD', licenseUrl: 'https://www.gutenberg.org/policy/permission.html', commercialOk: true,
    }
  } catch { return null }
}

// ── OpenAlex (CC0 metadata) — research depth ─────────────────────────────────
export async function fetchOpenAlex(topic: string): Promise<GroundingSource | null> {
  try {
    const key = process.env.OPENALEX_API_KEY ? `&api_key=${process.env.OPENALEX_API_KEY}` : ''
    const mailto = '&mailto=support@learnos.app'
    const q = encodeURIComponent(topic)
    const res = await fetch(`https://api.openalex.org/works?search=${q}&per-page=1${mailto}${key}`, {
      headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return null
    const d = await res.json() as { results?: { title?: string; doi?: string; abstract_inverted_index?: Record<string, number[]>; authorships?: { author?: { display_name?: string } }[] }[] }
    const work = d.results?.[0]
    if (!work?.title) return null
    // Reconstruct abstract from inverted index (OpenAlex quirk)
    let abstract = ''
    if (work.abstract_inverted_index) {
      const words: string[] = []
      for (const [word, positions] of Object.entries(work.abstract_inverted_index)) {
        for (const pos of positions) words[pos] = word
      }
      abstract = words.join(' ').slice(0, 1200)
    }
    return {
      provider: 'openalex', title: work.title, extract: abstract || work.title,
      url: work.doi ? `https://doi.org/${work.doi.replace('https://doi.org/', '')}` : 'https://openalex.org',
      authors: (work.authorships ?? []).map(a => a.author?.display_name ?? '').filter(Boolean).slice(0, 5),
      license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', commercialOk: true,
    }
  } catch { return null }
}
