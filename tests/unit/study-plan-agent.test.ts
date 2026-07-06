// tests/unit/study-plan-agent.test.ts
// Locks the study-plan-agent contract that orchestrator.ts depends on.
import { describe, it, expect } from 'vitest'
import { runStudyPlanAgent, studyPlanTodayContext, type StudyPlan } from '../../lib/study-plan-agent'
import type { GapReport } from '../../lib/gap-analysis-agent'
import type { LearnerProfile } from '../../lib/learner-profile'

const profile = (overrides: Partial<LearnerProfile> = {}): LearnerProfile => ({
  id: 'p1',
  project_id: 'proj1',
  learning_style: 'balanced',
  pace: 'standard',
  dyslexia_mode: false,
  interest_anchors: [],
  weak_patterns: [],
  memory_hooks: [],
  total_sessions: 3,
  ...overrides,
})

const gapReport = (overrides: Partial<GapReport> = {}): GapReport => ({
  coveredTopics: ['Fractions'],
  uncoveredTopics: [
    { topicId: 1, title: 'Ratio', severity: 'critical', reason: 'Prerequisite for proportion', estimatedMinutes: 30, prerequisitesMet: true },
    { topicId: 2, title: 'Proportion', severity: 'important', reason: 'High exam weight', estimatedMinutes: 40, prerequisitesMet: true },
    { topicId: 3, title: 'Linear Equations', severity: 'important', reason: 'Board exam staple', estimatedMinutes: 45, prerequisitesMet: false },
  ],
  coveragePercent: 25,
  topPriorityTopic: { topicId: 1, title: 'Ratio', severity: 'critical', reason: 'Prerequisite for proportion', estimatedMinutes: 30, prerequisitesMet: true },
  studyPlanSummary: 'Focus on ratio first.',
  examReadinessScore: 40,
  urgentGaps: [
    { topicId: 1, title: 'Ratio', severity: 'critical', reason: 'Prerequisite for proportion', estimatedMinutes: 30, prerequisitesMet: true },
  ],
  estimatedHoursRemaining: 4,
  ...overrides,
})

describe('runStudyPlanAgent', () => {
  it('produces a 7-day plan with the fields orchestrator consumes', async () => {
    const plan: StudyPlan = await runStudyPlanAgent({
      profile: profile(),
      gapReport: gapReport(),
      reviewDueTopics: ['Fractions'],
      weakPatterns: ['careless sign errors'],
    })

    expect(plan.days).toHaveLength(7)
    expect(plan.weeklyGoal.length).toBeGreaterThan(10)
    expect(plan.totalStudyHours).toBeGreaterThan(0)
    expect(plan.criticalTopicsThisWeek).toContain('Ratio')
    expect(plan.examReadinessScore).toBe(40)
    for (const day of plan.days) {
      expect(typeof day.dayLabel).toBe('string')
      expect(typeof day.motivationalNote).toBe('string')
      if (!day.isRestDay) {
        expect(day.sessions.length).toBeGreaterThan(0)
        expect(day.totalMinutes).toBeGreaterThan(0)
        for (const s of day.sessions) {
          expect(s.topic.length).toBeGreaterThan(0)
          expect(s.goal.length).toBeGreaterThan(0)
        }
      }
    }
  })

  it('schedules the urgent gap first and marks it urgent when exam is near', async () => {
    const soon = new Date(Date.now() + 10 * 86_400_000).toISOString()
    const plan = await runStudyPlanAgent({
      profile: profile({ exam_date: soon }),
      gapReport: gapReport(),
      reviewDueTopics: [],
      weakPatterns: [],
    })
    const day1 = plan.days[0]
    expect(day1.isRestDay).toBe(false)
    expect(day1.sessions[0].topic).toBe('Ratio')
    expect(day1.sessions[0].isUrgent).toBe(true)
    expect(plan.daysToExam).toBeGreaterThanOrEqual(9)
  })

  it('gives a rest day on day 7 when no exam is imminent', async () => {
    const plan = await runStudyPlanAgent({
      profile: profile(),
      gapReport: gapReport(),
      reviewDueTopics: [],
      weakPatterns: [],
    })
    expect(plan.days[6].isRestDay).toBe(true)
    expect(plan.days[6].sessions).toHaveLength(0)
  })

  it('never produces an empty working day even with no gaps', async () => {
    const plan = await runStudyPlanAgent({
      profile: profile(),
      gapReport: gapReport({ uncoveredTopics: [], urgentGaps: [], topPriorityTopic: null }),
      reviewDueTopics: [],
      weakPatterns: [],
    })
    for (const day of plan.days) {
      if (!day.isRestDay) expect(day.sessions.length).toBeGreaterThan(0)
    }
  })
})

describe('studyPlanTodayContext', () => {
  it('returns an injection string covering today\u2019s sessions', async () => {
    const plan = await runStudyPlanAgent({
      profile: profile(),
      gapReport: gapReport(),
      reviewDueTopics: ['Fractions'],
      weakPatterns: [],
    })
    const ctx = studyPlanTodayContext(plan)
    expect(ctx).toContain('ACTIVE STUDY PLAN')
    expect(ctx).toContain('Ratio')
  })
})
