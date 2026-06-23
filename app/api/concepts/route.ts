// app/api/concepts/route.ts
// Reads/writes topic_performance (unified replacement for concept_mastery)
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { logEvent } from '@/lib/logger'
import { calculateNextReview } from '@/lib/spaced-repetition'
import { normalizeTopicName } from '@/lib/topics'
import { requireUser } from '@/lib/auth'
import { logError, safeMessage } from '@/lib/error-logger'

// GET: fetch all topics for a project (for spaced repetition queue and mastery map)
export async function GET(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response
  const { searchParams } = new URL(req.url)
  const projectId = searchParams.get('projectId')
  const topic = normalizeTopicName(searchParams.get('topic')) // optional: get single topic

  if (!projectId) {
    return NextResponse.json({ error: 'projectId required' }, { status: 400 })
  }

  const supabase = getSupabaseAdmin()

  if (topic) {
    // Single topic query - used by chat for per-topic context
    const { data, error } = await supabase
      .from('topic_performance')
      .select('*')
      .eq('project_id', projectId)
      .eq('topic_name', topic)
      .maybeSingle()

    if (error) return NextResponse.json({ error: safeMessage(error) }, { status: 500 })
    return NextResponse.json(data || null)
  }

  // All topics - used by overview/mastery map
  const { data, error } = await supabase
    .from('topic_performance')
    .select('id, topic_name, confidence_score, next_review, times_reviewed, times_correct, times_wrong, difficulty, last_reviewed')
    .eq('project_id', projectId)
    .order('confidence_score', { ascending: true })

  if (error) return NextResponse.json({ error: safeMessage(error) }, { status: 500 })

  // Map to concept_mastery shape for backward compatibility with UI
  const mapped = (data || []).map(t => ({
    ...t,
    concept_name: t.topic_name, // alias for UI compatibility
  }))

  return NextResponse.json(mapped)
}

// POST: update topic after a review session (spaced repetition rating)
export async function POST(req: Request) {
  const authPost = await requireUser()
  if (!authPost.ok) return authPost.response
  const { projectId, conceptName, rating, difficulty } = await req.json()
  const cleanConceptName = normalizeTopicName(conceptName)

  if (!projectId || !cleanConceptName) {
    return NextResponse.json({ error: 'projectId and conceptName required' }, { status: 400 })
  }

  const supabase = getSupabaseAdmin()

  const { data: existing } = await supabase
    .from('topic_performance')
    .select('*')
    .eq('project_id', projectId)
    .eq('topic_name', cleanConceptName)
    .maybeSingle()

  if (rating) {
    const current = existing || {
      times_reviewed: 0, confidence_score: 10,
      times_correct: 0, times_wrong: 0
    }
    const { nextReview, newConfidence } = calculateNextReview(
      rating, current.times_reviewed, current.confidence_score
    )
    const wasCorrect = rating === 'good' || rating === 'easy'

    const { data, error } = await supabase
      .from('topic_performance')
      .upsert({
        project_id: projectId,
        topic_name: cleanConceptName,
        difficulty: difficulty || existing?.difficulty || 'medium',
        confidence_score: newConfidence,
        times_reviewed: (current.times_reviewed || 0) + 1,
        times_correct: (current.times_correct || 0) + (wasCorrect ? 1 : 0),
        times_wrong: (current.times_wrong || 0) + (wasCorrect ? 0 : 1),
        last_reviewed: new Date().toISOString(),
        next_review: nextReview.toISOString(),
        updated_at: new Date().toISOString(),
      }, { onConflict: 'project_id,topic_name' })
      .select()
      .single()

    if (error) return NextResponse.json({ error: safeMessage(error) }, { status: 500 })
    await logEvent('quiz', 'CONCEPT_REVIEWED', { conceptName: cleanConceptName, rating, newConfidence }, projectId)
    return NextResponse.json({ ...data, concept_name: data.topic_name })
  } else {
    // Just ensure topic exists (called when AI teaches a new concept)
    const { data, error } = await supabase
      .from('topic_performance')
      .upsert({
        project_id: projectId,
        topic_name: cleanConceptName,
        difficulty: difficulty || 'medium',
      }, { onConflict: 'project_id,topic_name', ignoreDuplicates: true })
      .select()
      .single()

    if (error) return NextResponse.json({ error: safeMessage(error) }, { status: 500 })
    return NextResponse.json({ ...data, concept_name: data?.topic_name })
  }
}
