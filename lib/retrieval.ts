// lib/retrieval.ts
import { getSupabaseAdmin } from './supabase-admin'
import { generateEmbedding } from './embeddings'

export type RetrievedChunk = {
  id: string
  content: string
  file_name: string
  chunk_index: number
  similarity: number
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

  return (data ?? []) as RetrievedChunk[]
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
    .select('id, content, file_name, chunk_index')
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
    .select('id, content, file_name, chunk_index')
    .eq('project_id', projectId)
    .order('chunk_index', { ascending: true })
    .limit(60)

  if (error) throw new Error(`Structural retrieval error: ${error.message}`)

  return (data ?? []).map(c => ({ ...c, similarity: 1.0 })) as RetrievedChunk[]
}

export function formatContextForPrompt(chunks: RetrievedChunk[]): string {
  if (chunks.length === 0) return ''

  // Sort by chunk_index within each file for coherent reading order
  const sorted = [...chunks].sort((a, b) => {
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
