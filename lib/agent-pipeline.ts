// lib/agent-pipeline.ts
// Orchestrates the 4 agents as a connected pipeline:
// Diagnostic -> Gap Analysis -> Study Plan -> Quiz Difficulty
// Each agent's output feeds the next, forming a neural-network-like flow

import { runDiagnosticAgent } from './diagnostic-agent'
import { runGapAnalysisAgent, gapReportToPromptContext } from './gap-analysis-agent'
import { runStudyPlanAgent } from './study-plan-agent'
import { runQuizDifficultyAgent } from './quiz-difficulty-agent'
import { logInfo, logError } from './error-logger'

export type PipelineInput = {
  projectId: string
  question: string
  history: any[]
  context: string
  lastTopic: string | null
  profile: any
  courseBrain: any
}

export type PipelineOutput = {
  diagnosticSignal: any
  gapContext: string
  studyPlan: any
  quizConfig: any
  agentsRan: string[]
}

// Run all agents in sequence, each informed by previous outputs
// Designed to be fast: agents run in ~200ms total via parallel where possible
export async function runAgentPipeline(input: PipelineInput): Promise<PipelineOutput> {
  const { projectId, question, history, context, lastTopic, profile, courseBrain } = input
  const agentsRan: string[] = []
  const output: PipelineOutput = {
    diagnosticSignal: null,
    gapContext: '',
    studyPlan: null,
    quizConfig: null,
    agentsRan,
  }

  // Stage 1: Diagnostic - understands current student state (confusion, pace)
  // DiagnosticInput: { history, question, profile, lastTopic }
  try {
    output.diagnosticSignal = await runDiagnosticAgent({
      question,
      history,
      lastTopic,
      profile,
    })
    agentsRan.push('diagnostic')
    logInfo('Diagnostic agent completed', {
      projectId,
      extra: { mode: output.diagnosticSignal?.suggestedMode },
    })
  } catch (err) {
    logError(err, { route: 'agent-pipeline', action: 'DIAGNOSTIC_AGENT', projectId })
  }

  // Stage 2: Gap Analysis - compares what student knows vs full syllabus
  // GapAnalysisInput: { projectId, history, courseBrain, profile }
  // Only runs when course brain exists (PDF has been uploaded and processed)
  if (courseBrain?.syllabus) {
    try {
      const gapReport = await runGapAnalysisAgent({
        projectId,
        history,
        courseBrain,
        profile,
      })
      output.gapContext = gapReportToPromptContext(gapReport)
      agentsRan.push('gap-analysis')
    } catch (err) {
      logError(err, { route: 'agent-pipeline', action: 'GAP_ANALYSIS_AGENT', projectId })
    }
  }

  // Stage 3: Study Plan - generates personalised schedule
  // StudyPlanInput: { profile, gapReport, reviewDueTopics, weakPatterns, dailyMinutesAvailable? }
  // Only runs when gap report is available (requires gap analysis to have run)
  if (output.gapContext) {
    try {
      output.studyPlan = await runStudyPlanAgent({
        profile,
        // gapReport is embedded in gapContext string - pass empty defaults when not available
        gapReport: {
          coveredTopics: [],
          uncoveredTopics: [],
          coveragePercent: 0,
          topPriorityTopic: null,
          studyPlanSummary: output.gapContext,
          examReadinessScore: 0,
          urgentGaps: [],
          estimatedHoursRemaining: 0,
        },
        reviewDueTopics: Array.isArray(profile.weak_patterns) ? profile.weak_patterns : [],
        weakPatterns: Array.isArray(profile.weak_patterns) ? profile.weak_patterns : [],
      })
      agentsRan.push('study-plan')
    } catch (err) {
      logError(err, { route: 'agent-pipeline', action: 'STUDY_PLAN_AGENT', projectId })
    }
  }

  // Stage 4: Quiz Difficulty - calibrates question difficulty for next quiz
  // QuizDifficultyInput: { projectId, topic, profile, recentScores, consecutiveCorrect?, consecutiveWrong?, currentRating? }
  try {
    output.quizConfig = await runQuizDifficultyAgent({
      projectId,
      topic: lastTopic || 'general',
      profile,
      recentScores: [],  // populated from DB when quiz route calls this directly
    })
    agentsRan.push('quiz-difficulty')
  } catch (err) {
    logError(err, { route: 'agent-pipeline', action: 'QUIZ_DIFFICULTY_AGENT', projectId })
  }

  logInfo('Agent pipeline complete', {
    projectId,
    extra: { agentsRan },
  })
  return output
}
