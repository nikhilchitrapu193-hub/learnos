// app/api/overview/route.ts
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { requireUser } from '@/lib/auth'
import { logError, safeMessage } from '@/lib/error-logger'

export async function GET(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response
  const { searchParams } = new URL(req.url)
  const projectId = searchParams.get('projectId')

  if (!projectId) {
    return NextResponse.json({ error: 'projectId required' }, { status: 400 })
  }

  const supabase = getSupabaseAdmin()

  const [
    chunksResult,
    filesResult,
    messagesResult,
    conceptsResult,
    quizResult,
    logsResult,
  ] = await Promise.all([
    supabase.from('project_chunks').select('id', { count: 'exact', head: true }).eq('project_id', projectId),
    supabase.from('project_files').select('file_name, created_at').eq('project_id', projectId),
    supabase.from('project_messages').select('id, created_at', { count: 'exact' }).eq('project_id', projectId),
    supabase.from('topic_performance').select('*').eq('project_id', projectId),
    supabase.from('quiz_history').select('was_correct, created_at').eq('project_id', projectId).order('created_at', { ascending: false }).limit(100),
    supabase.from('app_logs').select('event, category, created_at, data').eq('project_id', projectId).order('created_at', { ascending: false }).limit(20),
  ])

  const concepts = conceptsResult.data || []
  const quizHistory = quizResult.data || []
  const totalChunks = chunksResult.count || 0

  const totalConcepts = concepts.length
  const masteredConcepts = concepts.filter(c => c.confidence_score >= 80).length
  const weakConcepts = concepts.filter(c => c.times_wrong > c.times_correct && c.times_reviewed > 0)
  const dueForReview = concepts.filter(c => new Date(c.next_review) <= new Date())

  const totalQuizzes = quizHistory.length
  const correctQuizzes = quizHistory.filter(q => q.was_correct).length
  const activityDates = [
    ...(messagesResult.data || []).map(m => m.created_at),
    ...quizHistory.map(q => q.created_at),
  ]
    .filter(Boolean)
    .map(value => new Date(value).toISOString().slice(0, 10))

  const activeDays = [...new Set(activityDates)].sort().reverse()
  let studyStreak = 0
  const cursor = new Date()
  for (const day of activeDays) {
    const expected = cursor.toISOString().slice(0, 10)
    if (day === expected) {
      studyStreak += 1
      cursor.setDate(cursor.getDate() - 1)
    } else if (studyStreak === 0) {
      cursor.setDate(cursor.getDate() - 1)
      if (day === cursor.toISOString().slice(0, 10)) {
        studyStreak += 1
        cursor.setDate(cursor.getDate() - 1)
      }
    } else {
      break
    }
  }

  // Only count quiz accuracy after 10+ attempts to prevent score inflation
  const quizAccuracy = totalQuizzes >= 10
    ? Math.round((correctQuizzes / totalQuizzes) * 100)
    : 0

  // Knowledge base score: capped at 100 chunks = full score
  const knowledgeScore = Math.min(100, Math.round((totalChunks / 100) * 100))

  // Concept confidence: average of all concept scores
  const avgConfidence = concepts.length > 0
    ? Math.round(concepts.reduce((sum, c) => sum + (c.confidence_score || 0), 0) / concepts.length)
    : 0

  // Proficiency = 60% concept confidence + 20% knowledge base + 20% quiz accuracy (after 10 attempts)
  const proficiencyScore = Math.round(
    avgConfidence * 0.6 +
    knowledgeScore * 0.2 +
    quizAccuracy * 0.2
  )

  return NextResponse.json({
    proficiencyScore,
    totalChunks,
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
      dueTopics: dueForReview.map(c => c.topic_name).filter(Boolean),
      all: concepts,
    },
    quiz: {
      totalAttempted: totalQuizzes,
      accuracy: totalQuizzes >= 10 ? quizAccuracy : 0,
      quizzesTillAccuracyActive: Math.max(0, 10 - totalQuizzes),
    },
    activity: {
      studyStreak,
      activeDays: activeDays.length,
    },
    recentLogs: logsResult.data || [],
  })
}
