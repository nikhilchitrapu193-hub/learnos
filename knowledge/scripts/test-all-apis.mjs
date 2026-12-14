#!/usr/bin/env node
// knowledge/scripts/test-all-apis.mjs  <- NEW
// Tests every API key in .env.local with the cheapest possible real call.
// Prints OK/FAIL per service with latency and a short reason on failure.
// Usage:  node knowledge/scripts/test-all-apis.mjs

import { readFileSync, existsSync } from 'node:fs'

// ---- robust env loader (BOM-safe, CRLF-safe, first-'=' split) --------------
if (existsSync('.env.local')) {
  let raw = readFileSync('.env.local', 'utf8')
  if (raw.charCodeAt(0) === 0xfeff) raw = raw.slice(1)
  for (let line of raw.split(/\r?\n/)) {
    line = line.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq === -1) continue
    const key = line.slice(0, eq).trim()
    const val = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '')
    if (/^[A-Za-z0-9_]+$/.test(key)) process.env[key] ??= val
  }
}
const env = (k) => process.env[k] || null

const results = []
async function test(name, fn) {
  const t0 = Date.now()
  try {
    const note = await fn()
    results.push({ name, ok: true, ms: Date.now() - t0, note: note || '' })
    console.log(`  ✓ ${name.padEnd(22)} OK  ${Date.now() - t0}ms ${note ? '— ' + note : ''}`)
  } catch (e) {
    results.push({ name, ok: false, ms: Date.now() - t0, note: e.message })
    console.log(`  ✗ ${name.padEnd(22)} FAIL ${Date.now() - t0}ms — ${e.message}`)
  }
}

async function http(url, opts = {}, timeoutMs = 30000) {
  const res = await fetch(url, { ...opts, signal: AbortSignal.timeout(timeoutMs) })
  if (!res.ok) {
    const body = (await res.text().catch(() => '')).slice(0, 140)
    throw new Error(`HTTP ${res.status}${body ? ': ' + body : ''}`)
  }
  return res
}

