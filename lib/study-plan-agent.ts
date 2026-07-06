// lib/study-plan-agent.ts
// Study Plan Agent — turns a GapReport + LearnerProfile into a concrete
// 7-day study plan that the orchestrator can either return directly
// (when the student asks "make me a study plan") or inject into the
// system prompt as today's context.
//
// Deterministic by design: no AI call. The gap analysis already ranked
// topics; this module only schedules them. Deterministic scheduling is
// testable, free, and never hallucinates a topic that isn't in the report.
//
// Consumed by lib/orchestrator.ts:
//   runStudyPlanAgent({ profile, gapReport, reviewDueTopics, weakPatterns })
//   studyPlanTodayContext(plan)  → system-prompt injection string
import type { GapReport, TopicGap } from './gap-analysis-agent'
import type { LearnerProfile } from './learner-profile'

// ── Types ──────────────────────────────────────────────────────────────────

export type StudySession = {
  sessionType: 'new_topic' | 'review' | 'weak_pattern' | 'practice'
  topic: string
  goal: string
  minutes: number
  isUrgent: boolean
}

export type StudyDay = {
  dayLabel: string          // "Day 1 — Monday"
  isRestDay: boolean
  totalMinutes: number
  sessions: StudySession[]
  motivationalNote: string
}

export type StudyPlan = {
  weeklyGoal: string
  days: StudyDay[]
  criticalTopicsThisWeek: string[]
  totalStudyHours: number
  examDate: string | null
  daysToExam: number
  examReadinessScore: number
}

export type StudyPlanInput = {
  profile: LearnerProfile
  gapReport: GapReport
  reviewDueTopics: string[]
  weakPatterns: string[]
}

// ── Helpers ────────────────────────────────────────────────────────────────

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function daysUntil(dateStr: string | null | undefined): number {
  if (!dateStr) return 0
  const target = new Date(dateStr)
  if (isNaN(target.getTime())) return 0
  const diff = Math.ceil((target.getTime() - Date.now()) / 86_400_000)
  return Math.max(0, diff)
}

function dailyMinutesFor(profile: LearnerProfile, urgent: boolean): number {
  // Profile pace sets the baseline; exam urgency raises it.
  const base = profile.pace === 'fast' ? 60 : profile.pace === 'slow' ? 30 : 45
  return urgent ? Math.round(base * 1.5) : base
}

const NOTES_WORK = [
  'Small consistent sessions beat cramming — you are building real understanding.',
  'Focus on why each step works, not just the answer.',
  'If something feels confusing, that is the topic worth extra time tomorrow.',
  'Explain today\u2019s topic out loud in your own words before you finish.',
  'Momentum matters more than perfection today.',
  'Done is better than perfect — complete the session, then rest.',
]
const NOTE_REST = 'Rest consolidates memory. Take the day off — you\u2019ve earned it.'

// ── Core: build the 7-day plan ─────────────────────────────────────────────

