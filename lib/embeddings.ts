// lib/embeddings.ts
// Uses Cohere Embed v4 (free, hosted, works on any cloud server)
// Falls back to Ollama nomic-embed-text if COHERE_API_KEY is not set (dev only)
//
// Rate limiting: fully dynamic based on actual chunk count.
// Math: each chunk = 800 chars / 4 = ~200 tokens
// Cohere trial limit = 100K tokens/min
// Target: stay under 60K tokens/min (40% safety margin)
// Formula: delay = (batchSize * 200 / 60000) * 60 * 1000 ms

export const EMBEDDING_DIMENSION = process.env.COHERE_API_KEY ? 1536 : 768

// Exponential backoff retry on 429
async function withRetry<T>(
  fn: () => Promise<T>,
  maxAttempts = 5,
  baseDelayMs = 20000
): Promise<T> {
  let lastErr: Error = new Error('Unknown error')
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn()
    } catch (err: any) {
      lastErr = err
      const is429 = err.message && (
        err.message.includes('429') ||
        err.message.includes('rate limit') ||
        err.message.includes('too many requests')
      )
      if (!is429 || attempt === maxAttempts) throw err
      const delay = baseDelayMs * attempt  // 20s, 40s, 60s, 80s
      console.log(`  Cohere 429 - waiting ${delay / 1000}s (attempt ${attempt}/${maxAttempts - 1})...`)
      await new Promise(resolve => setTimeout(resolve, delay))
    }
  }
  throw lastErr
}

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
      output_dimension: 1536,
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`Cohere embedding error ${response.status}: ${err}`)
  }

  const data = await response.json()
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

// Compute the minimum delay (ms) needed between batches to stay
// under the target token rate, regardless of PDF size.
//
// targetTokensPerMin = 60000 (60% of Cohere's 100K trial limit)
// tokensPerChunk     = 200   (800 chars / 4 chars per token, conservative)
// tokensPerBatch     = batchSize * tokensPerChunk
// batchesPerMin      = targetTokensPerMin / tokensPerBatch
// delayMs            = (60000 / batchesPerMin) = tokensPerBatch / targetTokensPerMin * 60000
function computeDelay(batchSize: number): number {
  const TOKENS_PER_CHUNK = 200
  const TARGET_TOKENS_PER_MIN = 60000
  const tokensPerBatch = batchSize * TOKENS_PER_CHUNK
  const delayMs = Math.ceil((tokensPerBatch / TARGET_TOKENS_PER_MIN) * 60 * 1000)
  return Math.max(delayMs, 500) // minimum 500ms between any batches
}

// Pick batch size based on total chunks:
// - Always use Cohere's max of 96 per request
// - The delay will be computed dynamically to match rate limit
// - For very large PDFs the delay increases automatically
function computeBatchSize(totalChunks: number): number {
  // Cohere max = 96 per request
  // For small PDFs, use larger batches (faster)
  // For large PDFs, use smaller batches (more granular retry control)
  if (totalChunks <= 50)  return 20
  if (totalChunks <= 200) return 15
  if (totalChunks <= 500) return 10
  if (totalChunks <= 1000) return 7
  return 5  // 500+ page textbooks
}

// -- Public API ----------------------------------------------------------------
export async function generateEmbedding(text: string): Promise<number[]> {
  if (process.env.COHERE_API_KEY) {
    const results = await withRetry(() => embedWithCohere([text]))
    return results[0]
  }
  console.warn('  COHERE_API_KEY not set - falling back to Ollama embeddings (local only)')
  return embedWithOllama(text)
}

export async function generateEmbeddingsBatch(texts: string[]): Promise<number[][]> {
  if (!process.env.COHERE_API_KEY) {
    console.warn('  COHERE_API_KEY not set - using Ollama (slow, local only)')
    const results: number[][] = []
    for (const text of texts) {
      results.push(await embedWithOllama(text))
    }
    return results
  }

  const total = texts.length
  const BATCH_SIZE = computeBatchSize(total)
  const DELAY_MS = computeDelay(BATCH_SIZE)
  const numBatches = Math.ceil(total / BATCH_SIZE)
  const estMins = ((numBatches * DELAY_MS) / 60000).toFixed(1)

  console.log(
    `  Embedding ${total} chunks | batch=${BATCH_SIZE} | delay=${DELAY_MS}ms | ` +
    `~${numBatches} requests | est. ${estMins} min`
  )

  const results: number[][] = []

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE)

    const embeddings = await withRetry(() => embedWithCohere(batch))
    results.push(...embeddings)

    // Progress log every 20 batches
    const batchNum = Math.floor(i / BATCH_SIZE) + 1
    if (batchNum % 20 === 0) {
      console.log(`  Progress: ${results.length}/${total} chunks embedded`)
    }

    if (i + BATCH_SIZE < texts.length) {
      await new Promise(resolve => setTimeout(resolve, DELAY_MS))
    }
  }

  console.log(`  Done: ${results.length} chunks embedded`)
  return results
}
