// lib/ai.ts
// 6-provider cascade - designed to never fully fail
//
// Provider       | Free limit          | Speed      | Sign up
// Cerebras       | 1M tokens/day       | 2600 tok/s | cloud.cerebras.ai
// Groq           | 100K tokens/day     | 800 tok/s  | console.groq.com
// SambaNova      | unlimited free tier | 500 tok/s  | cloud.sambanova.ai
// Gemini         | 500 req/day         | 200 tok/s  | aistudio.google.com
// OpenRouter     | 200 req/day free    | varies     | openrouter.ai
// Ollama         | unlimited local     | depends    | ollama.ai (dev only)

import Groq from 'groq-sdk'
import { logProviderBootStatus } from './providers'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

// Boot-time provider status log (Option B: auto-detect env keys)
try { logProviderBootStatus() } catch {}

// Rate limit state (resets on server restart - single instance only)
let geminiRateLimitUntil = 0
let cerebrasRateLimitUntil = 0
let groqRateLimitUntil = 0
let sambanovaRateLimitUntil = 0
let nvidiaRateLimitUntil = 0
let mistralRateLimitUntil = 0

export type ChatMessage = {
  role: 'user' | 'assistant' | 'system'
  content: string
}

// BYOK: optional per-user keys. When present, used INSTEAD of the shared env
// key for that provider. Absent -> falls back to env (shared pool). This keeps
// every existing caller working unchanged (the param is optional).
export type UserKeys = {
  groq?: string; sambanova?: string; cerebras?: string
  gemini?: string; openrouter?: string; mistral?: string
  // Embedding providers (used by gap-filler and ingestion via getUserKeys)
  jina?: string; voyage?: string; nvidia?: string; cohere?: string
}

// SSE data-line parser for OpenAI-compatible streaming responses.
// Yields text delta strings. Stops on [DONE].
async function* parseSSE(response: Response): AsyncGenerator<string> {
  const reader = response.body!.getReader()
  const decoder = new TextDecoder()
  let buf = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buf += decoder.decode(value, { stream: true })
    const lines = buf.split('\n')
    buf = lines.pop()!
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed.startsWith('data:')) continue
      const raw = trimmed.slice(5).trim()
      if (raw === '[DONE]') return
      try {
        const parsed = JSON.parse(raw)
        const delta = parsed.choices?.[0]?.delta?.content
        if (delta) yield delta
      } catch {}
    }
  }
}

// -- Cerebras ------------------------------------------------------------------
async function chatWithCerebras(messages: ChatMessage[], userKeys: UserKeys = {}): Promise<{ answer: string; provider: string }> {
  const apiKey = userKeys.cerebras || process.env.CEREBRAS_API_KEY
  if (!apiKey) throw new Error('CEREBRAS_API_KEY not set')

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 20000)
  try {
    const response = await fetch('https://api.cerebras.ai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: 'gpt-oss-120b',
        messages,
        temperature: 0.7,
        max_tokens: 2048,
      }),
      signal: controller.signal,
    })
    if (response.status === 429) { cerebrasRateLimitUntil = Date.now() + 60000; throw new Error('Cerebras rate limited') }
    if (!response.ok) throw new Error(`Cerebras error: ${response.status}`)
    const data = await response.json()
    const text = data.choices?.[0]?.message?.content || ''
    if (!text) throw new Error('Cerebras returned empty response')
    return { answer: text, provider: 'Cerebras Llama3.3-70B' }
  } finally {
    clearTimeout(timeout)
  }
}

// NVIDIA NIM — OpenAI-compatible chat endpoint. Notable for having NO daily
// token cap (rate-limited per-minute only), which makes it a resilient lane
// when Groq/SambaNova exhaust their daily quotas. BYOK-aware via userKeys.nvidia.
async function chatWithNvidia(messages: ChatMessage[], userKeys: UserKeys = {}): Promise<{ answer: string; provider: string }> {
  const apiKey = userKeys.nvidia || process.env.NVIDIA_API_KEY
  if (!apiKey) throw new Error('NVIDIA_API_KEY not set')

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 40000)
  try {
    const response = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: 'meta/llama-3.3-70b-instruct',
        messages,
        temperature: 0.7,
        max_tokens: 2048,
      }),
      signal: controller.signal,
    })
    if (response.status === 429) { nvidiaRateLimitUntil = Date.now() + 60000; throw new Error('NVIDIA rate limited') }
    if (!response.ok) throw new Error(`NVIDIA error: ${response.status}`)
    const data = await response.json()
    const text = data.choices?.[0]?.message?.content || ''
    if (!text) throw new Error('NVIDIA returned empty response')
    return { answer: text, provider: 'NVIDIA Llama3.3-70B' }
  } finally {
    clearTimeout(timeout)
  }
}

