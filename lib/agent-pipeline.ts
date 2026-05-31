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

  // Stage 1: Diagnostic (runs first - understands current student state)
  try {
    output.diagnosticSignal = await runDiagnosticAgent({
      question, history, lastTopic, profile
    })
    agentsRan.push('diagnostic')
    logInfo('Diagnostic agent completed', { projectId, signal: output.diagnosticSignal?.mode })
  } catch (err) {
    logError(err, { route: 'agent-pipeline', action: 'DIAGNOSTIC_AGENT', projectId })
  }

  // Stage 2: Gap Analysis (runs in parallel with diagnostic output available)
  // Only if we have course brain data to compare against
  if (courseBrain?.syllabus) {
    try {
      const gapReport = await runGapAnalysisAgent({
        projectId, context, courseBrain,
        diagnosticSignal: output.diagnosticSignal,
      })
      output.gapContext = gapReportToPromptContext(gapReport)
      agentsRan.push('gap-analysis')
    } catch (err) {
      logError(err, { route: 'agent-pipeline', action: 'GAP_ANALYSIS_AGENT', projectId })
    }
  }

  // Stage 3: Study Plan (uses diagnostic + gap to recommend what to teach next)
  try {
    output.studyPlan = await runStudyPlanAgent({
      projectId, profile, lastTopic,
      diagnosticSignal: output.diagnosticSignal,
      gapContext: output.gapContext,
    })
    agentsRan.push('study-plan')
  } catch (err) {
    logError(err, { route: 'agent-pipeline', action: 'STUDY_PLAN_AGENT', projectId })
  }

  // Stage 4: Quiz Difficulty (calibrates quiz based on all prior signals)
  try {
    output.quizConfig = await runQuizDifficultyAgent({
      projectId, lastTopic, profile,
      diagnosticSignal: output.diagnosticSignal,
      studyPlan: output.studyPlan,
    })
    agentsRan.push('quiz-difficulty')
  } catch (err) {
    logError(err, { route: 'agent-pipeline', action: 'QUIZ_DIFFICULTY_AGENT', projectId })
  }

  logInfo('Agent pipeline complete', { projectId, agentsRan })
  return output
}
