// lib/embeddings.ts
// Embedding provider cascade - tries each in order, falls back automatically
//
// SETUP: Add keys to .env.local (all are free, no credit card):
//   JINA_API_KEY    = get at jina.ai (10M tokens free, best batch API)
//   GEMINI_API_KEY  = get at aistudio.google.com (1500 req/day free - must be AI Studio key, NOT paid key)
//   VOYAGE_API_KEY  = get at dash.voyageai.com (free tier for RAG)
//
// All providers use 768 dimensions - no SQL changes needed

export const EMBEDDING_DIMENSION = 768

// -- Retry on transient errors only ------------------------------------------
async function withRetry<T>(
  fn: () => Promise<T>,
  maxAttempts = 3,
  baseDelayMs = 5000
): Promise<T> {
  let lastErr: Error = new Error('Unknown')
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn()
    } catch (err: any) {
      lastErr = err
      const isTransient = err.message && (
        err.message.includes('500') ||
        err.message.includes('503') ||
        err.message.includes('rate limit') ||
        err.message.includes('too many requests')
      )
      // 429 = quota exhausted - do NOT retry, fall through to next provider
      const isQuota = err.message && (
        err.message.includes('429') ||
        err.message.includes('403') ||
        err.message.includes('401') ||
        err.message.includes('quota') ||
        err.message.includes('depleted') ||
        err.message.includes('RESOURCE_EXHAUSTED')
      )
      if (isQuota || (!isTransient && !isQuota) || attempt === maxAttempts) throw err
      const delay = baseDelayMs * attempt
      console.log(`  Embedding retry ${attempt}/${maxAttempts - 1} - waiting ${delay / 1000}s...`)
      await new Promise(r => setTimeout(r, delay))
    }
  }
  throw lastErr
}

// -- Provider 1: Jina Embeddings v3 ------------------------------------------
// Free: 10M tokens, no credit card, batch API (all chunks in one call = fast)
// Get key: https://jina.ai -> click "Get API Key"
async function embedWithJina(texts: string[]): Promise<number[][]> {
  const apiKey = process.env.JINA_API_KEY
  if (!apiKey) throw new Error('JINA_API_KEY not set - skip')

  const response = await fetch('https://api.jina.ai/v1/embeddings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'jina-embeddings-v3',
      input: texts,
      dimensions: 768,
      task: 'retrieval.passage',
      embedding_type: 'float',
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`Jina embedding error ${response.status}: ${err}`)
  }

  const data = await response.json()
  if (!data.data || !Array.isArray(data.data)) {
    throw new Error('Jina returned unexpected format')
  }
  const sorted = [...data.data].sort((a: any, b: any) => a.index - b.index)
  return sorted.map((item: any) => item.embedding)
}

// -- Provider 2: Google Gemini gemini-embedding-001 --------------------------
// Free: 1500 req/day from AI Studio key (aistudio.google.com - NOT a paid/prepaid key)
// NOTE: 1 API call per text (no batch) - slow for large PDFs but reliable backup
async function embedWithGemini(texts: string[]): Promise<number[][]> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error('GEMINI_API_KEY not set - skip')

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
    if (!embedding) throw new Error('Gemini returned no embedding values')
    results.push(embedding)
    // Small delay between calls to stay under rate limit
    if (texts.length > 1) await new Promise(r => setTimeout(r, 350))
  }
  return results
}

// -- Provider 3: Voyage AI ---------------------------------------------------
// Free tier available for RAG use cases
// Get key: https://dash.voyageai.com
async function embedWithVoyage(texts: string[]): Promise<number[][]> {
  const apiKey = process.env.VOYAGE_API_KEY
  if (!apiKey) throw new Error('VOYAGE_API_KEY not set - skip')

  const response = await fetch('https://api.voyageai.com/v1/embeddings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'voyage-3-lite',  // free tier model, 512 dims natively but we request 768 via truncation_dim
      input: texts,
      input_type: 'document',
      output_dimension: 768,
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`Voyage embedding error ${response.status}: ${err}`)
  }

  const data = await response.json()
  if (!data.data || !Array.isArray(data.data)) {
    throw new Error('Voyage returned unexpected format')
  }
  return data.data.map((item: any) => item.embedding)
}

