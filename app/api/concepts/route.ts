// app/api/concepts/route.ts
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { logEvent } from '@/lib/logger'
import { calculateNextReview } from '@/lib/spaced-repetition'

// GET: fetch all concepts for a project
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const projectId = searchParams.get('projectId')

  if (!projectId) {
    return NextResponse.json({ error: 'projectId required' }, { status: 400 })
  }

  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('concept_mastery')
    .select('*')
    .eq('project_id', projectId)
    .order('confidence_score', { ascending: true })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data || [])
}

// POST: update concept after review
export async function POST(req: Request) {
  const { projectId, conceptName, rating, difficulty } = await req.json()

  if (!projectId || !conceptName) {
    return NextResponse.json({ error: 'projectId and conceptName required' }, { status: 400 })
  }

  const supabase = getSupabaseAdmin()

  // Get existing concept
  const { data: existing } = await supabase
    .from('concept_mastery')
    .select('*')
    .eq('project_id', projectId)
    .eq('concept_name', conceptName)
    .single()

  if (rating) {
    // Update after a review
    const current = existing || { times_reviewed: 0, confidence_score: 0, times_correct: 0, times_wrong: 0 }
    const { nextReview, newConfidence } = calculateNextReview(
      rating,
      current.times_reviewed,
      current.confidence_score
    )

    const wasCorrect = rating === 'good' || rating === 'easy'

    const { data, error } = await supabase
      .from('concept_mastery')
      .upsert({
        project_id: projectId,
        concept_name: conceptName,
        difficulty: difficulty || existing?.difficulty || 'medium',
        confidence_score: newConfidence,
        times_reviewed: (current.times_reviewed || 0) + 1,
        times_correct: (current.times_correct || 0) + (wasCorrect ? 1 : 0),
        times_wrong: (current.times_wrong || 0) + (wasCorrect ? 0 : 1),
        last_reviewed: new Date().toISOString(),
        next_review: nextReview.toISOString(),
      }, { onConflict: 'project_id,concept_name' })
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    await logEvent('quiz', 'CONCEPT_REVIEWED', { conceptName, rating, newConfidence }, projectId)
    return NextResponse.json(data)
  } else {
    // Just create/ensure concept exists
    const { data, error } = await supabase
      .from('concept_mastery')
      .upsert({
        project_id: projectId,
        concept_name: conceptName,
        difficulty: difficulty || 'medium',
      }, { onConflict: 'project_id,concept_name' })
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json(data)
  }
}
