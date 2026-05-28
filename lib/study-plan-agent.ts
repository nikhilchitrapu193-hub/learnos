// lib/study-plan-agent.ts
// Generates a personalised, day-by-day study schedule based on:
//   - Exam date + daily time available
//   - Gap analysis (what's not covered yet)
//   - Spaced repetition schedule (what needs review)
//   - Student's weak patterns + learning style
//
// HOW TO WIRE:
//   Call runStudyPlanAgent() when:
//   - Student says "make me a study plan" / "how should I study this week"
//   - After onboarding completes (exam date + time set)
//   - Automatically every 7 days (cron job or on-demand)

import { chat } from './ai'
import { LearnerProfile } from './learner-profile'
import { GapReport } from './gap-analysis-agent'

// ── Types ─────────────────────────────────────────────────────────────────────

export type StudySessionType =
  | 'new_topic'
  | 'review'
  | 'quiz'
  | 'gap_fill'
  | 'rest'
  | 'mock_exam'

export type StudySession = {
  sessionType: StudySessionType
  topic: string
  durationMinutes: number
  goal: string
  resources: string[]
  isUrgent: boolean
}

export type StudyDay = {
  date: string
  dayLabel: string
  totalMinutes: number
  sessions: StudySession[]
  motivationalNote: string
  isRestDay: boolean
}

export type StudyPlan = {
  generatedAt: string
  planDays: number
  examDate: string | null
  daysToExam: number | null
  weeklyGoal: string
  days: StudyDay[]
  totalStudyHours: number
  criticalTopicsThisWeek: string[]
  reviewTopicsThisWeek: string[]
  expectedCoverageByExam: number
}

export type StudyPlanInput = {
  profile: LearnerProfile
  gapReport: GapReport
  reviewDueTopics: string[]
  weakPatterns: string[]
  dailyMinutesAvailable?: number  // pass this explicitly; LearnerProfile has no time_available field
}

// ── Day distribution logic ────────────────────────────────────────────────────

