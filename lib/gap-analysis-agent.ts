// lib/gap-analysis-agent.ts
// Compares what a student has covered against the full exam syllabus (CourseBrain)
// and surfaces the most critical uncovered topics - prioritised by exam weight.
//
// HOW TO WIRE INTO orchestrator.ts:
//   1. Import:
//      import { runGapAnalysisAgent, GapReport } from './gap-analysis-agent'
//   2. Call after every N lessons (e.g. every 5 turns) or when student asks
//      "what topics am I missing?" / "what should I study next?":
//      const gaps = await runGapAnalysisAgent({ projectId, history, courseBrain, profile })
//   3. The returned GapReport.topPriorityTopic can be fed into the orchestrator
//      as the next suggested topic when the student says "what's next?"

import { chat, ChatMessage } from './ai'
import { CourseBrain, CourseTopic } from './course-brain'
import { LearnerProfile } from './learner-profile'

// -- Types ---------------------------------------------------------------------

export type GapSeverity = 'critical' | 'important' | 'nice_to_have'

export type TopicGap = {
  topicId: number
  title: string
  severity: GapSeverity
  reason: string           // why this gap matters (e.g. "appears in 80% of past exam papers")
  estimatedMinutes: number
  prerequisitesMet: boolean
}

export type GapReport = {
  coveredTopics: string[]
  uncoveredTopics: TopicGap[]
  coveragePercent: number
  topPriorityTopic: TopicGap | null   // the single best next topic to study
  studyPlanSummary: string            // 2-3 sentence AI-written summary for the student
  examReadinessScore: number          // 0-100
  urgentGaps: TopicGap[]              // topics marked critical with prereqs met
  estimatedHoursRemaining: number
}

export type GapAnalysisInput = {
  projectId: string
  history: ChatMessage[]
  courseBrain: CourseBrain
  profile: LearnerProfile
}

// -- Extract covered topics from conversation history -------------------------

