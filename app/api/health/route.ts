// app/api/health/route.ts
// Read-only health check - never modifies anything
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { requireUser } from '@/lib/auth'

export async function GET() {
  const auth = await requireUser()
  if (!auth.ok) return auth.response
  const checks: Record<string, { ok: boolean; detail: string }> = {}
  const supabase = getSupabaseAdmin()

  // Check Supabase connection
  try {
    const { count } = await supabase
      .from('projects')
      .select('id', { count: 'exact', head: true })
    checks.supabase = { ok: true, detail: `Connected. ${count} projects.` }
  } catch (err) {
    checks.supabase = { ok: false, detail: String(err) }
  }

  // Check pgvector / project_chunks
  try {
    const { count } = await supabase
      .from('project_chunks')
      .select('id', { count: 'exact', head: true })
    checks.pgvector = { ok: true, detail: `${count} chunks stored.` }
  } catch (err) {
    checks.pgvector = { ok: false, detail: String(err) }
  }

  // Check required tables exist
  for (const table of ['concept_mastery', 'quiz_history', 'learner_profiles', 'app_logs', 'project_files', 'project_messages']) {
    try {
      await supabase.from(table).select('id', { count: 'exact', head: true })
      checks[`table_${table}`] = { ok: true, detail: 'exists' }
    } catch (err) {
      checks[`table_${table}`] = { ok: false, detail: `MISSING - run SQL migration` }
    }
  }

  // Check Gemini API key present
  checks.gemini_key = {
    ok: !!process.env.GEMINI_API_KEY,
    detail: process.env.GEMINI_API_KEY ? 'Key present' : 'MISSING from .env.local',
  }

  // Check Groq API key present
  checks.groq_key = {
    ok: !!process.env.GROQ_API_KEY,
    detail: process.env.GROQ_API_KEY ? 'Key present' : 'MISSING from .env.local',
  }

  // Check Ollama running
  try {
    const res = await fetch('http://127.0.0.1:11434/api/tags', {
      signal: AbortSignal.timeout(3000),
    })
    const data = await res.json()
    const models = data.models?.map((m: any) => m.name) || []
    checks.ollama = {
      ok: models.includes('nomic-embed-text') || models.some((m: string) => m.includes('nomic')),
      detail: `Running. Models: ${models.join(', ') || 'none'}`,
    }
  } catch {
    checks.ollama = { ok: false, detail: 'Not running - start with: ollama serve' }
  }

  // Check embeddings working - test whichever provider is configured
  if (process.env.COHERE_API_KEY) {
    try {
      const res = await fetch('https://api.cohere.com/v2/embed', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.COHERE_API_KEY}`,
        },
        body: JSON.stringify({
          texts: ['test'],
          model: 'embed-v4.0',
          input_type: 'search_document',
          embedding_types: ['float'],
        }),
      })
      if (res.ok) {
        const data = await res.json()
        const dim = data.embeddings?.float?.[0]?.length
        checks.embeddings = { ok: !!dim, detail: `Cohere embed-v4.0 working. Dimension: ${dim}` }
      } else {
        checks.embeddings = { ok: false, detail: `Cohere error: ${res.status}` }
      }
    } catch (err) {
      checks.embeddings = { ok: false, detail: `Cohere failed: ${String(err)}` }
    }
  } else {
    // Fallback: check Ollama
    try {
      const res = await fetch('http://127.0.0.1:11434/api/embeddings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'nomic-embed-text', prompt: 'test' }),
        signal: AbortSignal.timeout(5000),
      })
      if (res.ok) {
        const data = await res.json()
        checks.embeddings = {
          ok: Array.isArray(data.embedding) && data.embedding.length > 0,
          detail: `Ollama nomic-embed-text working. Dimension: ${data.embedding?.length}`,
        }
      } else {
        checks.embeddings = { ok: false, detail: `Ollama HTTP ${res.status}` }
      }
    } catch (err) {
      checks.embeddings = { ok: false, detail: 'Ollama not running - start with: ollama serve' }
    }
  }

  // Log this health check
  try {
    await supabase.from('app_logs').insert({
      category: 'system',
      event: 'HEALTH_CHECK',
      data: checks,
    })
  } catch {}

  const allOk = Object.values(checks).every(c => c.ok)

  return NextResponse.json({
    status: allOk ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    checks,
  }, { status: allOk ? 200 : 207 })
}
