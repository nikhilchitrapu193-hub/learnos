// lib/embeddings.ts
// Primary:  Google Gemini text-embedding-004 (free, 1500 req/day, 768 dims, no monthly cap)
// Fallback: Ollama nomic-embed-text (local dev only)
//
// Why Gemini over Cohere:
//   Cohere trial = 1000 calls/MONTH (burns out in 1-2 large PDF uploads)
//   Gemini free  = 1500 calls/DAY  = 45000/month, no credit card, already in your stack

export const EMBEDDING_DIMENSION = 768  // Gemini text-embedding-004 = 768 dims

// -- Retry with exponential backoff on transient errors -----------------------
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

// -- Google Gemini text-embedding-004 ----------------------------------------
// Free: 1500 requests/day, 768 dimensions, no credit card required
// Uses GEMINI_API_KEY which is already in your .env.local
async function embedWithGemini(texts: string[]): Promise<number[][]> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error('GEMINI_API_KEY not set')

  const results: number[][] = []

  for (const text of texts) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'models/text-embedding-004',
          content: { parts: [{ text }] },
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
      throw new Error('Gemini returned unexpected embedding format')
    }
    results.push(embedding)
  }

  return results
}

// -- Ollama fallback (local dev only) ----------------------------------------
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

// -- Compute safe delay between batches ---------------------------------------
// Gemini free tier: 1500 req/day = ~1 req/58s sustained, but bursts are fine
// Practical limit: ~5 req/sec before 429s
// Strategy: 1 text per API call (Gemini embedContent takes 1 text at a time)
// Batch "size" controls how many texts we send before pausing
// Target: 3 req/sec = 333ms between calls (safe with margin)
function computeDelay(): number {
  return 350  // ms between each individual Gemini embedding call
}

// Dynamic batch size based on total chunks (controls progress logging only)
function computeBatchSize(totalChunks: number): number {
  if (totalChunks <= 50)   return 20
  if (totalChunks <= 200)  return 15
  if (totalChunks <= 500)  return 10
  if (totalChunks <= 1000) return 7
  return 5
}

// -- Public API ---------------------------------------------------------------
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
  const numCalls = total  // 1 call per text for Gemini
  const estMins = ((numCalls * DELAY_MS) / 60000).toFixed(1)

  console.log(
    `  Embedding ${total} chunks via Gemini | ~${numCalls} API calls | est. ${estMins} min`
  )

  const results: number[][] = []

  for (let i = 0; i < texts.length; i++) {
    const embedding = await withRetry(async () => {
      const res = await embedWithGemini([texts[i]])
      return res[0]
    })
    results.push(embedding)

    // Progress log every BATCH_SIZE chunks
    if ((i + 1) % BATCH_SIZE === 0) {
      console.log(`  Progress: ${i + 1}/${total} chunks embedded`)
    }

    // Delay between calls to stay under rate limit
    if (i < texts.length - 1) {
      await new Promise(resolve => setTimeout(resolve, DELAY_MS))
    }
  }

  console.log(`  Done: ${results.length} chunks embedded via Gemini`)
  return results
}
