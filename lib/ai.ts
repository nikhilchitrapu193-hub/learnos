// lib/ai.ts
// Provider cascade: Cerebras → Groq → Gemini → OpenRouter (free) → Ollama
// Cerebras: free 1M tokens/day, 2600 tok/s — fastest available, no card needed
// Groq: free 14,400 req/day, fast
// Gemini: free 500 req/day, rate-limits aggressively
// OpenRouter :free — 200 req/day fallback, no card needed
// Ollama: local only, last resort

import Groq from 'groq-sdk'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

// Rate limit state — NOTE: resets on server restart (single instance only)
// For multi-instance deployment, move these to Redis/Supabase
let geminiRateLimitUntil = 0
let cerebrasRateLimitUntil = 0
let groqRateLimitUntil = 0

export type ChatMessage = {
  role: 'user' | 'assistant' | 'system'
  content: string
}

// ── Cerebras ─────────────────────────────────────────────────────────────────
// Sign up: cloud.cerebras.ai — free, no credit card, instant key
// OpenAI-compatible API, 1M tokens/day free, 2600 tok/s
async function chatWithCerebras(messages: ChatMessage[]): Promise<{ answer: string; provider: string }> {
  const apiKey = process.env.CEREBRAS_API_KEY
  if (!apiKey) throw new Error('CEREBRAS_API_KEY not set')

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15000)

  try {
    const response = await fetch('https://api.cerebras.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-4-scout-17b-16e-instruct', // fastest, best free model on Cerebras
        messages,
        temperature: 0.7,
        max_tokens: 2048,
      }),
      signal: controller.signal,
    })

    if (response.status === 429) {
      cerebrasRateLimitUntil = Date.now() + 60000
      throw new Error('Cerebras rate limited — skipping for 60s')
    }
    if (!response.ok) throw new Error(`Cerebras error: ${response.status}`)

    const data = await response.json()
    const text = data.choices?.[0]?.message?.content || ''
    if (!text) throw new Error('Cerebras returned empty response')

    return { answer: text, provider: 'Cerebras Llama4 Scout' }
  } finally {
    clearTimeout(timeout)
  }
}

// ── Groq ──────────────────────────────────────────────────────────────────────
async function chatWithGroq(messages: ChatMessage[]): Promise<{ answer: string; provider: string }> {
  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages,
    temperature: 0.7,
    max_tokens: 2048,
  })
  return {
    answer: completion.choices[0]?.message?.content || '',
    provider: 'Groq Llama3.3-70B',
  }
}

// ── Gemini ────────────────────────────────────────────────────────────────────
async function chatWithGemini(messages: ChatMessage[]): Promise<{ answer: string; provider: string }> {
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY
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

    if (response.status === 429) {
      geminiRateLimitUntil = Date.now() + 60000
      throw new Error('Gemini rate limited — skipping for 60s')
    }
    if (!response.ok) throw new Error(`Gemini error: ${response.status}`)

    const data = await response.json()
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
    if (!text) throw new Error('Gemini returned empty response')
    return { answer: text, provider: 'Gemini 2.0 Flash' }
  } finally {
    clearTimeout(timeout)
  }
}

// ── OpenRouter free models ────────────────────────────────────────────────────
// Sign up: openrouter.ai — free, no credit card
// Free models end in :free, 20 RPM, 200 req/day
async function chatWithOpenRouter(messages: ChatMessage[]): Promise<{ answer: string; provider: string }> {
  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey) throw new Error('OPENROUTER_API_KEY not set')

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      'HTTP-Referer': 'https://learnos.app',
    },
    body: JSON.stringify({
      model: 'meta-llama/llama-4-maverick:free', // best free model on OpenRouter May 2026
      messages,
      temperature: 0.7,
      max_tokens: 2048,
    }),
  })

  if (!response.ok) throw new Error(`OpenRouter error: ${response.status}`)
  const data = await response.json()
  const text = data.choices?.[0]?.message?.content || ''
  if (!text) throw new Error('OpenRouter returned empty response')
  return { answer: text, provider: 'OpenRouter Llama4 Maverick' }
}

// ── Ollama (local fallback) ───────────────────────────────────────────────────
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

// ── Main cascade ──────────────────────────────────────────────────────────────
export async function chat(messages: ChatMessage[]): Promise<{ answer: string; provider: string }> {

  // 1. Cerebras — fastest, most generous free tier
  if (Date.now() >= cerebrasRateLimitUntil && process.env.CEREBRAS_API_KEY) {
    try {
      console.log('🔹 Trying Cerebras...')
      return await chatWithCerebras(messages)
    } catch (err) {
      console.warn('⚠️  Cerebras failed:', err instanceof Error ? err.message : err)
    }
  }

  // 2. Groq — fast, reliable free tier
  if (Date.now() >= groqRateLimitUntil && process.env.GROQ_API_KEY) {
    try {
      console.log('🔹 Trying Groq...')
      return await chatWithGroq(messages)
    } catch (err) {
      console.warn('⚠️  Groq failed:', err instanceof Error ? err.message : err)
    }
  }

  // 3. Gemini — free but rate-limits frequently
  if (Date.now() >= geminiRateLimitUntil && process.env.GEMINI_API_KEY) {
    try {
      console.log('🔹 Trying Gemini...')
      return await chatWithGemini(messages)
    } catch (err) {
      console.warn('⚠️  Gemini failed:', err instanceof Error ? err.message : err)
    }
  } else if (Date.now() < geminiRateLimitUntil) {
    console.log('⏭️  Skipping Gemini (rate limited)...')
  }

  // 4. OpenRouter free models — last cloud fallback
  if (process.env.OPENROUTER_API_KEY) {
    try {
      console.log('🔹 Trying OpenRouter (free)...')
      return await chatWithOpenRouter(messages)
    } catch (err) {
      console.warn('⚠️  OpenRouter failed:', err instanceof Error ? err.message : err)
    }
  }

  // 5. Ollama — local only, works in dev
  try {
    console.log('🔹 Trying Ollama (local)...')
    return await chatWithOllama(messages)
  } catch (err) {
    console.warn('⚠️  Ollama failed:', err instanceof Error ? err.message : err)
  }

  throw new Error('All AI providers failed. Check your API keys in .env.local')
}
