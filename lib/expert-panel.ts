// lib/expert-panel.ts
import { chat } from './ai'
import { LearnerProfile } from './learner-profile'

export type Expert = {
  name: string
  role: string
  emoji: string
  angle: string
  explanation: string
  isExamSafe: boolean
  isExploreOnly: boolean
}

export type ExpertPanel = {
  topic: string
  experts: Expert[]
  examAnswer: string
  exploreContent: string
}

// Step 1: Ask AI to generate relevant experts for a topic
async function generateExperts(
  topic: string,
  profile: LearnerProfile
): Promise<{ name: string; role: string; emoji: string; angle: string; isExploreOnly: boolean }[]> {

  const interestHint = profile.interest_anchors?.length > 0
    ? `The student is interested in: ${profile.interest_anchors.join(', ')}.`
    : ''

  const result = await chat([
    {
      role: 'system',
      content: 'You are an expert panel curator. Always respond with valid JSON only. No markdown, no explanation outside JSON.'
    },
    {
      role: 'user',
      content: `Topic to teach: "${topic}"
${interestHint}

Generate 4 expert personas to teach this topic from different angles.

Rules:
- Expert 1: ALWAYS a pure academic/examiner who gives the exam-safe definition. isExploreOnly: false
- Expert 2: A real-world practitioner in an interesting field. isExploreOnly: false  
- Expert 3: Someone from a field the student finds interesting (use their interests if provided). isExploreOnly: false
- Expert 4: A cutting-edge researcher or cross-domain expert for deep exploration. isExploreOnly: true

Return ONLY this JSON:
{
  "experts": [
    {
      "name": "Dr. Sarah Chen",
      "role": "University Professor",
      "emoji": "🎓",
      "angle": "The exam-safe definition and rules you must know",
      "isExploreOnly": false
    }
  ]
}`
    }
  ])

  try {
    const cleaned = result.answer.replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(cleaned)
    return parsed.experts
  } catch {
    // Fallback experts if parsing fails
    return [
      { name: 'Professor', role: 'Academic Expert', emoji: '🎓', angle: 'Exam-safe explanation', isExploreOnly: false },
      { name: 'Practitioner', role: 'Industry Expert', emoji: '💼', angle: 'Real-world application', isExploreOnly: false },
      { name: 'Engineer', role: 'Technical Expert', emoji: '⚙️', angle: 'Practical implementation', isExploreOnly: false },
      { name: 'Researcher', role: 'Research Expert', emoji: '🔬', angle: 'Advanced concepts', isExploreOnly: true },
    ]
  }
}

// Step 2: Get each expert's explanation
async function getExpertExplanation(
  expert: { name: string; role: string; emoji: string; angle: string; isExploreOnly: boolean },
  topic: string,
  question: string,
  context: string,
  profile: LearnerProfile
): Promise<Expert> {

  const dyslexiaInstructions = profile.dyslexia_mode
    ? 'IMPORTANT: Use very short sentences. Bold key terms with **asterisks**. Use bullet points. Give examples first.'
    : ''

  const paceInstructions = profile.pace === 'slow'
    ? 'Explain slowly and thoroughly. One concept at a time.'
    : profile.pace === 'fast'
    ? 'Be concise. Student learns fast. Skip basics.'
    : ''

  const result = await chat([
    {
      role: 'system',
      content: `You are ${expert.name}, a ${expert.role}. Your angle: ${expert.angle}.
${dyslexiaInstructions}
${paceInstructions}
Keep your response to 150 words maximum. Be specific and useful.`
    },
    {
      role: 'user',
      content: `Topic: ${topic}
Student question: ${question}
${context ? `Relevant study material:\n${context}` : ''}

Explain from your expert perspective in 150 words or less.`
    }
  ])

  return {
    ...expert,
    explanation: result.answer,
    isExamSafe: !expert.isExploreOnly && expert.angle.toLowerCase().includes('exam'),
  }
}

// Main function: build full expert panel
export async function buildExpertPanel(
  topic: string,
  question: string,
  context: string,
  profile: LearnerProfile,
  includeExplore: boolean = false
): Promise<ExpertPanel> {

  // Generate expert personas
  const expertDefs = await generateExperts(topic, profile)

  // Filter based on mode
  const activeExperts = includeExplore
    ? expertDefs
    : expertDefs.filter(e => !e.isExploreOnly)

  // Get all explanations in parallel
  const expertResults = await Promise.all(
    activeExperts.map(expert =>
      getExpertExplanation(expert, topic, question, context, profile)
    )
  )

  // Build exam answer from exam-safe experts
  const examExperts = expertResults.filter(e => !e.isExploreOnly)
  const exploreExperts = expertResults.filter(e => e.isExploreOnly)

  const examAnswer = examExperts
    .map(e => `**${e.emoji} ${e.name} (${e.role}):**\n${e.explanation}`)
    .join('\n\n')

  const exploreContent = exploreExperts
    .map(e => `**${e.emoji} ${e.name} (${e.role}):**\n${e.explanation}`)
    .join('\n\n')

  return {
    topic,
    experts: expertResults,
    examAnswer,
    exploreContent,
  }
}

// Extract topic from a question
export async function extractTopic(question: string, context: string): Promise<string> {
  const result = await chat([
    {
      role: 'system',
      content: 'Extract the main academic topic from a student question. Return ONLY the topic name, 2-5 words maximum. No explanation.'
    },
    {
      role: 'user',
      content: `Question: "${question}"\nContext hint: "${context.slice(0, 200)}"`
    }
  ])

  return result.answer.trim().replace(/['"]/g, '').slice(0, 50)
}