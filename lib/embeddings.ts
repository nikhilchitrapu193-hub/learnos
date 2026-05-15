// lib/embeddings.ts

const OLLAMA_BASE_URL = 'http://127.0.0.1:11434'
const EMBEDDING_MODEL = 'nomic-embed-text'
const EMBEDDING_DIMENSION = 768

export async function generateEmbedding(text: string): Promise<number[]> {
  const response = await fetch(`${OLLAMA_BASE_URL}/api/embeddings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: EMBEDDING_MODEL,
      prompt: text,
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    console.error('Ollama embedding error:', err)
    throw new Error(`Embedding API error: ${err}`)
  }

  const data = await response.json()
  return data.embedding as number[]
}

export async function generateEmbeddingsBatch(texts: string[]): Promise<number[][]> {
  const results: number[][] = []

  for (const text of texts) {
    const embedding = await generateEmbedding(text)
    results.push(embedding)
  }

  return results
}

export { EMBEDDING_DIMENSION }