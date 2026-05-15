// lib/retrieval.ts
import { getSupabaseAdmin } from './supabase'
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
  topK = 8,
  threshold = 0.4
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

  const grouped = new Map<string, string[]>()
  for (const chunk of chunks) {
    if (!grouped.has(chunk.file_name)) grouped.set(chunk.file_name, [])
    grouped.get(chunk.file_name)!.push(chunk.content)
  }

  const parts: string[] = []
  for (const [fileName, contents] of grouped.entries()) {
    parts.push(`[Source: ${fileName}]\n${contents.join('\n\n')}`)
  }

  return parts.join('\n\n---\n\n')
}