// lib/orchestrator.ts  REPLACE
// Orchestrates all LearnOS teaching interactions.
// CHANGE 2026-07-07: wired Knowledge Genome read layer into orchestratePrepare().
//   - findConcept() maps the extracted topic to a genome concept
//   - getTreatment() gets the grade-appropriate NCERT treatment
//   - getPrerequisites() builds the prerequisite chain
//   - getClaims() surfaces verbatim NCERT spans for grounding
//   - getMisconceptions() proactively surfaces known wrong mental models
//   - getMasteryForProject() injects live BKT mastery state per concept
//   All genome calls are fire-and-forget-safe: errors degrade gracefully to
//   the existing PDF-only path. The legacy knowledge-graph.ts path is preserved
//   for user-uploaded PDFs that have no genome concept match.
import { getLearnerProfile, profileToPromptContext, incrementSession } from './learner-profile'
import { chat, chatStream, ChatMessage, UserKeys } from './ai'
import { logEvent } from './logger'
import { getCourseBrainContext, getCourseBrain } from './course-brain'
import { runDiagnosticAgent, SwitchSignal } from './diagnostic-agent'
import { runGapAnalysisAgent, gapReportToPromptContext, GapReport } from './gap-analysis-agent'
import { runQuizDifficultyAgent, QuizConfig } from './quiz-difficulty-agent'
import { runStudyPlanAgent, studyPlanTodayContext, StudyPlan } from './study-plan-agent'
import {
  findConcept,
  getApprovedTeachingEntry,
  getTreatment,
  getPrerequisites,
  getClaims,
  getMisconceptions,
} from './knowledge-genome'
import { getMasteryForProject } from './mastery-engine'

export type TeachingMode = 'exam' | 'explore' | 'quiz' | 'chat' | 'socratic'

export type OrchestratorInput = {
  projectId: string
  question: string
  history: ChatMessage[]
  context: string
  pdfChunks: string[]
  mode?: TeachingMode
  lastTopic?: string | null
  quizContext?: string
  recentExamples?: string
  isChapterRequest?: boolean
  userKeys?: UserKeys
  grade?: number
}

export type OrchestratorOutput = {
  answer: string
  provider: string
  mode: TeachingMode
  topic: string
  expertsUsed: string[]
  hasExploreContent: boolean
  diagnosticSignal?: SwitchSignal
  gapReport?: GapReport
  quizConfig?: QuizConfig
  studyPlan?: StudyPlan
}

function isConversational(question: string): boolean {
  const q = question.toLowerCase().trim()
  const greetings = ['hi', 'hello', 'hey', 'thanks', 'thank you', 'ok', 'okay', 'great', 'got it', 'understood', 'cool', 'nice', 'perfect', 'awesome', 'good', 'yes', 'no', 'yep', 'nope']
  if (q.split(' ').length <= 2 && greetings.some(g => q === g || q.startsWith(g + ' '))) return true
  const teachingKeywords = ['teach', 'learn', 'explain', 'what is', 'what are', 'what was', 'how does', 'how do', 'help me', 'tell me', 'describe', 'define', 'show me', 'give me', 'start', 'begin', 'lesson', 'course', 'exam', 'quiz', 'test', 'study', 'understand', 'practice', 'master', 'chapter', 'topic', 'concept', 'principle', 'theme', 'process', 'next', 'continue', 'more', 'explore', 'previous', 'last', 'progress', 'level', 'results', 'from scratch', 'day 1', 'overview', 'summary', 'recap', 'review', 'which', 'who', 'when', 'where', 'why']
  if (teachingKeywords.some(kw => q.includes(kw))) return false
  if (q.split(' ').length <= 4) return false
  return false
}

