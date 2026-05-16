// app/api/overview/route.ts
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const projectId = searchParams.get('projectId')

  if (!projectId) {
    return NextResponse.json({ error: 'projectId required' }, { status: 400 })
  }

  const supabase = getSupabaseAdmin()

  // Run all queries in parallel
  const [
    chunksResult,
    filesResult,
    messagesResult,
    conceptsResult,
    quizResult,
    logsResult,
  ] = await Promise.all([
    // Total knowledge chunks
    supabase
      .from('project_chunks')
      .select('id', { count: 'exact', head: true })
      .eq('project_id', projectId),

    // Files uploaded
    supabase
      .from('project_files')
      .select('file_name, created_at')
      .eq('project_id', projectId),

    // Total messages
    supabase
      .from('project_messages')
      .select('id', { count: 'exact', head: true })
      .eq('project_id', projectId),

    // All concepts
    supabase
      .from('concept_mastery')
      .select('*')
      .eq('project_id', projectId),

    // Quiz history
    supabase
      .from('quiz_history')
      .select('was_correct, created_at')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
      .limit(50),

    // Recent logs
    supabase
      .from('app_logs')
      .select('event, category, created_at, data')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
      .limit(20),
  ])

  const concepts = conceptsResult.data || []
  const quizHistory = quizResult.data || []

  // Calculate stats
  const totalConcepts = concepts.length
  const masteredConcepts = concepts.filter(c => c.confidence_score >= 80).length
  const weakConcepts = concepts.filter(c => c.times_wrong > c.times_correct && c.times_reviewed > 0)
  const dueForReview = concepts.filter(c => new Date(c.next_review) <= new Date())

  const totalQuizzes = quizHistory.length
  const correctQuizzes = quizHistory.filter(q => q.was_correct).length
  const quizAccuracy = totalQuizzes > 0 ? Math.round((correctQuizzes / totalQuizzes) * 100) : 0

  // Proficiency score (weighted)
  const avgConfidence = concepts.length > 0
    ? Math.round(concepts.reduce((sum, c) => sum + c.confidence_score, 0) / concepts.length)
    : 0

  const proficiencyScore = Math.round(
    (avgConfidence * 0.5) +
    (quizAccuracy * 0.3) +
    (Math.min(100, (chunksResult.count || 0) / 5) * 0.2)
  )

  return NextResponse.json({
    proficiencyScore,
    totalChunks: chunksResult.count || 0,
    filesUploaded: (filesResult.data || []).length,
    files: filesResult.data || [],
    totalMessages: messagesResult.count || 0,
    concepts: {
      total: totalConcepts,
      mastered: masteredConcepts,
      learning: concepts.filter(c => c.confidence_score >= 30 && c.confidence_score < 80).length,
      beginner: concepts.filter(c => c.confidence_score < 30).length,
      weak: weakConcepts.slice(0, 5),
      dueForReview: dueForReview.length,
      all: concepts,
    },
    quiz: {
      totalAttempted: totalQuizzes,
      accuracy: quizAccuracy,
      recentHistory: quizHistory.slice(0, 10),
    },
    recentLogs: logsResult.data || [],
  })
}