function extractCoveredTopicsFromHistory(history: ChatMessage[]): string[] {
  const covered: string[] = []
  const aiMessages = history.filter(m => m.role === 'assistant')

  for (const msg of aiMessages) {
    // Extract ## headings - these are the authoritative lesson titles
    const headings = msg.content.match(/^#{1,3}\s+(.+)/gm) || []
    for (const heading of headings) {
      const title = heading.replace(/^#{1,3}\s+/, '').replace(/[*`]/g, '').trim()
      if (title.length > 3 && title.length < 80) {
        covered.push(title.toLowerCase())
      }
    }
  }

  return [...new Set(covered)]
}

// Check if a topic from CourseBrain has been covered in history
function isTopicCovered(topic: CourseTopic, coveredTopics: string[]): boolean {
  const titleLower = topic.title.toLowerCase()
  const keywordsLower = topic.keywords.map(k => k.toLowerCase())

  // Exact or partial title match
  if (coveredTopics.some(c => c.includes(titleLower) || titleLower.includes(c))) {
    return true
  }

  // Keyword match (2+ keywords present in covered set)
  const matchCount = keywordsLower.filter(kw =>
    coveredTopics.some(c => c.includes(kw) || kw.includes(c))
  ).length

  return matchCount >= 2
}

// -- Prerequisite checker ------------------------------------------------------

function arePrerequisitesMet(topic: CourseTopic, coveredTopicIds: Set<number>): boolean {
  if (!topic.prerequisites || topic.prerequisites.length === 0) return true
  return topic.prerequisites.every(prereqId => coveredTopicIds.has(prereqId))
}

// -- Severity scorer -----------------------------------------------------------

function scoreSeverity(
  topic: CourseTopic,
  lessonPlanIndex: number,
  totalTopics: number,
  profile: LearnerProfile
): GapSeverity {
  // Topics in the first 60% of lesson plan = critical for foundations
  const positionRatio = lessonPlanIndex / totalTopics

  // Check if topic appears in exam coverage gaps (from CourseBrain)
  // If not in PDF but in exam BOK, it's critical
  if (positionRatio < 0.4) return 'critical'
  if (positionRatio < 0.7) return 'important'

  // If exam date is close, more topics become critical
  if (profile.exam_date) {
    const daysToExam = Math.ceil(
      (new Date(profile.exam_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    )
    if (daysToExam <= 14 && positionRatio < 0.8) return 'critical'
    if (daysToExam <= 30 && positionRatio < 0.7) return 'important'
  }

  return 'nice_to_have'
}

// -- AI summary generator ------------------------------------------------------

async function generateStudyPlanSummary(
  gaps: TopicGap[],
  coverage: number,
  profile: LearnerProfile,
  examReadiness: number
): Promise<string> {
  const urgentCount = gaps.filter(g => g.severity === 'critical').length
  const topGaps = gaps.slice(0, 3).map(g => g.title).join(', ')

  const result = await chat([
    {
      role: 'system',
      content: `You are a study advisor. Write a short, encouraging 2-3 sentence summary for a student.
Be specific, honest, and motivating. Never vague. Output plain text only - no markdown, no bullets.`,
    },
    {
      role: 'user',
      content: `Student: ${profile.exam_goal || 'studying for an exam'}
Coverage: ${coverage}% of syllabus covered
Exam readiness score: ${examReadiness}/100
Critical gaps: ${urgentCount} topics
Most important uncovered topics: ${topGaps}
Exam date: ${profile.exam_date || 'not set'}

Write a 2-3 sentence personalised study plan summary.`,
    },
  ])

  return result.answer.trim()
}

// -- Main export ---------------------------------------------------------------

export async function runGapAnalysisAgent(input: GapAnalysisInput): Promise<GapReport> {
  const { history, courseBrain, profile } = input

  const coveredTopicTitles = extractCoveredTopicsFromHistory(history)
  const coveredTopicIds = new Set<number>()

  // Mark covered topic IDs
  for (const topic of courseBrain.syllabus) {
    if (isTopicCovered(topic, coveredTopicTitles)) {
      coveredTopicIds.add(topic.id)
    }
  }

  const uncoveredTopics: TopicGap[] = []

  for (let i = 0; i < courseBrain.syllabus.length; i++) {
    const topic = courseBrain.syllabus[i]
    if (coveredTopicIds.has(topic.id)) continue

    const prereqsMet = arePrerequisitesMet(topic, coveredTopicIds)
    const severity = scoreSeverity(topic, i, courseBrain.syllabus.length, profile)

    uncoveredTopics.push({
      topicId: topic.id,
      title: topic.title,
      severity,
      reason: prereqsMet
        ? `Not yet covered. Estimated ${topic.estimatedMinutes} minutes to learn.`
        : `Prereqs needed first: ${topic.prerequisites.join(', ')}`,
      estimatedMinutes: topic.estimatedMinutes,
      prerequisitesMet: prereqsMet,
    })
  }

  const coveragePercent = Math.round(
    (coveredTopicIds.size / Math.max(courseBrain.syllabus.length, 1)) * 100
  )

  // Exam readiness = coverage % weighted by severity of remaining gaps
  const criticalGaps = uncoveredTopics.filter(t => t.severity === 'critical').length
  const examReadinessScore = Math.max(
    0,
    Math.min(100, coveragePercent - criticalGaps * 5)
  )

  const urgentGaps = uncoveredTopics.filter(
    g => g.severity === 'critical' && g.prerequisitesMet
  )

  // Best next topic: critical + prereqs met + earliest in lesson plan
  const topPriorityTopic = urgentGaps[0] ||
    uncoveredTopics.find(g => g.prerequisitesMet) ||
    null

  const estimatedHoursRemaining = Math.round(
    uncoveredTopics.reduce((sum, t) => sum + t.estimatedMinutes, 0) / 60
  )

  const studyPlanSummary = await generateStudyPlanSummary(
    uncoveredTopics,
    coveragePercent,
    profile,
    examReadinessScore
  )

  return {
    coveredTopics: coveredTopicTitles,
    uncoveredTopics,
    coveragePercent,
    topPriorityTopic,
    studyPlanSummary,
    examReadinessScore,
    urgentGaps,
    estimatedHoursRemaining,
  }
}

// -- Utility: format gap report as orchestrator-ready prompt context -----------

export function gapReportToPromptContext(report: GapReport): string {
  if (!report.topPriorityTopic) return ''

  const urgentTitles = report.urgentGaps.slice(0, 3).map(g => g.title).join(', ')

  return `GAP ANALYSIS CONTEXT:
Coverage: ${report.coveragePercent}% of syllabus (${report.examReadinessScore}/100 exam ready)
Recommended next topic: "${report.topPriorityTopic.title}"
Critical gaps still open: ${urgentTitles || 'none'}
Hours of study remaining: ~${report.estimatedHoursRemaining}h`
}