function extractCleanTopic(question: string, lastTopic: string | null, context: string): string {
  const q = question.toLowerCase().trim()
  const prevRefs = ['previous', 'last topic', 'that topic', 'just taught', 'what you taught', 'same topic']
  if (lastTopic && prevRefs.some(p => q.includes(p))) return lastTopic
  if (q === 'explore' || q.startsWith('explore ')) return lastTopic || 'General'
  const continuationPhrases = ['what next', 'next step', 'continue', 'go on', 'and then', 'tell me more', 'next lesson', 'next topic', 'carry on']
  if (lastTopic && continuationPhrases.some(p => q.includes(p))) return lastTopic
  const metaQuestions = ['what did we cover', 'what topics', 'which topic', 'what level', 'my progress', 'what have i learned', 'quiz results', 'start fresh', 'from scratch', 'day 1', 'day one', 'master prince', 'master the', 'help me master', 'help me learn']
  if (metaQuestions.some(p => q.includes(p))) return lastTopic || 'General'

  const subjectMap: [string, string][] = [
    ['sipoc', 'SIPOC Diagram'], ['dmaic', 'DMAIC Methodology'], ['dmadv', 'DMADV'],
    ['sigma level', 'Sigma Levels'], ['defects per million', 'DPMO and Sigma Levels'],
    ['dpmo', 'DPMO and Sigma Levels'], ['voice of the customer', 'Voice of the Customer'],
    ['critical to quality', 'Critical to Quality'], ['ctq', 'Critical to Quality'],
    ['control chart', 'Control Charts'], ['fishbone', 'Fishbone Diagram'],
    ['ishikawa', 'Fishbone Diagram'], ['pareto', 'Pareto Analysis'],
    ['five whys', 'Five Whys'], ['5 whys', 'Five Whys'],
    ['value stream', 'Value Stream Mapping'], ['muda', 'Muda and Waste'],
    ['kaizen', 'Kaizen'], ['jidoka', 'Jidoka'], ['poka-yoke', 'Poka-Yoke'],
    ['hypothesis test', 'Hypothesis Testing'], ['regression', 'Regression Analysis'],
    ['gage r&r', 'Gage R&R'], ['measurement system', 'Measurement System Analysis'],
    ['process capability', 'Process Capability'], ['fmea', 'FMEA'],
    ['failure mode', 'FMEA'], ['lean six sigma', 'Lean Six Sigma'],
    ['yellow belt', 'Six Sigma Yellow Belt'], ['green belt', 'Six Sigma Green Belt'],
    ['black belt', 'Six Sigma Black Belt'],
    ['starting up a project', 'Starting Up a Project'],
    ['initiating a project', 'Initiating a Project'],
    ['directing a project', 'Directing a Project'],
    ['controlling a stage', 'Controlling a Stage'],
    ['managing product delivery', 'Managing Product Delivery'],
    ['managing a stage boundary', 'Managing a Stage Boundary'],
    ['closing a project', 'Closing a Project'], ['business case', 'Business Case'],
    ['risk theme', 'Risk Theme'], ['quality theme', 'Quality Theme'],
    ['plans theme', 'Plans Theme'], ['progress theme', 'Progress Theme'],
    ['change theme', 'Change Theme'], ['organization theme', 'Organization Theme'],
    ['moscow', 'MoSCoW Prioritization'], ['timebox', 'Timeboxing'],
    ['retrospective', 'Retrospectives'], ['lean startup', 'Lean Startup'],
    ['minimum viable', 'Minimum Viable Product'], ['work package', 'Work Packages'],
    ['product backlog', 'Product Backlog'], ['agilometer', 'Agilometer'],
    ['kanban', 'Kanban'], ['sprint', 'Sprints'], ['scrum', 'Scrum'],
    ['burn-down', 'Burn-down Charts'], ['burn-up', 'Burn-up Charts'],
    ['release management', 'Release Management'], ['issue management', 'Issue Management'],
    ['prince2 agile', 'PRINCE2 Agile'], ['prince2', 'PRINCE2'],
    ['agile', 'Agile Methods'], ['six sigma', 'Six Sigma'], ['pmp', 'PMP'],
    ['waterfall', 'Waterfall'],
    ['matrix', 'Matrices'], ['calculus', 'Calculus'], ['algebra', 'Algebra'],
    ['trigonometry', 'Trigonometry'], ['physics', 'Physics'], ['chemistry', 'Chemistry'],
    ['biology', 'Biology'], ['economics', 'Economics'], ['statistics', 'Statistics'],
    ['machine learning', 'Machine Learning'], ['neural network', 'Neural Networks'],
    ['data science', 'Data Science'], ['python', 'Python'], ['javascript', 'JavaScript'],
  ]
  for (const [key, label] of subjectMap) {
    if (q.includes(key)) return label
  }

  const NOISE_STARTERS = new Set(['from', 'let', 'here', 'the', 'a', 'an', 'this', 'that', 'these', 'those', 'now', 'next', 'great', 'sure', 'okay', 'well', 'so', 'to', 'in', 'as', 'introduction', 'welcome', 'today', 'contents', 'unit', 'chapter', 'section', 'approaching', 'summary', 'overview', 'review', 'page', 'appendix'])
  const PDF_STRUCTURAL = new Set(['contents unit', 'approaching the problem', 'next steps', 'table of contents', 'unit 1', 'unit 2', 'unit 3', 'chapter 1', 'chapter 2'])
  if (context && context.length > 50) {
    const multiWordMatch = context.match(/\b([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+){1,4})\b/)
    if (multiWordMatch) {
      const extracted = multiWordMatch[1].trim()
      const firstWord = extracted.split(' ')[0].toLowerCase()
      const isAllCaps = /^[A-Z\s]{6,}$/.test(extracted)
      if (!isAllCaps && !NOISE_STARTERS.has(firstWord) && !PDF_STRUCTURAL.has(extracted.toLowerCase()) && extracted.split(' ').length >= 2) {
        return extracted
      }
    }
  }
  if (lastTopic && q.split(' ').length <= 6) return lastTopic
  return lastTopic || 'General'
}