// Mistral — OpenAI-compatible chat endpoint. Large free monthly ceiling
// (~1B tokens/month on the free "Experiment" plan), so it rarely hits a daily
// wall the way per-day-capped providers do. BYOK-aware via userKeys.mistral.
async function chatWithMistral(messages: ChatMessage[], userKeys: UserKeys = {}): Promise<{ answer: string; provider: string }> {
  const apiKey = userKeys.mistral || process.env.MISTRAL_API_KEY
  if (!apiKey) throw new Error('MISTRAL_API_KEY not set')

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 40000)
  try {
    const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: 'mistral-large-latest',
        messages,
        temperature: 0.7,
        max_tokens: 2048,
      }),
      signal: controller.signal,
    })
    if (response.status === 429) { mistralRateLimitUntil = Date.now() + 60000; throw new Error('Mistral rate limited') }
    if (!response.ok) throw new Error(`Mistral error: ${response.status}`)
    const data = await response.json()
    const text = data.choices?.[0]?.message?.content || ''
    if (!text) throw new Error('Mistral returned empty response')
    return { answer: text, provider: 'Mistral Large' }
  } finally {
    clearTimeout(timeout)
  }
}

async function* streamWithCerebras(messages: ChatMessage[], userKeys: UserKeys = {}): AsyncGenerator<string> {
  const apiKey = userKeys.cerebras || process.env.CEREBRAS_API_KEY
  if (!apiKey) throw new Error('CEREBRAS_API_KEY not set')
  const response = await fetch('https://api.cerebras.ai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model: 'gpt-oss-120b', messages, temperature: 0.7, max_tokens: 2048, stream: true }),
  })
  if (response.status === 429) { cerebrasRateLimitUntil = Date.now() + 60000; throw new Error('Cerebras rate limited') }
  if (!response.ok) throw new Error(`Cerebras error: ${response.status}`)
  yield* parseSSE(response)
}

// -- Groq ----------------------------------------------------------------------
async function chatWithGroq(messages: ChatMessage[], userKeys: UserKeys = {}): Promise<{ answer: string; provider: string }> {
  const client = userKeys.groq ? new Groq({ apiKey: userKeys.groq }) : groq
  const completion = await client.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages,
    temperature: 0.7,
    max_tokens: 2048,
  })
  return { answer: completion.choices[0]?.message?.content || '', provider: 'Groq Llama3.3-70B' }
}

async function* streamWithGroq(messages: ChatMessage[], userKeys: UserKeys = {}): AsyncGenerator<string> {
  const client = userKeys.groq ? new Groq({ apiKey: userKeys.groq }) : groq
  const stream = await client.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages,
    temperature: 0.7,
    max_tokens: 2048,
    stream: true,
  })
  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content
    if (delta) yield delta
  }
}

// -- SambaNova - unlimited free tier, no daily limit ---------------------------
async function chatWithSambaNova(messages: ChatMessage[], userKeys: UserKeys = {}): Promise<{ answer: string; provider: string }> {
  const apiKey = userKeys.sambanova || process.env.SAMBANOVA_API_KEY
  if (!apiKey) throw new Error('SAMBANOVA_API_KEY not set')

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 20000)
  try {
    const response = await fetch('https://api.sambanova.ai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: 'Meta-Llama-3.3-70B-Instruct',
        messages,
        temperature: 0.7,
        max_tokens: 2048,
      }),
      signal: controller.signal,
    })
    if (response.status === 429) { sambanovaRateLimitUntil = Date.now() + 60000; throw new Error('SambaNova rate limited') }
    if (!response.ok) throw new Error(`SambaNova error: ${response.status}`)
    const data = await response.json()
    const text = data.choices?.[0]?.message?.content || ''
    if (!text) throw new Error('SambaNova returned empty response')
    return { answer: text, provider: 'SambaNova Llama3.3-70B' }
  } finally {
    clearTimeout(timeout)
  }
}

