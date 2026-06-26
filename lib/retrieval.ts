// lib/retrieval.ts
// Sprint 2: reranking pipeline.
// Retrieve top-20 candidates, deduplicate overlapping chunks, rerank with
// Jina Reranker v2, return top-4 to the LLM.
// Token impact: ~65% reduction in context tokens vs old top-12.
// Quality impact: reranker score beats cosine similarity for long-tail queries.
// Fallback: if Jina rerank fails, returns top-4 by cosine similarity.
import 'server-only'
import { getSupabaseAdmin } from './supabase-admin'
import { generateEmbedding } from './embeddings'

export type RetrievedChunk = {
  id: string
  content: string
  file_name: string
  chunk_index: number
  similarity: number
  source_type?: string
  source_note?: string
}

// -- Noise detection ----------------------------------------------------------
export function isNoiseChunk(content: string): boolean {
  const text = (content || '').trim()
  if (text.length < 80) return true
  const dottedRuns = (text.match(/\.{5,}/g) || []).length
  if (dottedRuns >= 3) return true
  const lines = text.split('\n').filter(l => l.trim().length > 0)
  if (lines.length >= 3) {
    const tocLike = lines.filter(l => /\.{4,}\s*\d{1,4}\s*$/.test(l.trim())).length
    if (tocLike / lines.length > 0.5) return true
  }
  const words = text.split(/\s+/)
  const numberTokens = words.filter(w => /^\d+$/.test(w)).length
  if (words.length > 0 && numberTokens / words.length > 0.35) return true
  return false
}

function filterNoise(chunks: RetrievedChunk[], keepMin = 1): RetrievedChunk[] {
  const clean = chunks.filter(c => !isNoiseChunk(c.content))
  return clean.length >= keepMin ? clean : chunks
}

// -- Deduplication ------------------------------------------------------------
// 600-char chunks with overlap share leading bytes. Drop near-duplicates
// before sending to the reranker so it scores distinct content.
function deduplicateChunks(chunks: RetrievedChunk[]): RetrievedChunk[] {
  const seen = new Set<string>()
  return chunks.filter(c => {
    const key = c.content.trim().slice(0, 120)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

// -- Jina Reranker v2 ---------------------------------------------------------
// Same JINA_API_KEY as embeddings. No extra key needed.
// 8-second timeout so rerank never slows down a chat turn significantly.
async function rerankChunks(
  query: string,
  chunks: RetrievedChunk[],
  topN: number,
  jinaKey?: string
): Promise<RetrievedChunk[]> {
  const apiKey = jinaKey || process.env.JINA_API_KEY
  if (!apiKey || chunks.length === 0) return chunks.slice(0, topN)
  if (chunks.length <= topN) return chunks

  try {
    const res = await fetch('https://api.jina.ai/v1/rerank', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey,
      },
      body: JSON.stringify({
        model: 'jina-reranker-v2-base-multilingual',
        query,
        documents: chunks.map(c => c.content),
        top_n: topN,
      }),
      signal: AbortSignal.timeout(8000),
    })

    if (!res.ok) throw new Error('Jina rerank HTTP ' + res.status)

    const data = await res.json() as {
      results: Array<{ index: number; relevance_score: number }>
    }

    return data.results.map(r => ({
      ...chunks[r.index],
      similarity: r.relevance_score,
    }))
  } catch (err) {
    console.warn('[retrieval] Rerank failed, cosine fallback:', err instanceof Error ? err.message : err)
    return chunks.slice(0, topN)
  }
}

// -- Main retrieval -----------------------------------------------------------
export async function retrieveContext(
  projectId: string,
  query: string,
  topK = 20,
  threshold = 0.25,
  jinaKey?: string,
  finalN = 4
): Promise<RetrievedChunk[]> {
  const embedding = await generateEmbedding(query)
  const supabase = getSupabaseAdmin()

  const { data, error } = await supabase.rpc('match_project_chunks', {
    query_embedding: embedding,
    match_project_id: projectId,
    match_threshold: threshold,
    match_count: topK,
  })

  if (error) throw new Error('Retrieval error: ' + error.message)

  const candidates = filterNoise((data ?? []) as RetrievedChunk[])
  const deduped = deduplicateChunks(candidates)
  return rerankChunks(query, deduped, finalN, jinaKey)
}

// -- File context (unchanged) -------------------------------------------------
export async function retrieveFileContext(
  projectId: string,
  fileName: string,
  limit = 30
): Promise<RetrievedChunk[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('project_chunks')
    .select('id, content, file_name, chunk_index, source_type, source_note')
    .eq('project_id', projectId)
    .eq('file_name', fileName)
    .order('chunk_index', { ascending: true })
    .limit(limit)
  if (error) throw new Error('File retrieval error: ' + error.message)
  return (data ?? []).map(c => ({ ...c, similarity: 1.0 })) as RetrievedChunk[]
}

export async function getProjectFileNames(projectId: string): Promise<string[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('project_chunks')
    .select('file_name')
    .eq('project_id', projectId)
  if (error || !data) return []
  return Array.from(new Set(data.map(d => d.file_name)))
}

export async function retrieveStructuralContext(
  projectId: string
): Promise<RetrievedChunk[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('project_chunks')
    .select('id, content, file_name, chunk_index, source_type, source_note')
    .eq('project_id', projectId)
    .order('chunk_index', { ascending: true })
    .limit(60)
  if (error) throw new Error('Structural retrieval error: ' + error.message)
  return (data ?? []).map(c => ({ ...c, similarity: 1.0 })) as RetrievedChunk[]
}

// -- Format helpers (unchanged) -----------------------------------------------
export function formatContextForPrompt(chunks: RetrievedChunk[]): string {
  if (chunks.length === 0) return ''
  const uploads = chunks.filter(c => (c.source_type || 'upload') !== 'supplement')
  const supplements = chunks.filter(c => c.source_type === 'supplement')

  function groupByFile(list: RetrievedChunk[]): string {
    const sorted = [...list].sort((a, b) => {
      if (a.file_name !== b.file_name) return a.file_name.localeCompare(b.file_name)
      return a.chunk_index - b.chunk_index
    })
    const grouped = new Map<string, string[]>()
    for (const chunk of sorted) {
      if (!grouped.has(chunk.file_name)) grouped.set(chunk.file_name, [])
      grouped.get(chunk.file_name)!.push(chunk.content)
    }
    const parts: string[] = []
    for (const [fileName, contents] of grouped.entries()) {
      parts.push('[From: ' + fileName + ']\n' + contents.join('\n\n'))
    }
    return parts.join('\n\n---\n\n')
  }

  const sections: string[] = []
  if (uploads.length > 0) {
    sections.push('=== YOUR UPLOADED MATERIALS (primary, trusted source) ===\n' + groupByFile(uploads))
  }
  if (supplements.length > 0) {
    const supTopics = [...new Set(supplements.map(s => s.file_name.replace(/^supplement:/, '')))].join(', ')
    sections.push(
      '=== SUPPLEMENTAL NOTES (NOT from your uploads - generated to fill exam gaps: ' + supTopics + ') ===\n' +
      'When you teach from this section, you MUST tell the student it is supplemental and not from their materials.\n' +
      groupByFile(supplements)
    )
  }
  return sections.join('\n\n')
}

export function hasSupplementChunks(chunks: RetrievedChunk[]): boolean {
  return chunks.some(c => c.source_type === 'supplement')
}