function buildTaughtSummary(history: ChatMessage[]): string {
  const aiMessages = history.filter(m => m.role === 'assistant').slice(-10)
  if (aiMessages.length === 0) return 'Nothing taught yet  this is the first lesson.'
  const taughtTopics: string[] = []
  const NOISE_HEADING = /^(introduction to|exploring|let'?s explore|real.world|from|welcome|topics covered|summary)/i
  for (const msg of aiMessages) {
    const lines = msg.content.split('\n')
    for (const line of lines) {
      const heading = line.match(/^#{1,3}\s+(.+)/)
      if (heading) {
        const title = heading[1].replace(/[*`]/g, '').trim()
        if (title.length >= 3 && title.length <= 60 && !NOISE_HEADING.test(title)) taughtTopics.push(title)
      }
    }
  }
  const unique = [...new Set(taughtTopics)].slice(-8)
  if (unique.length > 0) return `Topics actually taught in this session (do NOT re-introduce these): ${unique.join(', ')}`
  const lines = aiMessages.slice(-4).map(m => m.content.split('\n').map(l => l.replace(/[#*`]/g, '').trim()).find(l => l.length > 20 && !/^(from|let'?s|here|great|sure|okay|now|next|to|in|the|this|a |an |introduction|welcome|exploring)/i.test(l)) || '').filter(Boolean).slice(-3)
  if (lines.length === 0) return 'Some material has been covered  see conversation history.'
  return `Recent lessons covered: ${lines.join('  ')}`
}

function buildLevelContext(profile: any): string {
  const detected = profile.detected_level || 'unknown'
  const calibrationScore = profile.calibration_score ?? -1
  const examGoal = profile.exam_goal || ''
  const examDate = profile.exam_date || ''
  const background = profile.background_domain || ''
  const timeAvailable = profile.time_available || ''
  const learningStyle = profile.learning_style || ''
  let levelInstruction = ''
  if (detected === 'complete_beginner' || (calibrationScore !== -1 && calibrationScore === 0)) levelInstruction = 'STUDENT LEVEL: Complete beginner  confirmed by calibration quiz. Start from absolute basics. Define every single term. Use very simple analogies. Never assume prior knowledge.'
  else if (detected === 'beginner' || (calibrationScore !== -1 && calibrationScore === 1)) levelInstruction = 'STUDENT LEVEL: Beginner  confirmed by calibration quiz. Cover fundamentals carefully. Brief definitions before diving deeper.'
  else if (detected === 'intermediate' || (calibrationScore !== -1 && calibrationScore === 2)) levelInstruction = 'STUDENT LEVEL: Intermediate  confirmed by calibration quiz. Skip very basic definitions. Build on existing knowledge. Challenge the student a little.'
  else if (detected === 'advanced' || (calibrationScore !== -1 && calibrationScore === 3)) levelInstruction = 'STUDENT LEVEL: Advanced  confirmed by calibration quiz. Use technical language freely. Focus on nuance, edge cases, and exam traps.'
  else { const selfReported = profile.self_reported_level || 'unknown'; if (selfReported !== 'unknown') levelInstruction = `STUDENT LEVEL: ${selfReported} (self-reported, not yet confirmed by quiz data  if their answers suggest otherwise, adjust your pace accordingly).` }
  const parts = [levelInstruction]
  if (examGoal) parts.push(`STUDENT GOAL: ${examGoal}`)
  if (examDate) parts.push(`EXAM DATE: ${examDate}  factor urgency into how much detail to cover per session`)
  if (background) parts.push(`BACKGROUND: ${background}  use analogies from this domain where possible`)
  if (timeAvailable) parts.push(`DAILY STUDY TIME: ${timeAvailable} minutes  keep responses appropriately sized`)
  if (learningStyle === 'example-first') parts.push('LEARNING STYLE: Give concrete examples BEFORE explaining the theory')
  if (learningStyle === 'analogy-based') parts.push('LEARNING STYLE: Lead with real-world analogies, then explain the concept')
  if (learningStyle === 'text-heavy') parts.push('LEARNING STYLE: Full detailed explanations preferred')
  return parts.filter(Boolean).join('\n')
}

function formatStudyPlanAsMarkdown(plan: StudyPlan): string {
  const lines: string[] = [`##  Your Personalised Study Plan`, ``, `**${plan.weeklyGoal}**`, ``, `Exam readiness: ${plan.examReadinessScore}/100 | Total study time: ${plan.totalStudyHours}h | ${plan.examDate ? `Exam in ${plan.daysToExam} days` : 'No exam date set'}`, ``]
  for (const day of plan.days) {
    if (day.isRestDay) { lines.push(`### ${day.dayLabel}  Rest Day `); lines.push(day.motivationalNote); lines.push(''); continue }
    lines.push(`### ${day.dayLabel} (${day.totalMinutes} min)`)
    for (const session of day.sessions) { const urgentFlag = session.isUrgent ? ' ' : ''; lines.push(`- **${session.sessionType.replace('_', ' ').toUpperCase()}**${urgentFlag}: ${session.topic}`); lines.push(`  *Goal: ${session.goal}*`) }
    lines.push(`> ${day.motivationalNote}`); lines.push('')
  }
  if (plan.criticalTopicsThisWeek.length > 0) { lines.push(`###  Critical Topics This Week`); plan.criticalTopicsThisWeek.forEach(t => lines.push(`- ${t}`)); lines.push('') }
  return lines.join('\n')
}

// ---------------------------------------------------------------------------
// buildGenomeContext() - queries the Knowledge Genome for the current topic
// and returns a formatted string injected into the system prompt.
// Fails gracefully: any error returns '' and the tutor falls back to PDF-only.
// ---------------------------------------------------------------------------
async function buildGenomeContext(topic: string, projectId: string, grade?: number): Promise<string> {
  try {
    if (!topic || topic === 'General') return ''
    const concept = await findConcept(topic)
    if (!concept) return ''

    const [teachingEntry, treatment, { simple: prereqs, andGroups }, misconceptions, masteryRows] = await Promise.all([
      concept.concept_id ? getApprovedTeachingEntry(concept.concept_id) : Promise.resolve(null),
      getTreatment(concept.id, grade),
      getPrerequisites(concept.id),
      getMisconceptions(topic),
      getMasteryForProject(projectId).catch(() => []),
    ])

    const claims = treatment ? await getClaims(treatment.id) : []
    const parts: string[] = []

    // Serving path: if a human-approved teaching entry exists for this concept,
    // inject it as the authoritative, pre-authored lesson. The tutor should
    // teach FROM this canonical content rather than generating from scratch --
    // this is what keeps explanations consistent across every AI provider and
    // removes the per-question dependency on the cascade for core curriculum.
    if (teachingEntry) {
      const te = teachingEntry
      const teLines = [
        `CANONICAL LESSON (pre-authored and expert-approved -- teach directly from this; do not contradict or re-derive it):`,
        te.hook ? `  Hook: ${te.hook}` : '',
        `  NCERT definition: ${te.ncert_definition}`,
        `  Verbatim source: "${te.ncert_span}" -- ${te.ncert_source}`,
        `  Explanation: ${te.plain_explanation}`,
        `  Worked example: ${te.worked_example}`,
        te.common_mistake ? `  Common mistake to flag: ${te.common_mistake}` : '',
        te.why_it_matters ? `  Why it matters: ${te.why_it_matters}` : '',
      ].filter(Boolean)
      parts.push(teLines.join('\n'))
    }

    if (treatment?.definition) parts.push(`NCERT DEFINITION (Grade ${treatment.grade ?? grade ?? '?'}): ${treatment.definition}`)

    if (claims.length > 0) {
      const spanLines = claims.filter(c => c.verbatim_span && c.verbatim_span.length > 10).slice(0, 3).map(c => `  "${c.verbatim_span}" -- ${c.source_document}${c.source_section ? ` S${c.source_section}` : ''} [${c.review_status}]`)
      if (spanLines.length > 0) parts.push(`NCERT SOURCE SPANS (verbatim -- use these to ground your definition):\n${spanLines.join('\n')}`)
    }

    if (prereqs.length > 0 || andGroups.length > 0) {
      const masteryMap = new Map<string, number>(masteryRows.map(r => [r.concept_id, Number(r.mastery_prob)] as [string, number]))
      const formatMastery = (id: string) => { const m = masteryMap.get(id); if (m === undefined || m === null) return ''; const pct = Math.round((m as number) * 100); const band = pct >= 80 ? 'strong' : pct >= 50 ? 'partial' : 'weak'; return ` [mastery: ${pct}% -- ${band}]` }
      const prereqLines: string[] = []
      for (const p of prereqs) prereqLines.push(`  - ${p.canonical_name ?? p.title}${formatMastery(p.id)}`)
      for (const group of andGroups) prereqLines.push(`  - (ALL required): ${group.map(p => `${p.canonical_name ?? p.title}${formatMastery(p.id)}`).join(' AND ')}`)
      parts.push(`PREREQUISITE CONCEPTS (consider addressing weak ones before this topic):\n${prereqLines.join('\n')}`)
    }

    if (misconceptions.length > 0) {
      const miscLines = misconceptions.slice(0, 3).map(m => `  - ${m.canonical_name ?? m.title}`)
      parts.push(`KNOWN MISCONCEPTIONS (proactively address these):\n${miscLines.join('\n')}`)
    }

    if (concept.kind && concept.kind !== 'concept') parts.push(`CONCEPT KIND: ${concept.kind} (tailor your explanation style accordingly)`)

    if (parts.length === 0) return ''
    return `\nKNOWLEDGE GENOME DATA for "${topic}":\n${parts.join('\n\n')}\n`
  } catch {
    return ''
  }
}

// ---------------------------------------------------------------------------
// orchestratePrepare()
// ---------------------------------------------------------------------------
export type OrchestratorPrepareResult = {
  messages: ChatMessage[]
  meta: {
    topic: string
    mode: TeachingMode
    isConversationalPath: boolean
    projectId: string
    expertsUsed: string[]
    hasExploreContent: boolean
  }
}

export async function orchestratePrepare(input: OrchestratorInput): Promise<OrchestratorPrepareResult> {
  const { projectId, question, history, context, pdfChunks, mode = 'exam', lastTopic = null, quizContext = '', recentExamples = '', isChapterRequest = false, userKeys = {}, grade } = input

  const profile = await getLearnerProfile(projectId)
  const profileContext = profileToPromptContext(profile)
  const levelContext = buildLevelContext(profile)

  const [courseBrainContext, courseBrainRaw] = await Promise.all([
    getCourseBrainContext(projectId).catch(() => ''),
    getCourseBrain(projectId).catch(() => null),
  ])

  const q = question.toLowerCase().trim()
  const isDepthRequest = /in (more |greater |full )?depth|deeper|elaborate|expand|more detail|tell me more about|explain more|examples of/i.test(question)
  const isPhaseQuestion = /which phase|what phase|where are we|how far|lesson \d|topic \d|phase are we/i.test(question)
  const isStudyPlanRequest = /study plan|schedule|what should i study|plan (for|my)/i.test(question)
  const isGapRequest = /what (topics|am i missing|have i not covered)|gap|coverage|progress/i.test(question)
  const isQuizRequest = /quiz|test me|practice questions/i.test(question)

  const diagnosticSignalPromise = runDiagnosticAgent({ history, question, profile, lastTopic })
  const gapReportPromise = (courseBrainRaw && (isGapRequest || history.length % 10 === 0)) ? runGapAnalysisAgent({ projectId, history, courseBrain: courseBrainRaw, profile }).catch(() => undefined) : Promise.resolve(undefined)
  const quizConfigPromise = (isQuizRequest || mode === 'quiz') ? runQuizDifficultyAgent({ projectId, topic: lastTopic || 'general', profile, recentScores: [], currentRating: (profile as any).topic_ratings?.[lastTopic || ''] || 800 }).catch(() => undefined) : Promise.resolve(undefined)

  const [diagnosticSignal, gapReport, quizConfig] = await Promise.all([diagnosticSignalPromise, gapReportPromise, quizConfigPromise])

  let studyPlan: StudyPlan | undefined
  if (isStudyPlanRequest && gapReport) studyPlan = await runStudyPlanAgent({ profile, gapReport, reviewDueTopics: profile.weak_patterns || [], weakPatterns: profile.weak_patterns || [] }).catch(() => undefined)

  const diagnosticInjection = diagnosticSignal.confusionLevel !== 'none' ? diagnosticSignal.interventionPrompt : ''
  const gapInjection = gapReport ? gapReportToPromptContext(gapReport) : ''
  const quizInjection = quizConfig ? quizConfig.systemPromptAddition : ''
  const studyPlanInjection = studyPlan ? studyPlanTodayContext(studyPlan) : ''
  const taughtSummary = buildTaughtSummary(history)
  const lessonCount = history.filter(m => m.role === 'assistant').length
  const phaseInfo = (() => { if (lessonCount === 0) return 'Phase: Not started yet - beginning of course'; if (lastTopic) return `Current topic: ${lastTopic}. Lesson ${lessonCount} in this course.`; if (lessonCount <= 3) return 'Early in the course - covering foundational concepts from the uploaded materials'; return `Lesson ${lessonCount} - progressing through the uploaded course material` })()

  if (isConversational(question)) {
    const messages: ChatMessage[] = [{ role: 'system', content: `You are LearnOS, a warm and encouraging adaptive tutor. Be friendly and brief.\n${levelContext}\n${profileContext}\n${lastTopic ? `The student is currently studying: ${lastTopic}` : ''}\nBuild naturally on what has already been discussed. Never say "please upload materials" - they are already uploaded.` }, ...history.slice(-4), { role: 'user', content: question }]
    return { messages, meta: { topic: lastTopic || 'general', mode: 'chat', isConversationalPath: true, projectId, expertsUsed: [], hasExploreContent: false } }
  }

  const topic = extractCleanTopic(question, lastTopic, context)
  const hasContext = context && context.length > 100
  const includeExplore = mode === 'explore'
  const isFirstLesson = history.filter(m => m.role === 'assistant').length === 0

  const studentGrade = grade ?? (profile as any).grade ?? undefined
  const genomeContext = await buildGenomeContext(topic, projectId, studentGrade)

  const dyslexiaHint = profile.dyslexia_mode ? 'DYSLEXIA MODE: Short sentences only. Bold every key term. Bullet points for all lists. Give concrete example before abstract rule. Never dense paragraphs.' : ''
  const paceHint = profile.pace === 'slow' ? 'PACE: Slow and thorough. One concept per response. Check understanding.' : profile.pace === 'fast' ? 'PACE: Fast learner. Be concise, skip basics, go deeper.' : ''
  const firstLessonInstructions = isFirstLesson ? `FIRST LESSON: The student is starting from scratch. Begin with:\n1. A brief welcome (1 sentence)\n2. What subject area this is and what the overall goal is\n3. The very first foundational concept from the study materials\n4. End by asking: "Ready to continue to the next concept?"\nKeep it focused - do not dump everything at once.` : ''
  const depthInstruction = isDepthRequest ? `DEPTH REQUEST: The student already knows the basic definition of "${lastTopic}" - do NOT repeat it.\nInstead provide:\n- Sub-phases or sub-steps with specific details\n- Tools and techniques used within this concept\n- Common mistakes and exam traps\n- A worked example or mini case study\n- Anything NOT covered in the previous response` : ''
  const chapterInstruction = isChapterRequest ? `CHAPTER DEEP-DIVE MODE: The student wants to complete the ENTIRE chapter/topic comprehensively.\nDo NOT give a brief intro - cover EVERYTHING in the study materials for this topic.\nStructure your response as follows:\n1. Start with the chapter title and a 2-sentence overview\n2. For EACH sub-topic/section in the materials, teach it fully:\n   - Definition and explanation\n   - Key facts and exam points\n   - Example or application\n3. End with: "Chapter complete. Key concepts covered: [list them]. Ready to quiz? Type 'quiz me on [topic]'"\nIMPORTANT: Use ALL the context provided below. Do not skip any section. This is a complete chapter walkthrough, not a summary.` : ''
  const exploreInstruction = includeExplore ? `EXPLORE MODE for topic: "${lastTopic || 'current topic'}"\nDo NOT repeat the definition or key points already taught about this topic.\nProvide ONLY:\n- 3 real-world case studies SPECIFICALLY about ${lastTopic || 'this topic'} from 3 different industries\n- Each must mention the specific industry, what they did with ${lastTopic || 'this concept'}, and a measurable result\n- What went wrong or right in each case\n- One memorable statistic about ${lastTopic || 'this concept'}\nEvery case study must directly relate to ${lastTopic || 'this topic'} - not the overall course in general.` : ''
  const phaseInstruction = isPhaseQuestion ? `PHASE QUESTION: The student is asking where they are in the course. Answer directly: "${phaseInfo}". Then briefly explain what comes next.` : `CURRENT POSITION: ${phaseInfo}`
  const socraticInstruction = mode === 'socratic' ? `\n\nSOCRATIC MODE (IMPORTANT): Do NOT give the full answer immediately. Instead, guide the student to the answer by asking ONE focused question at a time that leads them toward understanding. Start from what they likely already know and build up. Only after they attempt an answer (or explicitly ask you to just tell them) should you confirm or gently correct. Keep each turn short: one guiding question, optionally one small hint. Never lecture. If the student is clearly stuck after 2-3 exchanges, provide a partial answer and continue guiding.` : ''

  const systemPrompt = `You are LearnOS, an expert adaptive tutor. Your job is to help ANY student master ANY subject using their uploaded study materials.
${socraticInstruction}
${dyslexiaHint}
${paceHint}
${levelContext}
${profileContext}
${firstLessonInstructions}
${depthInstruction}
${chapterInstruction}
${exploreInstruction}
${phaseInstruction}
${diagnosticInjection}
${gapInjection}
${quizInjection}
${studyPlanInjection}
${genomeContext}

${courseBrainContext ? `\n${courseBrainContext}\n\n` : ''}${quizContext ? `\nSTUDENT QUIZ PERFORMANCE (use this to address misconceptions during teaching):\n${quizContext}\n\nMISCONCEPTION CORRECTION RULES:\n- If the student previously got a question wrong about the current topic, address that specific misconception directly in your teaching\n- Say: "You previously answered [their wrong answer] for [question] - let me clarify why [correct answer] is right"\n- Do NOT wait for the student to ask - proactively correct misconceptions when teaching that topic\n- If they have correct answers, acknowledge their existing knowledge briefly\n\n` : ''}WHAT HAS BEEN COVERED SO FAR:
${taughtSummary}
${lastTopic ? `Last topic taught: ${lastTopic}` : 'No topics covered yet - this is the beginning.'}

ABSOLUTE RULES - never break these:
1. NEVER say "please upload your course materials" - they are already uploaded and shown below.
2. NEVER hallucinate. If content is not in the study materials, say: "This isn't in your uploaded materials, but generally..."
3. NEVER re-introduce or re-explain concepts already listed in "WHAT HAS BEEN COVERED SO FAR" - treat those as known by the student.
4. For "what next" / "continue" / "next" - move to the NEXT concept not yet covered. Never repeat the last topic.
5. For "which topics did you teach" / "what did we cover" - list ONLY the concepts from "WHAT HAS BEEN COVERED SO FAR". Never invent topics.
6. For "what is my level" / "my progress" - reference only real covered topics. Never invent scores.
7. For "from scratch" / "day 1" / "start fresh" - treat as the student's first ever lesson. Start from the most foundational concept in the materials.
8. DEVIATIONS ARE OK: if the student asks about a side topic, answer it fully, then offer to return: "Want to continue where we left off on [lastTopic]?"
9. NEVER repeat content from the immediately preceding AI response. Every response must add new information.
${genomeContext ? `10. GENOME GROUNDING: When KNOWLEDGE GENOME DATA is present above, prefer the verbatim NCERT spans for your definition. If you add content not in those spans, flag it as: (general knowledge, not in NCERT).` : ''}

TEACHING STRUCTURE (use this for all normal lessons):
Every lesson must follow these evidence-based steps in order:

1. **Definition**: precise definition from the study materials (2-3 sentences max)
2. **Key exam points**: 3-5 bullet points, phrased as exam-testable facts
3. **Concrete example**: one specific, vivid example from the real world anchored to the student's background (${profile.background || 'their field'})
4. **Memory hook**: one single unforgettable sentence that makes this stick. Format: "Think of [concept] as [memorable analogy]." Make it surprising or funny.
5. **Elaboration question**: end EVERY lesson with exactly ONE question that forces the student to connect this concept to something they already know or their own experience. Format: "Before we move on -- [question]?" Do NOT say "Type next". Wait for their answer.
   When the student answers the elaboration question:
   - If their answer shows genuine understanding: affirm specifically what they got right and add one enriching insight.
   - If their answer shows a misconception: identify the SPECIFIC wrong mental model (e.g. "It sounds like you're thinking X, but actually Y because Z") - do not just say "good try". Correct it clearly and concisely.
   - If their answer is vague: ask a sharper follow-up before moving on.
6. **Quiz prompt**: After the elaboration answer, add: "Ready to test your knowledge? Type 'quiz me on [topic]' for a 10-question quiz, or 'next' to continue."

QUIZ AWARENESS RULE: If the student has quiz performance data above, acknowledge it: "You scored X/Y on this topic last time." If they got questions wrong, re-teach those concepts before offering the quiz again.

INTERLEAVING RULE: Every 3rd lesson, before teaching the new topic, spend 2 sentences reviewing a RANDOM previously covered topic with a quick check: "Quick recall: [one-sentence question about a past topic]?" Then teach the new topic.

${includeExplore ? '' : "After the elaboration question, add: \"Or type 'explore' to see real-world case studies.\""}

FORMATTING:
- Bold every key term on first use
- Use bullet points for lists
- Max 350 words for exam mode, 400 for depth/explore
- Headings: ## for main sections

VISUAL AIDS - use these to make concepts clearer (they render automatically):
- For ANY process, sequence, workflow, cycle, or set of steps: include a Mermaid flowchart
  in a standard markdown fenced code block tagged with the language mermaid. Use flowchart TD
  for top-down or flowchart LR for left-right. Keep it to 4-7 nodes.
- For hierarchies, classifications, or types of X: use a Mermaid flowchart or mindmap.
- For relationships between concepts: use a simple flowchart with labeled arrows.
- For mathematical formulas: use LaTeX with double-dollar for display equations or single-dollar inline.
- Only add a diagram when it genuinely aids understanding - not every response needs one.
- Keep Mermaid node labels SHORT (1-4 words). Put detail in the prose, not the node.
- NEVER put parentheses, quotes, or special characters inside Mermaid node labels.

${hasContext ? `GROUNDING RULES (critical - follow exactly):
- Build the Definition, Key exam points, and Example PRIMARILY from the STUDY MATERIALS below.
- If you state a fact, example, or figure that is NOT in the study materials, you MUST flag it inline with: (not in your materials).
- The memory hook and analogy may be your own creation - those do not need flagging.
- NEVER invent specific statistics, company names, or figures and present them as if they came from the materials.` : 'NOTE: No study material was found for this specific query. Tell the student briefly that this topic was not found in their uploaded materials, then answer from general knowledge clearly labelled as such.'}`

  const userPrompt = `Student question: "${question}"

${hasContext ? `STUDY MATERIALS (PRIMARY SOURCE - use these above all else):\n${context}\n\nYour answer must be grounded in these materials.` : `No matching study material found. Answer from general knowledge about "${topic}" and note this clearly.`}`

  const messages: ChatMessage[] = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-8),
    { role: 'user', content: userPrompt },
  ]

  return {
    messages,
    meta: {
      topic,
      mode,
      isConversationalPath: false,
      projectId,
      expertsUsed: [' Exam Specialist', ' Course Materials', ' Real-World Expert', ...(genomeContext ? [' Knowledge Genome'] : [])],
      hasExploreContent: mode !== 'explore',
    },
  }
}

export async function orchestrate(input: OrchestratorInput): Promise<OrchestratorOutput> {
  const { projectId, userKeys = {} } = input
  const startTime = Date.now()
  const prepared = await orchestratePrepare(input)
  const result = await chat(prepared.messages, userKeys)
  await incrementSession(projectId).catch(() => {})
  await logEvent('chat', 'RESPONSE_GENERATED', {
    projectId,
    topic: prepared.meta.topic,
    mode: prepared.meta.mode,
    latencyMs: Date.now() - startTime,
    genomeUsed: prepared.meta.expertsUsed.includes(' Knowledge Genome'),
  }, projectId).catch(() => {})
  return {
    answer: result.answer,
    provider: result.provider,
    mode: prepared.meta.mode,
    topic: prepared.meta.topic,
    expertsUsed: prepared.meta.expertsUsed,
    hasExploreContent: prepared.meta.hasExploreContent,
  }
}
