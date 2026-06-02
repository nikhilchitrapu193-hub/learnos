// lib/embeddings.ts
// Uses Cohere Embed v4 (free, hosted, works on any cloud server)
// Falls back to Ollama nomic-embed-text if COHERE_API_KEY is not set (dev only)
//
// IMPORTANT - dimension must match your Supabase vector column:
//   Ollama nomic-embed-text = 768 dimensions
//   Cohere embed-v4.0       = 1536 dimensions (default, explicitly set below)
//
// Your Supabase match_project_chunks function must use vector(1536)

export const EMBEDDING_DIMENSION = process.env.COHERE_API_KEY ? 1536 : 768

// -- Cohere embedding ----------------------------------------------------------
async function embedWithCohere(texts: string[]): Promise<number[][]> {
  const apiKey = process.env.COHERE_API_KEY
  if (!apiKey) throw new Error('COHERE_API_KEY not set')

  const response = await fetch('https://api.cohere.com/v2/embed', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      texts,
      model: 'embed-v4.0',
      input_type: 'search_document',
      embedding_types: ['float'],
      output_dimension: 1536,  // explicit - Cohere default is 1536, don't leave it implicit
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`Cohere embedding error ${response.status}: ${err}`)
  }

  const data = await response.json()
  // Cohere v2 returns embeddings.float as array of arrays
  const embeddings = data.embeddings?.float
  if (!embeddings || !Array.isArray(embeddings)) {
    throw new Error('Cohere returned unexpected embedding format')
  }
  return embeddings
}

// -- Ollama embedding (local fallback) -----------------------------------------
async function embedWithOllama(text: string): Promise<number[]> {
  const baseUrl = process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434'
  const response = await fetch(`${baseUrl}/api/embeddings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'nomic-embed-text', prompt: text }),
  })
  if (!response.ok) throw new Error(`Ollama embedding error: ${response.status}`)
  const data = await response.json()
  return data.embedding as number[]
}

// -- Public API ----------------------------------------------------------------
export async function generateEmbedding(text: string): Promise<number[]> {
  if (process.env.COHERE_API_KEY) {
    const results = await embedWithCohere([text])
    return results[0]
  }
  // Fallback to Ollama for local dev
  console.warn('  COHERE_API_KEY not set - falling back to Ollama embeddings (local only)')
  return embedWithOllama(text)
}

export async function generateEmbeddingsBatch(texts: string[]): Promise<number[][]> {
  if (process.env.COHERE_API_KEY) {
    // Cohere supports batching natively - much faster than sequential Ollama calls
    // Process in batches of 96 (Cohere's max per request)
    // Cohere trial: 100K tokens/min limit
    // A 469-chunk PDF ~= 470K tokens total, so we must batch slowly
    // Each chunk ~250 tokens, batch of 20 = ~5K tokens, safe under limit
    const BATCH_SIZE = 20
    const DELAY_MS = 1500  // 1.5s between batches keeps us under rate limit
    const results: number[][] = []
    for (let i = 0; i < texts.length; i += BATCH_SIZE) {
      const batch = texts.slice(i, i + BATCH_SIZE)
      const embeddings = await embedWithCohere(batch)
      results.push(...embeddings)
      // Rate limit: pause between batches except after the last one
      if (i + BATCH_SIZE < texts.length) {
        await new Promise(resolve => setTimeout(resolve, DELAY_MS))
      }
    }
    return results
  }

  // Fallback: sequential Ollama calls
  console.warn('  COHERE_API_KEY not set - using Ollama for batch embeddings (slow, local only)')
  const results: number[][] = []
  for (const text of texts) {
    results.push(await embedWithOllama(text))
  }
  return results
}
