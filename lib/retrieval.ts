// lib/retrieval.ts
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


// -- Noise detection -----------------------------------------------------------
// Table-of-contents chunks (dotted leaders + page numbers) match topic-name
// queries strongly but contain no teaching content. They dilute retrieval, so
// we drop them when substantive chunks are available. We NEVER drop everything:
// if filtering would empty the result, we keep the originals.
export function isNoiseChunk(content: string): boolean {
  const text = (content || '').trim()
  if (text.length < 80) return true

  // Count dotted-leader runs ("......") - the signature of a TOC line.
  const dottedRuns = (text.match(/\.{5,}/g) || []).length
  if (dottedRuns >= 3) return true

  // Lines that are mostly "Heading ....... 42" page references.
  const lines = text.split('\n').filter(l => l.trim().length > 0)
  if (lines.length >= 3) {
    const tocLike = lines.filter(l => /\.{4,}\s*\d{1,4}\s*$/.test(l.trim())).length
    if (tocLike / lines.length > 0.5) return true
  }

  // Almost no sentence structure (few periods that end sentences) + many numbers
  // is characteristic of an index/page list rather than prose.
  const words = text.split(/\s+/)
  const numberTokens = words.filter(w => /^\d+$/.test(w)).length
  if (words.length > 0 && numberTokens / words.length > 0.35) return true

  return false
}

// Drop noise chunks but keep at least `keepMin` real chunks. If filtering would
// remove everything, return the original list unchanged (fail-safe).
function filterNoise(chunks: RetrievedChunk[], keepMin = 1): RetrievedChunk[] {
  const clean = chunks.filter(c => !isNoiseChunk(c.content))
  if (clean.length >= keepMin) return clean
  return chunks
}

export async function retrieveContext(
  projectId: string,
  query: string,
  topK = 12,
  threshold = 0.3
): Promise<RetrievedChunk[]> {
  const embedding = await generateEmbedding(query)
  const supabase = getSupabaseAdmin()

  const { data, error } = await supabase.rpc('match_project_chunks', {
    query_embedding: embedding,
    match_project_id: projectId,
    match_threshold: threshold,
    match_count: topK,
  })

  if (error) throw new Error(`Retrieval error: ${error.message}`)

  return filterNoise((data ?? []) as RetrievedChunk[])
}

// For "what's in [filename]" type queries - retrieve chunks from a SPECIFIC file
// by file_name, ordered by chunk_index, regardless of semantic similarity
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

  if (error) throw new Error(`File retrieval error: ${error.message}`)

  return (data ?? []).map(c => ({ ...c, similarity: 1.0 })) as RetrievedChunk[]
}

// Get list of all distinct file names uploaded for this project
export async function getProjectFileNames(projectId: string): Promise<string[]> {
  const supabase = getSupabaseAdmin()

  const { data, error } = await supabase
    .from('project_chunks')
    .select('file_name')
    .eq('project_id', projectId)

  if (error || !data) return []

  return Array.from(new Set(data.map(d => d.file_name)))
}

// For broad structural queries (list all topics, table of contents, full overview)
// fetch more chunks with a lower threshold so the full document structure is visible
export async function retrieveStructuralContext(
  projectId: string
): Promise<RetrievedChunk[]> {
  const supabase = getSupabaseAdmin()

  // Fetch the first 60 chunks by index - these contain the TOC and chapter headers
  const { data, error } = await supabase
    .from('project_chunks')
    .select('id, content, file_name, chunk_index, source_type, source_note')
    .eq('project_id', projectId)
    .order('chunk_index', { ascending: true })
    .limit(60)

  if (error) throw new Error(`Structural retrieval error: ${error.message}`)

  return (data ?? []).map(c => ({ ...c, similarity: 1.0 })) as RetrievedChunk[]
}

export function formatContextForPrompt(chunks: RetrievedChunk[]): string {
  if (chunks.length === 0) return ''

  // Separate user-uploaded chunks from AI-supplemented (gap-fill) chunks so the
  // tutor can treat them differently and show a "supplemented" badge.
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
      parts.push(`[From: ${fileName}]\n${contents.join('\n\n')}`)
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
      `=== SUPPLEMENTAL NOTES (NOT from your uploads - generated to fill exam gaps: ${supTopics}) ===\n` +
      'When you teach from this section, you MUST tell the student it is supplemental and not from their materials.\n' +
      groupByFile(supplements)
    )
  }
  return sections.join('\n\n')
}

// True if any of the retrieved chunks are AI-supplemented (for the source badge).
export function hasSupplementChunks(chunks: RetrievedChunk[]): boolean {
  return chunks.some(c => c.source_type === 'supplement')
}
