// lib/embeddings.ts
// Primary:  Google Gemini gemini-embedding-001 (free, 1500 req/day, requested at 768 dims)
// Fallback: Ollama nomic-embed-text (local dev only)
//
// text-embedding-004 was shut down Jan 14 2026 - must use gemini-embedding-001
// gemini-embedding-001 default dims = 3072, but supports 768 via outputDimensionality
// We request 768 to match the existing Supabase pgvector(768) column - no SQL changes needed

export const EMBEDDING_DIMENSION = 768

async function withRetry<T>(
  fn: () => Promise<T>,
  maxAttempts = 4,
  baseDelayMs = 10000
): Promise<T> {
  let lastErr: Error = new Error('Unknown error')
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn()
    } catch (err: any) {
      lastErr = err
      const isTransient = err.message && (
        err.message.includes('429') ||
        err.message.includes('500') ||
        err.message.includes('503') ||
        err.message.includes('rate limit') ||
        err.message.includes('quota') ||
        err.message.includes('too many requests')
      )
      if (!isTransient || attempt === maxAttempts) throw err
      const delay = baseDelayMs * attempt
      console.log(`  Embedding retry ${attempt}/${maxAttempts - 1} - waiting ${delay / 1000}s...`)
      await new Promise(resolve => setTimeout(resolve, delay))
    }
  }
  throw lastErr
}

async function embedWithGemini(texts: string[]): Promise<number[][]> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error('GEMINI_API_KEY not set')

  const results: number[][] = []

  for (const text of texts) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'models/gemini-embedding-001',
          content: { parts: [{ text }] },
          outputDimensionality: 768,
        }),
      }
    )

    if (!response.ok) {
      const err = await response.text()
      throw new Error(`Gemini embedding error ${response.status}: ${err}`)
    }

    const data = await response.json()
    const embedding = data.embedding?.values
    if (!embedding || !Array.isArray(embedding)) {
      throw new Error('Gemini returned unexpected embedding format: ' + JSON.stringify(data))
    }
    results.push(embedding)
  }

  return results
}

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

function computeDelay(): number {
  return 350
}

function computeBatchSize(totalChunks: number): number {
  if (totalChunks <= 50)   return 20
  if (totalChunks <= 200)  return 15
  if (totalChunks <= 500)  return 10
  if (totalChunks <= 1000) return 7
  return 5
}

export async function generateEmbedding(text: string): Promise<number[]> {
  if (process.env.GEMINI_API_KEY) {
    const results = await withRetry(() => embedWithGemini([text]))
    return results[0]
  }
  console.warn('  GEMINI_API_KEY not set - falling back to Ollama (local only)')
  return embedWithOllama(text)
}

export async function generateEmbeddingsBatch(texts: string[]): Promise<number[][]> {
  if (!process.env.GEMINI_API_KEY) {
    console.warn('  GEMINI_API_KEY not set - using Ollama for batch embeddings (local only)')
    const results: number[][] = []
    for (const text of texts) {
      results.push(await embedWithOllama(text))
    }
    return results
  }

  const total = texts.length
  const BATCH_SIZE = computeBatchSize(total)
  const DELAY_MS = computeDelay()
  const estMins = ((total * DELAY_MS) / 60000).toFixed(1)

  console.log(`  Embedding ${total} chunks via Gemini gemini-embedding-001 | est. ${estMins} min`)

  const results: number[][] = []

  for (let i = 0; i < texts.length; i++) {
    const embedding = await withRetry(async () => {
      const res = await embedWithGemini([texts[i]])
      return res[0]
    })
    results.push(embedding)

    if ((i + 1) % BATCH_SIZE === 0) {
      console.log(`  Progress: ${i + 1}/${total} chunks embedded`)
    }

    if (i < texts.length - 1) {
      await new Promise(resolve => setTimeout(resolve, DELAY_MS))
    }
  }

  console.log(`  Done: ${results.length} chunks embedded via Gemini`)
  return results
}
