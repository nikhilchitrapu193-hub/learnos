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
