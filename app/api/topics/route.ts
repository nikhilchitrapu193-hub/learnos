// app/api/topics/route.ts
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { chat } from '@/lib/ai'
import { logEvent } from '@/lib/logger'
import { requireUser } from '@/lib/auth'
import { rateLimit, maybeSweep } from '@/lib/rate-limit-redis'
import { getUserKeys } from '@/lib/user-keys'
import { logError, safeMessage } from '@/lib/error-logger'

export const maxDuration = 60

export async function GET(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  maybeSweep()
  const rl = await rateLimit(`${auth.userId}:topics`, 20, 60)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please slow down.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } }
    )
  }
  const { searchParams } = new URL(req.url)
  const projectId = searchParams.get('projectId')

  if (!projectId) {
    return NextResponse.json({ error: 'projectId required' }, { status: 400 })
  }

  const userKeys = await getUserKeys(auth.userId)
  const supabase = getSupabaseAdmin()

  // Check cache - use maybeSingle() not single() to avoid error when no row exists
  const { data: existing } = await supabase
    .from('project_roadmaps')
    .select('*')
    .eq('project_id', projectId)
    .maybeSingle()

  if (existing?.topics) {
    return NextResponse.json(existing.topics)
  }

  // Pull chunks to understand the content
  const { data: chunks } = await supabase
    .from('project_chunks')
    .select('content, file_name, chunk_index')
    .eq('project_id', projectId)
    .order('chunk_index', { ascending: true })
    .limit(40)

  if (!chunks || chunks.length === 0) {
    return NextResponse.json(
      { error: 'No content indexed yet. Upload your study materials first.' },
      { status: 404 }
    )
  }

  // Sample evenly across all chunks
  const sampleSize = Math.min(20, chunks.length)
  const step = Math.max(1, Math.floor(chunks.length / sampleSize))
  const sampled = chunks.filter((_, i) => i % step === 0).slice(0, sampleSize)
  const sampleText = sampled.map(c => c.content).join('\n\n---\n\n')
  const fileNames = [...new Set(chunks.map(c => c.file_name))].join(', ')

  const prompt = `You are a curriculum designer. Analyse this study material and extract a structured learning roadmap.

FILES: ${fileNames}

CONTENT SAMPLE:
${sampleText}

Extract all distinct topics from this material and order them from foundational to advanced.

Return ONLY this JSON - no other text, no markdown, no code blocks:
{"subject":"main subject name","description":"one sentence about what this covers","totalTopics":10,"topics":[{"id":1,"title":"short topic name","description":"one sentence","difficulty":"beginner","estimatedMinutes":15,"keywords":["key1","key2","key3"]},{"id":2,"title":"next topic","description":"one sentence","difficulty":"intermediate","estimatedMinutes":20,"keywords":["key1","key2"]}]}

Rules:
- 8 to 20 topics maximum
- Order: beginner first, advanced last
- Titles: 2-5 words only
- Base ONLY on the content provided
- difficulty must be exactly one of: beginner, intermediate, advanced`

  try {
    const result = await chat([
      {
        role: 'system',
        content: 'You are a curriculum designer. Always respond with valid JSON only. No markdown, no code blocks, no explanation outside the JSON object.',
      },
      { role: 'user', content: prompt },
    ], userKeys)

    // Clean response - strip any markdown fences the model might add
    let cleaned = result.answer.trim()
    cleaned = cleaned.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim()

    // Find the JSON object even if there's extra text around it
    const jsonStart = cleaned.indexOf('{')
    const jsonEnd = cleaned.lastIndexOf('}')
    if (jsonStart !== -1 && jsonEnd !== -1) {
      cleaned = cleaned.slice(jsonStart, jsonEnd + 1)
    }

    let roadmap
    try {
      roadmap = JSON.parse(cleaned)
    } catch {
      console.error('Roadmap JSON parse error. Raw:', cleaned.slice(0, 500))
      return NextResponse.json(
        { error: 'AI returned invalid format. Please try again.' },
        { status: 500 }
      )
    }

    if (!roadmap.topics || !Array.isArray(roadmap.topics) || roadmap.topics.length === 0) {
      return NextResponse.json(
        { error: 'Could not extract topics from your materials. Please try again.' },
        { status: 500 }
      )
    }

    // Cache it
    await supabase
      .from('project_roadmaps')
      .upsert(
        { project_id: projectId, topics: roadmap, generated_at: new Date().toISOString() },
        { onConflict: 'project_id' }
      )

    await logEvent('system', 'ROADMAP_GENERATED', {
      projectId,
      subject: roadmap.subject,
      topicCount: roadmap.topics?.length,
    }, projectId)

    return NextResponse.json(roadmap)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate roadmap'
    console.error('Roadmap error:', message)
    await logError(err, { route: '/api/topics', action: 'TOPICS_FAILED' })
    return NextResponse.json({ error: safeMessage(err) }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url)
  const projectId = searchParams.get('projectId')
  if (!projectId) return NextResponse.json({ error: 'projectId required' }, { status: 400 })

  const supabase = getSupabaseAdmin()
  await supabase.from('project_roadmaps').delete().eq('project_id', projectId)
  await supabase.from('course_brain').delete().eq('project_id', projectId)

  return NextResponse.json({ success: true })
}
