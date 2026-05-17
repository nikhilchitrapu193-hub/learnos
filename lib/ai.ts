// lib/ai.ts
import Groq from 'groq-sdk'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })
const OLLAMA_BASE_URL = 'http://127.0.0.1:11434'

// Rate limit tracker — skips Gemini for 60s after a 429
let geminiRateLimitUntil = 0

export type ChatMessage = {
  role: 'user' | 'assistant' | 'system'
  content: string
}

async function chatWithGemini(messages: ChatMessage[]): Promise<{ answer: string; provider: string }> {
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY!

  const systemMsg = messages.find(m => m.role === 'system')
  const chatMessages = messages.filter(m => m.role !== 'system')

  const history = chatMessages.slice(0, -1).map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }))
  const lastMessage = chatMessages[chatMessages.length - 1]

  const body: any = {
    contents: [
      ...history,
      { role: 'user', parts: [{ text: lastMessage.content }] },
    ],
    generationConfig: { maxOutputTokens: 2048, temperature: 0.7 },
  }

  if (systemMsg) {
    body.systemInstruction = { parts: [{ text: systemMsg.content }] }
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15000)

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      }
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

async function chatWithOllama(messages: ChatMessage[]): Promise<{ answer: string; provider: string }> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 30000)

  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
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

async function chatWithOpenAI(messages: ChatMessage[]): Promise<{ answer: string; provider: string }> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({ model: 'gpt-4o-mini', messages, temperature: 0.7, max_tokens: 2048 }),
  })

  if (!response.ok) throw new Error(`OpenAI error: ${response.status}`)
  const data = await response.json()
  return { answer: data.choices[0]?.message?.content || '', provider: 'OpenAI GPT-4o-mini' }
}

export async function chat(messages: ChatMessage[]): Promise<{ answer: string; provider: string }> {
  // Skip Gemini entirely if rate limited
  if (Date.now() >= geminiRateLimitUntil) {
    try {
      console.log('🔹 Trying Gemini...')
      return await chatWithGemini(messages)
    } catch (err) {
      console.warn('⚠️  Gemini failed:', err instanceof Error ? err.message : err)
    }
  } else {
    console.log('⏭️  Skipping Gemini (rate limited, cooldown active)...')
  }

  try {
    console.log('🔹 Trying Groq...')
    return await chatWithGroq(messages)
  } catch (err) {
    console.warn('⚠️  Groq failed:', err instanceof Error ? err.message : err)
  }

  try {
    console.log('🔹 Trying Ollama...')
    return await chatWithOllama(messages)
  } catch (err) {
    console.warn('⚠️  Ollama failed:', err instanceof Error ? err.message : err)
  }

  try {
    console.log('🔹 Using OpenAI backup...')
    return await chatWithOpenAI(messages)
  } catch (err) {
    throw new Error('All AI providers failed: ' + (err instanceof Error ? err.message : err))
  }
}