// OpenAI-style chat ping
function chatPing(url, key, model, extraHeaders = {}) {
  return async () => {
    const res = await http(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}`, ...extraHeaders },
      body: JSON.stringify({ model, messages: [{ role: 'user', content: 'Say OK' }], max_tokens: 5 }),
    })
    const j = await res.json()
    const txt = j?.choices?.[0]?.message?.content?.trim()
    return `${model} -> "${(txt || '?').slice(0, 20)}"`
  }
}

async function main() {
  console.log('\n=== LearnOS API health check ===\n')

  // ---- Supabase --------------------------------------------------------------
  const sbUrl = env('NEXT_PUBLIC_SUPABASE_URL')
  const sbAnon = env('NEXT_PUBLIC_SUPABASE_ANON_KEY')
  const sbService = env('SUPABASE_SERVICE_ROLE_KEY')
  if (sbUrl && sbAnon) {
    await test('Supabase (anon)', async () => {
      await http(`${sbUrl}/rest/v1/`, { headers: { apikey: sbAnon, Authorization: `Bearer ${sbAnon}` } })
      return 'REST reachable'
    })
  } else results.push({ name: 'Supabase (anon)', ok: false, ms: 0, note: 'missing URL or anon key' })
  if (sbUrl && sbService) {
    await test('Supabase (service)', async () => {
      const res = await http(`${sbUrl}/rest/v1/concepts?select=id&limit=1`, {
        headers: { apikey: sbService, Authorization: `Bearer ${sbService}` },
      })
      const rows = await res.json()
      return `queried concepts (${Array.isArray(rows) ? rows.length : 0} row)`
    })
  } else results.push({ name: 'Supabase (service)', ok: false, ms: 0, note: 'missing URL or service key' })

  // ---- AI chat providers -----------------------------------------------------
  if (env('SAMBANOVA_API_KEY')) await test('SambaNova', chatPing('https://api.sambanova.ai/v1/chat/completions', env('SAMBANOVA_API_KEY'), 'Meta-Llama-3.3-70B-Instruct'))
  if (env('GROQ_API_KEY')) await test('Groq', chatPing('https://api.groq.com/openai/v1/chat/completions', env('GROQ_API_KEY'), 'llama-3.3-70b-versatile'))
  if (env('CEREBRAS_API_KEY')) await test('Cerebras', chatPing('https://api.cerebras.ai/v1/chat/completions', env('CEREBRAS_API_KEY'), 'llama-3.3-70b'))
  if (env('NVIDIA_API_KEY')) await test('NVIDIA (8b)', chatPing('https://integrate.api.nvidia.com/v1/chat/completions', env('NVIDIA_API_KEY'), 'meta/llama-3.1-8b-instruct'))
  if (env('MISTRAL_API_KEY')) await test('Mistral', chatPing('https://api.mistral.ai/v1/chat/completions', env('MISTRAL_API_KEY'), 'mistral-large-latest'))
  if (env('OPENROUTER_API_KEY')) await test('OpenRouter', chatPing('https://openrouter.ai/api/v1/chat/completions', env('OPENROUTER_API_KEY'), 'meta-llama/llama-3.3-70b-instruct'))
  if (env('Moonshot_API_KEY') || env('MOONSHOT_API_KEY')) await test('Moonshot', chatPing('https://api.moonshot.ai/v1/chat/completions', env('Moonshot_API_KEY') || env('MOONSHOT_API_KEY'), 'moonshot-v1-8k'))

  // Gemini (non-OpenAI shape)
  if (env('GEMINI_API_KEY')) {
    await test('Gemini', async () => {
      const res = await http(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${env('GEMINI_API_KEY')}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: 'Say OK' }] }] }),
        },
      )
      const j = await res.json()
      return `-> "${(j?.candidates?.[0]?.content?.parts?.[0]?.text || '?').trim().slice(0, 20)}"`
    })
  }

  // ---- Embedding providers ---------------------------------------------------
  if (env('COHERE_API_KEY')) {
    await test('Cohere (embed)', async () => {
      const res = await http('https://api.cohere.ai/v1/embed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env('COHERE_API_KEY')}` },
        body: JSON.stringify({ texts: ['ok'], model: 'embed-v4.0', input_type: 'search_document' }),
      })
      const j = await res.json()
      return `dims=${j?.embeddings?.[0]?.length ?? '?'}`
    })
  }
  if (env('JINA_API_KEY')) {
    await test('Jina (embed)', async () => {
      const res = await http('https://api.jina.ai/v1/embeddings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env('JINA_API_KEY')}` },
        body: JSON.stringify({ input: ['ok'], model: 'jina-embeddings-v3' }),
      })
      const j = await res.json()
      return `dims=${j?.data?.[0]?.embedding?.length ?? '?'}`
    })
  }
  if (env('VOYAGE_API_KEY')) {
    await test('Voyage (embed)', async () => {
      const res = await http('https://api.voyageai.com/v1/embeddings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env('VOYAGE_API_KEY')}` },
        body: JSON.stringify({ input: ['ok'], model: 'voyage-3-lite' }),
      })
      const j = await res.json()
      return `dims=${j?.data?.[0]?.embedding?.length ?? '?'}`
    })
  }

  // ---- Infra -----------------------------------------------------------------
  if (env('UPSTASH_REDIS_REST_URL') && env('UPSTASH_REDIS_REST_TOKEN')) {
    await test('Upstash Redis', async () => {
      const res = await http(`${env('UPSTASH_REDIS_REST_URL')}/ping`, {
        headers: { Authorization: `Bearer ${env('UPSTASH_REDIS_REST_TOKEN')}` },
      })
      const j = await res.json()
      return `-> ${j?.result ?? '?'}`
    })
  }
  if (env('YOUTUBE_API_KEY')) {
    await test('YouTube Data API', async () => {
      await http(`https://www.googleapis.com/youtube/v3/videos?part=id&id=dQw4w9WgXcQ&key=${env('YOUTUBE_API_KEY')}`)
      return 'quota ok (1 unit)'
    })
  }

  // Sentry / PostHog are write-only telemetry endpoints — skipped (no cheap read test).

  // ---- summary ---------------------------------------------------------------
  const ok = results.filter((r) => r.ok).length
  const fail = results.filter((r) => !r.ok)
  console.log(`\n=== SUMMARY: ${ok}/${results.length} OK ===`)
  if (fail.length) {
    console.log('Failed:')
    for (const f of fail) console.log(`  ✗ ${f.name}: ${f.note}`)
  }
  console.log('')
}

main().catch((e) => { console.error(e); process.exit(1) })