// -- Provider 4: NVIDIA NIM llama-3.2-nv-embedqa-1b-v2 ----------------------
// Free trial credits at build.nvidia.com - OpenAI-compatible API
// Supports 8192 token context, Matryoshka embeddings (request 768 dims)
// Get key: https://build.nvidia.com/settings/api-keys
async function embedWithNvidia(texts: string[]): Promise<number[][]> {
  const apiKey = process.env.NVIDIA_API_KEY
  if (!apiKey) throw new Error('NVIDIA_API_KEY not set - skip')

  const response = await fetch('https://integrate.api.nvidia.com/v1/embeddings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'nvidia/llama-3.2-nv-embedqa-1b-v2',
      input: texts,
      input_type: 'passage',
      truncate: 'END',
      dimensions: 768,
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`NVIDIA embedding error ${response.status}: ${err}`)
  }

  const data = await response.json()
  if (!data.data || !Array.isArray(data.data)) {
    throw new Error('NVIDIA returned unexpected format')
  }
  const sorted = [...data.data].sort((a: any, b: any) => a.index - b.index)
  return sorted.map((item: any) => item.embedding)
}

// -- Provider 5: Ollama (local dev fallback) ----------------------------------
async function embedWithOllama(text: string): Promise<number[]> {
  const baseUrl = process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434'
  const response = await fetch(`${baseUrl}/api/embeddings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'nomic-embed-text', prompt: text }),
  })
  if (!response.ok) throw new Error(`Ollama error: ${response.status}`)
  const data = await response.json()
  return data.embedding as number[]
}

// -- Cascade: try each provider, fall through on quota/auth errors -----------
async function embedBatch(texts: string[]): Promise<number[][]> {
  const providers = [
    { name: 'Jina',   fn: () => embedWithJina(texts),   available: !!process.env.JINA_API_KEY },
    { name: 'Gemini', fn: () => embedWithGemini(texts), available: !!process.env.GEMINI_API_KEY },
    { name: 'Voyage', fn: () => embedWithVoyage(texts), available: !!process.env.VOYAGE_API_KEY },
    { name: 'NVIDIA', fn: () => embedWithNvidia(texts), available: !!process.env.NVIDIA_API_KEY },
  ]

  const available = providers.filter(p => p.available)
  if (available.length === 0) {
    // All cloud providers unavailable - fall back to Ollama one by one
    console.warn('  No embedding API keys set - falling back to Ollama (local only, slow)')
    const results: number[][] = []
    for (const text of texts) {
      results.push(await embedWithOllama(text))
    }
    return results
  }

  for (const provider of available) {
    try {
      console.log(`  >> Trying ${provider.name} embeddings...`)
      const result = await withRetry(provider.fn)
      console.log(`  ${provider.name} embeddings: OK`)
      return result
    } catch (err: any) {
      const isSkip = err.message?.includes('not set - skip')
      const isQuota = err.message?.includes('429') ||
                      err.message?.includes('quota') ||
                      err.message?.includes('depleted') ||
                      err.message?.includes('RESOURCE_EXHAUSTED') ||
                      err.message?.includes('1000 API calls')
      const isAuthError = err.message?.includes('403') || err.message?.includes('401') ||
                           err.message?.includes('cannot access this endpoint') ||
                           err.message?.includes('Invalid API Key') ||
                           err.message?.includes('invalid_api_key')
      if (isSkip || isQuota || isAuthError) {
        const reason = isQuota ? 'quota exhausted' : isAuthError ? 'invalid/wrong key' : 'no key'
        console.warn(`  ${provider.name} unavailable (${reason}) - trying next...`)
        continue
      }
      throw err  // unexpected error - propagate
    }
  }

  throw new Error('All embedding providers failed or quota exhausted. Add JINA_API_KEY, GEMINI_API_KEY, or VOYAGE_API_KEY to .env.local')
}

// -- Public API ---------------------------------------------------------------
export async function generateEmbedding(text: string): Promise<number[]> {
  const results = await embedBatch([text])
  return results[0]
}

export async function generateEmbeddingsBatch(texts: string[]): Promise<number[][]> {
  const total = texts.length

  // Jina supports large batches; Gemini/Voyage have limits - chunk to 500
  const CHUNK_SIZE = 500
  const results: number[][] = []

  if (total <= CHUNK_SIZE) {
    console.log(`  Embedding ${total} chunks (batch)`)
    return embedBatch(texts)
  }

  // Large PDF: split into chunks of 500
  console.log(`  Embedding ${total} chunks in ${Math.ceil(total / CHUNK_SIZE)} batches`)
  for (let i = 0; i < texts.length; i += CHUNK_SIZE) {
    const batch = texts.slice(i, i + CHUNK_SIZE)
    const embeddings = await embedBatch(batch)
    results.push(...embeddings)
    if (i + CHUNK_SIZE < texts.length) {
      console.log(`  Progress: ${results.length}/${total} chunks embedded`)
      await new Promise(r => setTimeout(r, 200))
    }
  }

  console.log(`  Done: ${results.length}/${total} chunks embedded`)
  return results
}
