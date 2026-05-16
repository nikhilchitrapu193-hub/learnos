// lib/expert-panel.ts
import { chat } from './ai'
import { LearnerProfile } from './learner-profile'

export type ExpertPanel = {
  topic: string
  experts: { name: string; role: string; emoji: string }[]
  examAnswer: string
  exploreContent: string
}

// Single AI call that generates experts AND synthesises one unified response
export async function buildExpertPanel(
  topic: string,
  question: string,
  context: string,
  profile: LearnerProfile,
  includeExplore: boolean = false
): Promise<ExpertPanel> {

  const interestHint = profile.interest_anchors?.length > 0
    ? `Student interests: ${profile.interest_anchors.join(', ')}.`
    : ''

  const dyslexiaHint = profile.dyslexia_mode
    ? 'IMPORTANT: Student has dyslexia. Use short sentences. Bold key terms with **bold**. Use bullet points. Give examples before abstract rules.'
    : ''

  const paceHint = profile.pace === 'slow'
    ? 'Teaching pace: slow and thorough. One concept at a time.'
    : profile.pace === 'fast'
    ? 'Teaching pace: fast. Skip basic definitions.'
    : ''

  const exploreInstruction = includeExplore
    ? `Also include an EXPLORE section showing 2-3 real-world applications beyond the exam — how this topic appears in other fields.`
    : `End with one sentence: "💡 Type 'explore' to see how this applies in the real world."`

  const systemPrompt = `You are LearnOS, an expert adaptive tutor. You synthesise knowledge from multiple expert perspectives into ONE clear, unified teaching response.

You internally consult 3 expert viewpoints:
1. An academic examiner — what must the student write in the exam
2. A real-world practitioner — how this applies in practice  
3. A domain expert relevant to the student's interests: ${interestHint || 'general interest'}

${dyslexiaHint}
${paceHint}

Rules:
- Write ONE unified response. Do NOT label sections with expert names.
- Start with the exam-safe definition (what to write in the exam)
- Follow with a real-world example or analogy
- Use markdown formatting: **bold** key terms, bullet points for lists
- Maximum 400 words for exam mode
${exploreInstruction}

At the very end, on a new line, output this JSON (do not include it in the main text):
EXPERTS_JSON:{"experts":[{"name":"name","role":"role","emoji":"emoji"}]}`

  const userPrompt = `Topic: ${topic}
Student question: ${question}
${context ? `\nRelevant study material:\n${context}` : ''}`

  const result = await chat([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ])

  // Extract experts JSON from end of response
  let experts = [
    { name: 'Academic Examiner', role: 'Professor', emoji: '🎓' },
    { name: 'Practitioner', role: 'Industry Expert', emoji: '💼' },
    { name: 'Domain Expert', role: 'Specialist', emoji: '⚡' },
  ]

  let mainAnswer = result.answer

  const jsonMarker = result.answer.indexOf('EXPERTS_JSON:')
  if (jsonMarker !== -1) {
    const jsonStr = result.answer.slice(jsonMarker + 13).trim()
    mainAnswer = result.answer.slice(0, jsonMarker).trim()
    try {
      const parsed = JSON.parse(jsonStr)
      if (parsed.experts) experts = parsed.experts
    } catch {}
  }

  // Separate explore content if present
  let examAnswer = mainAnswer
  let exploreContent = ''

  const exploreMarker = mainAnswer.indexOf('## 🌍')
  if (exploreMarker !== -1) {
    examAnswer = mainAnswer.slice(0, exploreMarker).trim()
    exploreContent = mainAnswer.slice(exploreMarker).trim()
  }

  return { topic, experts, examAnswer, exploreContent }
}

// Extract topic from a question — lightweight, single call
export async function extractTopic(question: string, context: string): Promise<string> {
  // Try to extract topic without an AI call first (faster)
  const quickTopics = [
    'prince2', 'agile', 'scrum', 'kanban', 'waterfall',
    'matrix', 'algebra', 'calculus', 'physics', 'chemistry',
    'biology', 'history', 'economics', 'statistics',
  ]
  const lower = question.toLowerCase()
  for (const t of quickTopics) {
    if (lower.includes(t)) return t.charAt(0).toUpperCase() + t.slice(1)
  }

  // Fall back to AI for unknown topics
  const result = await chat([
    {
      role: 'system',
      content: 'Extract the main academic topic from this student question. Return ONLY 2-4 words. No punctuation.',
    },
    { role: 'user', content: `"${question}"` },
  ])

  return result.answer.trim().slice(0, 50)
}