export async function runStudyPlanAgent(input: StudyPlanInput): Promise<StudyPlan> {
  const { profile, gapReport, reviewDueTopics, weakPatterns } = input

  const daysToExam = daysUntil(profile.exam_date)
  const examSoon = daysToExam > 0 && daysToExam <= 21

  // Priority queue of new topics: urgent gaps first, then remaining
  // uncovered topics in the order the gap agent ranked them.
  const urgentTitles = new Set(gapReport.urgentGaps.map(g => g.title))
  const queue: TopicGap[] = [
    ...gapReport.urgentGaps,
    ...gapReport.uncoveredTopics.filter(g => !urgentTitles.has(g.title)),
  ]

  const minutesPerDay = dailyMinutesFor(profile, examSoon)
  const days: StudyDay[] = []
  const today = new Date()
  let queueIdx = 0
  let reviewIdx = 0
  let weakIdx = 0

  for (let i = 0; i < 7; i++) {
    const date = new Date(today.getTime() + i * 86_400_000)
    const dayLabel = `Day ${i + 1} — ${DAY_NAMES[date.getDay()]}`

    // Day 7 is a rest day unless the exam is within the week.
    const isRestDay = i === 6 && !(daysToExam > 0 && daysToExam <= 7)
    if (isRestDay) {
      days.push({ dayLabel, isRestDay: true, totalMinutes: 0, sessions: [], motivationalNote: NOTE_REST })
      continue
    }

    const sessions: StudySession[] = []
    let remaining = minutesPerDay

    // 1. One new topic from the gap queue (the bulk of the session)
    const nextTopic = queue[queueIdx]
    if (nextTopic && remaining >= 20) {
      const minutes = Math.min(remaining - 10, Math.max(20, nextTopic.estimatedMinutes || 30))
      sessions.push({
        sessionType: 'new_topic',
        topic: nextTopic.title,
        goal: nextTopic.reason || 'Cover this uncovered syllabus topic',
        minutes,
        isUrgent: urgentTitles.has(nextTopic.title),
      })
      remaining -= minutes
      queueIdx++
    }

    // 2. Alternate a short review / weak-pattern slot with what's left
    if (remaining >= 10) {
      if (i % 2 === 0 && reviewDueTopics[reviewIdx]) {
        sessions.push({
          sessionType: 'review',
          topic: reviewDueTopics[reviewIdx],
          goal: 'Quick recall check — strengthen memory before it fades',
          minutes: Math.min(remaining, 15),
          isUrgent: false,
        })
        reviewIdx = (reviewIdx + 1) % Math.max(1, reviewDueTopics.length)
      } else if (weakPatterns[weakIdx]) {
        sessions.push({
          sessionType: 'weak_pattern',
          topic: weakPatterns[weakIdx],
          goal: 'Targeted practice on a known weak area',
          minutes: Math.min(remaining, 15),
          isUrgent: examSoon,
        })
        weakIdx = (weakIdx + 1) % Math.max(1, weakPatterns.length)
      }
    }

    // Fallback so no working day is ever empty
    if (sessions.length === 0) {
      sessions.push({
        sessionType: 'practice',
        topic: gapReport.topPriorityTopic?.title || 'Mixed practice on covered topics',
        goal: 'Practice questions on the highest-priority material',
        minutes: minutesPerDay,
        isUrgent: false,
      })
    }

    days.push({
      dayLabel,
      isRestDay: false,
      totalMinutes: sessions.reduce((s, x) => s + x.minutes, 0),
      sessions,
      motivationalNote: NOTES_WORK[i % NOTES_WORK.length],
    })
  }

  const totalMinutes = days.reduce((s, d) => s + d.totalMinutes, 0)
  const criticalTopicsThisWeek = gapReport.urgentGaps.slice(0, 5).map(g => g.title)

  const weeklyGoal = examSoon
    ? `Exam in ${daysToExam} days — close the ${criticalTopicsThisWeek.length} most critical gaps and keep daily recall sharp.`
    : gapReport.coveragePercent >= 80
      ? 'Consolidation week — finish the remaining topics and convert coverage into exam readiness.'
      : `Cover ${Math.min(queue.length, 6)} new topics this week and lift syllabus coverage past ${Math.min(100, gapReport.coveragePercent + 15)}%.`

  return {
    weeklyGoal,
    days,
    criticalTopicsThisWeek,
    totalStudyHours: Math.round((totalMinutes / 60) * 10) / 10,
    examDate: profile.exam_date ?? null,
    daysToExam,
    examReadinessScore: gapReport.examReadinessScore,
  }
}

// ── System-prompt injection: what should the tutor push TODAY ─────────────

export function studyPlanTodayContext(plan: StudyPlan): string {
  const today = plan.days[0]
  if (!today || today.isRestDay || today.sessions.length === 0) return ''

  const lines = today.sessions.map(s =>
    `- ${s.sessionType.replace('_', ' ')}: ${s.topic} (${s.minutes} min)${s.isUrgent ? ' [URGENT]' : ''} — ${s.goal}`
  )

  return [
    `ACTIVE STUDY PLAN (today):`,
    ...lines,
    plan.daysToExam > 0 ? `Exam in ${plan.daysToExam} days. Weekly goal: ${plan.weeklyGoal}` : `Weekly goal: ${plan.weeklyGoal}`,
    `If the student seems unsure what to do, steer them toward today's plan.`,
  ].join('\n')
}
