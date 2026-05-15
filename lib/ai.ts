// lib/ai.ts
import Groq from 'groq-sdk'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })
const OLLAMA_BASE_URL = 'http://127.0.0.1:11434'

export type ChatMessage = {
  role: 'user' | 'assistant' | 'system'
  content: string
}

// ============================================
// OLLAMA (Local, Free)
// ============================================
async function chatWithOllama(messages: ChatMessage[]): Promise<{ answer: string; provider: string }> {
  const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'llama3.2',
      messages,
      stream: false,
    }),
  })

  if (!response.ok) {
    throw new Error(`Ollama error: ${response.status}`)
  }

  const data = await response.json()
  return {
    answer: data.message.content,
    provider: 'Ollama Llama3.2'
  }
}

// ============================================
// GROQ (Free tier)
// ============================================
async function chatWithGroq(messages: ChatMessage[]): Promise<{ answer: string; provider: string }> {
  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages,
    temperature: 0.7,
    max_tokens: 2048,
  })

  return {
    answer: completion.choices[0]?.message?.content || '',
    provider: 'Groq Llama3.3-70B'
  }
}

// ============================================
// GEMINI (Free tier)
// ============================================
async function chatWithGemini(messages: ChatMessage[]): Promise<{ answer: string; provider: string }> {
  const GEMINI_API_KEY = process.env.GEMINI_API_KEY!

  const history = messages.slice(0, -1).map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }))
  const lastMessage = messages[messages.length - 1]

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          ...history,
          { role: 'user', parts: [{ text: lastMessage.content }] },
        ],
        generationConfig: { maxOutputTokens: 2048, temperature: 0.7 },
      }),
    }
  )

  if (!response.ok) {
    throw new Error(`Gemini error: ${response.status}`)
  }

  const data = await response.json()
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || ''

  return {
    answer: text,
    provider: 'Gemini 2.0 Flash'
  }
}

// ============================================
// OPENAI (Paid backup)
// ============================================
async function chatWithOpenAI(messages: ChatMessage[]): Promise<{ answer: string; provider: string }> {
  const OPENAI_API_KEY = process.env.OPENAI_API_KEY!

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages,
      temperature: 0.7,
      max_tokens: 2048,
    }),
  })

  if (!response.ok) {
    throw new Error(`OpenAI error: ${response.status}`)
  }

  const data = await response.json()
  return {
    answer: data.choices[0]?.message?.content || '',
    provider: 'OpenAI GPT-4o-mini'
  }
}

// ============================================
// MULTI-MODEL ROUTER
// Priority: Gemini → Groq → Ollama → OpenAI
// ============================================
export async function chat(messages: ChatMessage[]): Promise<{ answer: string; provider: string }> {
  // Try Gemini first (free)
  try {
    console.log('🔹 Trying Gemini...')
    return await chatWithGemini(messages)
  } catch (err) {
    console.warn('⚠️  Gemini failed:', err instanceof Error ? err.message : err)
  }

  // Try Groq (free)
  try {
    console.log('🔹 Trying Groq...')
    return await chatWithGroq(messages)
  } catch (err) {
    console.warn('⚠️  Groq failed:', err instanceof Error ? err.message : err)
  }

  // Try Ollama (local, always available)
  try {
    console.log('🔹 Trying Ollama...')
    return await chatWithOllama(messages)
  } catch (err) {
    console.warn('⚠️  Ollama failed:', err instanceof Error ? err.message : err)
  }

  // Final fallback: OpenAI (paid)
  try {
    console.log('🔹 Using OpenAI (paid backup)...')
    return await chatWithOpenAI(messages)
  } catch (err) {
    throw new Error('All AI providers failed: ' + (err instanceof Error ? err.message : err))
  }
}