async function* streamWithSambaNova(messages: ChatMessage[], userKeys: UserKeys = {}): AsyncGenerator<string> {
  const apiKey = userKeys.sambanova || process.env.SAMBANOVA_API_KEY
  if (!apiKey) throw new Error('SAMBANOVA_API_KEY not set')
  const response = await fetch('https://api.sambanova.ai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: 'Meta-Llama-3.3-70B-Instruct',
      messages,
      temperature: 0.7,
      max_tokens: 2048,
      stream: true,
    }),
  })
  if (response.status === 429) { sambanovaRateLimitUntil = Date.now() + 60000; throw new Error('SambaNova rate limited') }
  if (!response.ok) throw new Error(`SambaNova error: ${response.status}`)
  yield* parseSSE(response)
}

// -- Gemini --------------------------------------------------------------------
async function chatWithGemini(messages: ChatMessage[], userKeys: UserKeys = {}): Promise<{ answer: string; provider: string }> {
  const GEMINI_API_KEY = userKeys.gemini || process.env.GEMINI_API_KEY
  if (!GEMINI_API_KEY) throw new Error('GEMINI_API_KEY not set')

  const systemMsg = messages.find(m => m.role === 'system')
  const chatMessages = messages.filter(m => m.role !== 'system')
  const history = chatMessages.slice(0, -1).map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }))
  const lastMessage = chatMessages[chatMessages.length - 1]

  const body: any = {
    contents: [...history, { role: 'user', parts: [{ text: lastMessage.content }] }],
    generationConfig: { maxOutputTokens: 2048, temperature: 0.7 },
  }
  if (systemMsg) body.systemInstruction = { parts: [{ text: systemMsg.content }] }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15000)
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: controller.signal }
    )
    if (response.status === 429) { geminiRateLimitUntil = Date.now() + 60000; throw new Error('Gemini rate limited') }
    if (!response.ok) throw new Error(`Gemini error: ${response.status}`)
    const data = await response.json()
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
    if (!text) throw new Error('Gemini returned empty response')
    return { answer: text, provider: 'Gemini 2.0 Flash' }
  } finally {
    clearTimeout(timeout)
  }
}

