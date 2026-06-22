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

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

// Rate limit state (resets on server restart - single instance only)
let geminiRateLimitUntil = 0
let cerebrasRateLimitUntil = 0
let groqRateLimitUntil = 0
let sambanovaRateLimitUntil = 0

export type ChatMessage = {
  role: 'user' | 'assistant' | 'system'
  content: string
}

// BYOK: optional per-user keys. When present, used INSTEAD of the shared env
// key for that provider. Absent -> falls back to env (shared pool). This keeps
// every existing caller working unchanged (the param is optional).
export type UserKeys = {
  groq?: string; sambanova?: string; cerebras?: string
  gemini?: string; openrouter?: string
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
        model: 'gpt-oss-120b', // 120B model available on this Cerebras account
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

// -- Groq ----------------------------------------------------------------------
async function chatWithGroq(messages: ChatMessage[], userKeys: UserKeys = {}): Promise<{ answer: string; provider: string }> {
  // Use the user's key if provided, else the shared client.
  const client = userKeys.groq ? new Groq({ apiKey: userKeys.groq }) : groq
  const completion = await client.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages,
    temperature: 0.7,
    max_tokens: 2048,
  })
  return { answer: completion.choices[0]?.message?.content || '', provider: 'Groq Llama3.3-70B' }
}

// -- SambaNova - unlimited free tier, no daily limit ---------------------------
// Sign up: cloud.sambanova.ai - free, no credit card, generous limits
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

// -- Main cascade --------------------------------------------------------------
export async function chat(messages: ChatMessage[], userKeys: UserKeys = {}): Promise<{ answer: string; provider: string }> {

  // Per-provider availability = user's own key OR the shared env key.
  const hasSamba  = !!(userKeys.sambanova  || process.env.SAMBANOVA_API_KEY)
  const hasGroq   = !!(userKeys.groq       || process.env.GROQ_API_KEY)
  const hasCereb  = !!(userKeys.cerebras   || process.env.CEREBRAS_API_KEY)
  const hasGemini = !!(userKeys.gemini     || process.env.GEMINI_API_KEY)
  const hasOpenR  = !!(userKeys.openrouter || process.env.OPENROUTER_API_KEY)

  // 1. SambaNova - primary
  if (Date.now() >= sambanovaRateLimitUntil && hasSamba) {
    try { console.log('>> Trying SambaNova...'); return await chatWithSambaNova(messages, userKeys) }
    catch (err) { console.warn('WARN: SambaNova failed:', err instanceof Error ? err.message : err) }
  }

  // 2. Groq - fast, 100K tokens/day free
  if (Date.now() >= groqRateLimitUntil && hasGroq) {
    try { console.log('>> Trying Groq...'); return await chatWithGroq(messages, userKeys) }
    catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      if (msg.includes('429') || msg.includes('rate')) groqRateLimitUntil = Date.now() + 30 * 60 * 1000 // 30 min backoff
      console.warn('WARN: Groq failed:', msg)
    }
  }

  // 3. Cerebras
  if (Date.now() >= cerebrasRateLimitUntil && hasCereb) {
    try { console.log('>> Trying Cerebras...'); return await chatWithCerebras(messages, userKeys) }
    catch (err) { console.warn('WARN: Cerebras failed:', err instanceof Error ? err.message : err) }
  }

  // 4. Gemini - 500 req/day free
  if (Date.now() >= geminiRateLimitUntil && hasGemini) {
    try { console.log('>> Trying Gemini...'); return await chatWithGemini(messages, userKeys) }
    catch (err) { console.warn('WARN: Gemini failed:', err instanceof Error ? err.message : err) }
  } else if (Date.now() < geminiRateLimitUntil) {
    console.log('-- Skipping Gemini (rate limited)...')
  }

  // 5. OpenRouter free tier - 200 req/day
  if (hasOpenR) {
    try { console.log('>> Trying OpenRouter (free)...'); return await chatWithOpenRouter(messages, userKeys) }
    catch (err) { console.warn('WARN: OpenRouter failed:', err instanceof Error ? err.message : err) }
  }

  // 6. Ollama - local dev only
  try { console.log('>> Trying Ollama (local)...'); return await chatWithOllama(messages) }
  catch (err) { console.warn('WARN: Ollama failed:', err instanceof Error ? err.message : err) }

  throw new Error('All AI providers failed. Add your own API key in Settings, or check shared keys.')
}