function getDaysToExam(examDate: string | null): number | null {
  if (!examDate) return null
  const days = Math.ceil(
    (new Date(examDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  )
  return Math.max(1, days)
}

function shouldRestToday(dayIndex: number, daysToExam: number | null): boolean {
  if (daysToExam !== null && daysToExam <= 3) return false
  return dayIndex % 4 === 3
}

function allocateSessionTypes(
  dayIndex: number,
  daysToExam: number | null,
  gapReport: GapReport
): StudySessionType[] {
  if (daysToExam !== null && daysToExam <= 7) {
    if (dayIndex % 3 === 0) return ['mock_exam']
    return ['gap_fill', 'quiz']
  }
  const cycle = dayIndex % 3
  if (cycle === 0) return ['new_topic', 'quiz']
  if (cycle === 1) return ['review', 'gap_fill']
  return ['new_topic', 'review']
}

// ── Build daily sessions ──────────────────────────────────────────────────────

function buildSessions(
  sessionTypes: StudySessionType[],
  dayMinutes: number,
  gapReport: GapReport,
  reviewDueTopics: string[],
  weakPatterns: string[],
  dayIndex: number
): StudySession[] {
  const sessions: StudySession[] = []
  const minutesPerSession = Math.floor(dayMinutes / sessionTypes.length)

  for (const type of sessionTypes) {
    if (type === 'new_topic') {
      const nextGap = gapReport.uncoveredTopics
        .filter(g => g.prerequisitesMet)
        .sort((a, b) => {
          const sev = { critical: 0, important: 1, nice_to_have: 2 }
          return sev[a.severity] - sev[b.severity]
        })[dayIndex % Math.max(gapReport.uncoveredTopics.length, 1)]

      sessions.push({
        sessionType: 'new_topic',
        topic: nextGap?.title || 'Continue current topic',
        durationMinutes: minutesPerSession,
        goal: `Understand and explain ${nextGap?.title || 'the next topic'} in your own words`,
        resources: ['Uploaded study materials', 'LearnOS chat — just ask!'],
        isUrgent: nextGap?.severity === 'critical',
      })
    }

    if (type === 'gap_fill') {
      const urgentGap = gapReport.urgentGaps[dayIndex % Math.max(gapReport.urgentGaps.length, 1)]
      sessions.push({
        sessionType: 'gap_fill',
        topic: urgentGap?.title || 'Critical revision topic',
        durationMinutes: minutesPerSession,
        goal: `Close the gap on "${urgentGap?.title || 'a critical topic'}" — this is likely exam tested`,
        resources: ['Uploaded PDF — search this topic', 'LearnOS: "teach me [topic] quickly"'],
        isUrgent: true,
      })
    }

    if (type === 'review') {
      const reviewTopic = reviewDueTopics[dayIndex % Math.max(reviewDueTopics.length, 1)]
        || weakPatterns[0]
        || 'Recently learned topics'
      sessions.push({
        sessionType: 'review',
        topic: reviewTopic,
        durationMinutes: minutesPerSession,
        goal: `Recall "${reviewTopic}" without looking at notes — test your memory`,
        resources: ['LearnOS: "quiz me on [topic]"', 'Flashcard review in LearnOS'],
        isUrgent: weakPatterns.includes(reviewTopic),
      })
    }

    if (type === 'quiz') {
      const quizTopic = gapReport.coveredTopics[dayIndex % Math.max(gapReport.coveredTopics.length, 1)]
        || 'Recent lessons'
      sessions.push({
        sessionType: 'quiz',
        topic: quizTopic,
        durationMinutes: minutesPerSession,
        goal: `Score 80%+ on a quiz about "${quizTopic}"`,
        resources: ['LearnOS: "quiz me on [topic]"'],
        isUrgent: false,
      })
    }

    if (type === 'mock_exam') {
      sessions.push({
        sessionType: 'mock_exam',
        topic: 'Full exam simulation',
        durationMinutes: Math.min(dayMinutes, 90),
        goal: 'Complete a timed full mock exam under real exam conditions',
        resources: ['LearnOS: "give me a full mock exam"'],
        isUrgent: true,
      })
    }
  }

  return sessions
}

// ── AI weekly goal writer ─────────────────────────────────────────────────────

async function generateWeeklyGoal(
  profile: LearnerProfile,
  gapReport: GapReport,
  planDays: number
): Promise<string> {
  const result = await chat([
    {
      role: 'system',
      content: `Write a motivating, specific weekly study goal (2-3 sentences) for a student.
Be direct and concrete. Name specific topics. No fluff. Output plain text only.`,
    },
    {
      role: 'user',
      content: `Student goal: ${profile.exam_goal || 'pass their exam'}
Exam date: ${profile.exam_date || 'not set'}
Coverage so far: ${gapReport.coveragePercent}%
Most critical uncovered topics: ${gapReport.urgentGaps.slice(0, 3).map(g => g.title).join(', ')}
Days in this plan: ${planDays}

Write a motivating weekly goal.`,
    },
  ])
  return result.answer.trim()
}

// ── Motivational note generator ───────────────────────────────────────────────

function getMotivationalNote(
  dayIndex: number,
  isRestDay: boolean,
  coveragePercent: number
): string {
  if (isRestDay) {
    const restNotes = [
      "Rest day 🧘 Your brain consolidates memories while you sleep. Tomorrow you'll remember more.",
      "Recovery day 💤 Science says breaks improve retention. You've earned this.",
      "Rest is part of training 🏋️ Olympic athletes schedule recovery. So should you.",
    ]
    return restNotes[dayIndex % restNotes.length]
  }
  if (coveragePercent >= 80) return "You're in the final stretch! Every session counts now. 🔥"
  if (coveragePercent >= 50) return "Halfway there — the hardest part is behind you. Keep building! 💪"
  if (coveragePercent >= 25) return "Momentum is everything. Show up today and tomorrow gets easier. ⚡"
  return "Every expert started exactly where you are. One concept at a time. 🌱"
}

// ── Main export ───────────────────────────────────────────────────────────────

export async function runStudyPlanAgent(input: StudyPlanInput): Promise<StudyPlan> {
  const {
    profile,
    gapReport,
    reviewDueTopics,
    weakPatterns,
    dailyMinutesAvailable = 30,  // default 30 min if not passed
  } = input

  const daysToExam = getDaysToExam(profile.exam_date || null)
  const planDays = daysToExam !== null ? Math.min(daysToExam, 14) : 7
  const days: StudyDay[] = []
  const now = new Date()

  for (let i = 0; i < planDays; i++) {
    const date = new Date(now)
    date.setDate(date.getDate() + i)
    const dateStr = date.toISOString().split('T')[0]
    const dayLabel = date.toLocaleDateString('en-GB', { weekday: 'long' })
    const isRestDay = shouldRestToday(i, daysToExam)

    if (isRestDay) {
      days.push({
        date: dateStr,
        dayLabel,
        totalMinutes: 0,
        sessions: [],
        motivationalNote: getMotivationalNote(i, true, gapReport.coveragePercent),
        isRestDay: true,
      })
      continue
    }

    const sessionTypes = allocateSessionTypes(i, daysToExam, gapReport)
    const sessions = buildSessions(
      sessionTypes,
      dailyMinutesAvailable,
      gapReport,
      reviewDueTopics,
      weakPatterns,
      i
    )

    days.push({
      date: dateStr,
      dayLabel,
      totalMinutes: sessions.reduce((sum, s) => sum + s.durationMinutes, 0),
      sessions,
      motivationalNote: getMotivationalNote(i, false, gapReport.coveragePercent),
      isRestDay: false,
    })
  }

  const totalStudyHours = Math.round(
    days.reduce((sum, d) => sum + d.totalMinutes, 0) / 60
  )

  const weeklyGoal = await generateWeeklyGoal(profile, gapReport, planDays)

  const criticalTopicsThisWeek = gapReport.urgentGaps.slice(0, 5).map(g => g.title)
  const reviewTopicsThisWeek = reviewDueTopics.slice(0, 5)

  const topicsPerHour = 2
  const expectedNewTopicsCovered = Math.round(totalStudyHours * topicsPerHour * 0.6)
  const expectedCoverageByExam = Math.min(
    100,
    gapReport.coveragePercent + Math.round(
      (expectedNewTopicsCovered / Math.max(gapReport.uncoveredTopics.length, 1)) * 100
    )
  )

  return {
    generatedAt: new Date().toISOString(),
    planDays,
    examDate: profile.exam_date || null,
    daysToExam,
    weeklyGoal,
    days,
    totalStudyHours,
    criticalTopicsThisWeek,
    reviewTopicsThisWeek,
    expectedCoverageByExam,
  }
}

// ── Utility: format today's plan as orchestrator prompt context ───────────────

export function studyPlanTodayContext(plan: StudyPlan): string {
  const today = new Date().toISOString().split('T')[0]
  const todayPlan = plan.days.find(d => d.date === today)
  if (!todayPlan || todayPlan.isRestDay) {
    return "TODAY: Scheduled rest day — if student wants to study anyway, offer a light review only."
  }

  const sessionSummary = todayPlan.sessions
    .map(s => `- ${s.sessionType.replace('_', ' ')}: "${s.topic}" (${s.durationMinutes} min)`)
    .join('\n')

  return `TODAY'S STUDY PLAN (${todayPlan.dayLabel}):
${sessionSummary}
Today's goal: ${todayPlan.sessions[0]?.goal || 'Study session'}
${todayPlan.motivationalNote}`
}