async function* streamWithGemini(messages: ChatMessage[], userKeys: UserKeys = {}): AsyncGenerator<string> {
  const GEMINI_API_KEY = userKeys.gemini || process.env.GEMINI_API_KEY
  if (!GEMINI_API_KEY) throw new Error('GEMINI_API_KEY not set')

  const systemMsg = messages.find(m => m.role === 'system')
  const chatMessages = messages.filter(m => m.role !== 'system')
  const history = chatMessages.slice(0, -1).map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }))
  const lastMessage = chatMessages[chatMessages.length - 1]
  const body: any = {
    contents: [...history, { role: 'user', parts: [{ text: lastMessage.content }] }],
    generationConfig: { maxOutputTokens: 2048, temperature: 0.7 },
  }
  if (systemMsg) body.systemInstruction = { parts: [{ text: systemMsg.content }] }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:streamGenerateContent?alt=sse&key=${GEMINI_API_KEY}`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
  )
  if (response.status === 429) { geminiRateLimitUntil = Date.now() + 60000; throw new Error('Gemini rate limited') }
  if (!response.ok) throw new Error(`Gemini error: ${response.status}`)

  // Gemini SSE: each data line is a JSON object with candidates[0].content.parts[0].text
  const reader = response.body!.getReader()
  const decoder = new TextDecoder()
  let buf = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buf += decoder.decode(value, { stream: true })
    const lines = buf.split('\n')
    buf = lines.pop()!
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed.startsWith('data:')) continue
      const raw = trimmed.slice(5).trim()
      if (!raw || raw === '[DONE]') continue
      try {
        const parsed = JSON.parse(raw)
        const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text
        if (text) yield text
      } catch {}
    }
  }
}

// -- OpenRouter free models -----------------------------------------------------
async function chatWithOpenRouter(messages: ChatMessage[], userKeys: UserKeys = {}): Promise<{ answer: string; provider: string }> {
  const apiKey = userKeys.openrouter || process.env.OPENROUTER_API_KEY
  if (!apiKey) throw new Error('OPENROUTER_API_KEY not set')

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      'HTTP-Referer': 'https://learnos.app',
    },
    body: JSON.stringify({
      model: 'meta-llama/llama-3.3-70b-instruct:free',
      messages,
      temperature: 0.7,
      max_tokens: 2048,
    }),
  })
  if (!response.ok) throw new Error(`OpenRouter error: ${response.status}`)
  const data = await response.json()
  const text = data.choices?.[0]?.message?.content || ''
  if (!text) throw new Error('OpenRouter returned empty response')
  return { answer: text, provider: 'OpenRouter Llama3.3-70B' }
}

async function* streamWithOpenRouter(messages: ChatMessage[], userKeys: UserKeys = {}): AsyncGenerator<string> {
  const apiKey = userKeys.openrouter || process.env.OPENROUTER_API_KEY
  if (!apiKey) throw new Error('OPENROUTER_API_KEY not set')
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      'HTTP-Referer': 'https://learnos.app',
    },
    body: JSON.stringify({
      model: 'meta-llama/llama-3.3-70b-instruct:free',
      messages,
      temperature: 0.7,
      max_tokens: 2048,
      stream: true,
    }),
  })
  if (!response.ok) throw new Error(`OpenRouter error: ${response.status}`)
  yield* parseSSE(response)
}

// -- Ollama local fallback ------------------------------------------------------
async function chatWithOllama(messages: ChatMessage[]): Promise<{ answer: string; provider: string }> {
  const baseUrl = process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434'
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 30000)
  try {
    const response = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'llama3.2', messages, stream: false }),
      signal: controller.signal,
    })
    if (!response.ok) throw new Error(`Ollama error: ${response.status}`)
    const data = await response.json()
    return { answer: data.message.content, provider: 'Ollama Llama3.2' }
  } finally {
    clearTimeout(timeout)
  }
}

// -- Main cascade (non-streaming - used by quiz, topics, course-brain) ----------
export async function chat(messages: ChatMessage[], userKeys: UserKeys = {}): Promise<{ answer: string; provider: string }> {

  const hasSamba  = !!(userKeys.sambanova  || process.env.SAMBANOVA_API_KEY)
  const hasGroq   = !!(userKeys.groq       || process.env.GROQ_API_KEY)
  const hasCereb  = !!(userKeys.cerebras   || process.env.CEREBRAS_API_KEY)
  const hasGemini = !!(userKeys.gemini     || process.env.GEMINI_API_KEY)
  const hasNvidia = !!(userKeys.nvidia     || process.env.NVIDIA_API_KEY)
  const hasMistral= !!(userKeys.mistral    || process.env.MISTRAL_API_KEY)
  const hasOpenR  = !!(userKeys.openrouter || process.env.OPENROUTER_API_KEY)

  if (Date.now() >= sambanovaRateLimitUntil && hasSamba) {
    try { console.log('>> Trying SambaNova...'); return await chatWithSambaNova(messages, userKeys) }
    catch (err) { console.warn('WARN: SambaNova failed:', err instanceof Error ? err.message : err) }
  }

  if (Date.now() >= groqRateLimitUntil && hasGroq) {
    try { console.log('>> Trying Groq...'); return await chatWithGroq(messages, userKeys) }
    catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      if (msg.includes('429') || msg.includes('rate')) groqRateLimitUntil = Date.now() + 30 * 60 * 1000
      console.warn('WARN: Groq failed:', msg)
    }
  }

  if (Date.now() >= cerebrasRateLimitUntil && hasCereb) {
    try { console.log('>> Trying Cerebras...'); return await chatWithCerebras(messages, userKeys) }
    catch (err) { console.warn('WARN: Cerebras failed:', err instanceof Error ? err.message : err) }
  }

  if (Date.now() >= geminiRateLimitUntil && hasGemini) {
    try { console.log('>> Trying Gemini...'); return await chatWithGemini(messages, userKeys) }
    catch (err) { console.warn('WARN: Gemini failed:', err instanceof Error ? err.message : err) }
  } else if (Date.now() < geminiRateLimitUntil) {
    console.log('-- Skipping Gemini (rate limited)...')
  }

  if (Date.now() >= nvidiaRateLimitUntil && hasNvidia) {
    try { console.log('>> Trying NVIDIA NIM...'); return await chatWithNvidia(messages, userKeys) }
    catch (err) { console.warn('WARN: NVIDIA failed:', err instanceof Error ? err.message : err) }
  } else if (Date.now() < nvidiaRateLimitUntil) {
    console.log('-- Skipping NVIDIA (rate limited)...')
  }

  if (Date.now() >= mistralRateLimitUntil && hasMistral) {
    try { console.log('>> Trying Mistral...'); return await chatWithMistral(messages, userKeys) }
    catch (err) { console.warn('WARN: Mistral failed:', err instanceof Error ? err.message : err) }
  } else if (Date.now() < mistralRateLimitUntil) {
    console.log('-- Skipping Mistral (rate limited)...')
  }

  if (hasOpenR) {
    try { console.log('>> Trying OpenRouter (free)...'); return await chatWithOpenRouter(messages, userKeys) }
    catch (err) { console.warn('WARN: OpenRouter failed:', err instanceof Error ? err.message : err) }
  }

  try { console.log('>> Trying Ollama (local)...'); return await chatWithOllama(messages) }
  catch (err) { console.warn('WARN: Ollama failed:', err instanceof Error ? err.message : err) }

  throw new Error('All AI providers failed. Add your own API key in Settings, or check shared keys.')
}

// -- Streaming cascade (used by project-chat for real-time token delivery) -----
// Returns { stream: AsyncGenerator<string>, provider: string }
// The generator yields raw text deltas as they arrive from the API.
// Falls back through the same provider order as chat().
export async function chatStream(
  messages: ChatMessage[],
  userKeys: UserKeys = {}
): Promise<{ stream: AsyncGenerator<string>; provider: string }> {

  const hasSamba  = !!(userKeys.sambanova  || process.env.SAMBANOVA_API_KEY)
  const hasGroq   = !!(userKeys.groq       || process.env.GROQ_API_KEY)
  const hasCereb  = !!(userKeys.cerebras   || process.env.CEREBRAS_API_KEY)
  const hasGemini = !!(userKeys.gemini     || process.env.GEMINI_API_KEY)
  const hasOpenR  = !!(userKeys.openrouter || process.env.OPENROUTER_API_KEY)

  if (Date.now() >= sambanovaRateLimitUntil && hasSamba) {
    try {
      console.log('>> Trying SambaNova (stream)...')
      const stream = streamWithSambaNova(messages, userKeys)
      return { stream, provider: 'SambaNova Llama3.3-70B' }
    } catch (err) { console.warn('WARN: SambaNova stream failed:', err instanceof Error ? err.message : err) }
  }

  if (Date.now() >= groqRateLimitUntil && hasGroq) {
    try {
      console.log('>> Trying Groq (stream)...')
      const stream = streamWithGroq(messages, userKeys)
      return { stream, provider: 'Groq Llama3.3-70B' }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      if (msg.includes('429') || msg.includes('rate')) groqRateLimitUntil = Date.now() + 30 * 60 * 1000
      console.warn('WARN: Groq stream failed:', msg)
    }
  }

  if (Date.now() >= cerebrasRateLimitUntil && hasCereb) {
    try {
      console.log('>> Trying Cerebras (stream)...')
      const stream = streamWithCerebras(messages, userKeys)
      return { stream, provider: 'Cerebras Llama3.3-70B' }
    } catch (err) { console.warn('WARN: Cerebras stream failed:', err instanceof Error ? err.message : err) }
  }

  if (Date.now() >= geminiRateLimitUntil && hasGemini) {
    try {
      console.log('>> Trying Gemini (stream)...')
      const stream = streamWithGemini(messages, userKeys)
      return { stream, provider: 'Gemini 2.0 Flash' }
    } catch (err) { console.warn('WARN: Gemini stream failed:', err instanceof Error ? err.message : err) }
  }

  if (hasOpenR) {
    try {
      console.log('>> Trying OpenRouter (stream)...')
      const stream = streamWithOpenRouter(messages, userKeys)
      return { stream, provider: 'OpenRouter Llama3.3-70B' }
    } catch (err) { console.warn('WARN: OpenRouter stream failed:', err instanceof Error ? err.message : err) }
  }

  // Last resort: fall back to non-streaming chat() and wrap in a generator
  console.log('>> All stream providers failed, falling back to buffered chat...')
  const result = await chat(messages, userKeys)
  async function* wrap() { yield result.answer }
  return { stream: wrap(), provider: result.provider }
}
