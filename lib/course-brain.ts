// lib/course-brain.ts
// Course Brain — runs once after PDF ingestion
// Builds: full syllabus, prereq map, gap analysis, lesson plan
// Stored in: course_brain table (one row per project)
// Read by: orchestrator on every chat turn so AI always knows full course structure

import { getSupabaseAdmin } from './supabase-admin'
import { chat } from './ai'

export type CourseTopic = {
  id: number
  title: string
  description: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  estimatedMinutes: number
  unit?: string
  chapter?: string
  keywords: string[]
  prerequisites: number[]  // topic ids that must be learned first
}

export type CourseBrain = {
  subject: string
  examName?: string
  totalTopics: number
  totalEstimatedHours: number
  syllabus: CourseTopic[]           // full ordered topic list from PDF
  coverageGaps: string[]            // topics in official exam NOT in PDF
  supplementTopics: string[]        // topics AI found relevant but not in PDF
  lessonPlan: {                     // ordered teaching sequence
    lessonNumber: number
    topicId: number
    title: string
    durationMinutes: number
  }[]
  summary: string                   // one paragraph overview of what this PDF covers
  generatedAt: string
}

// ── Known exam bodies of knowledge ────────────────────────────────────────────
// Used for gap analysis — what does the official exam require that might not be in the PDF?
const EXAM_BOK: Record<string, string[]> = {
  'six sigma yellow belt': [
    'What is Six Sigma', 'Six Sigma History', 'DMAIC Overview', 'DMADV Overview',
    'Define Phase', 'Measure Phase', 'Analyze Phase', 'Improve Phase', 'Control Phase',
    'SIPOC Diagram', 'Voice of the Customer', 'Critical to Quality (CTQ)',
    'Process Mapping', 'Value Stream Mapping', 'Lean Concepts', 'Muda and Waste',
    'Five Whys', 'Fishbone Diagram', 'Pareto Analysis', 'Control Charts',
    'Process Capability', 'Statistical Process Control', 'Measurement System Analysis',
    'Hypothesis Testing Basics', 'Sigma Levels and DPMO', 'Project Charter',
    'Stakeholder Management', 'Team Roles and Responsibilities',
    'Change Management', 'Kaizen', 'Poka-Yoke', 'Five S (5S)',
  ],
  'six sigma green belt': [
    'DMAIC in depth', 'Statistical Analysis', 'Regression Analysis', 'DOE Basics',
    'Gage R&R', 'FMEA', 'Control Plan', 'SPC Advanced', 'Hypothesis Testing',
    'Confidence Intervals', 'Sample Size Determination', 'Correlation Analysis',
    'Process Capability Indices', 'Advanced Process Mapping',
  ],
  'pmp': [
    'Project Integration Management', 'Scope Management', 'Schedule Management',
    'Cost Management', 'Quality Management', 'Resource Management',
    'Communications Management', 'Risk Management', 'Procurement Management',
    'Stakeholder Management', 'Agile Fundamentals', 'Hybrid Approaches',
    'Project Charter', 'WBS', 'Critical Path Method', 'Earned Value Management',
  ],
  'prince2': [
    'Starting Up a Project', 'Initiating a Project', 'Directing a Project',
    'Controlling a Stage', 'Managing Product Delivery', 'Managing a Stage Boundary',
    'Closing a Project', 'Business Case Theme', 'Organization Theme',
    'Quality Theme', 'Plans Theme', 'Risk Theme', 'Change Theme', 'Progress Theme',
    'Tailoring PRINCE2',
  ],
}

function detectExam(text: string): string | null {
  const lower = text.toLowerCase()
  if (lower.includes('yellow belt')) return 'six sigma yellow belt'
  if (lower.includes('green belt')) return 'six sigma green belt'
  if (lower.includes('black belt')) return 'six sigma black belt'
  if (lower.includes('prince2')) return 'prince2'
  if (lower.includes('pmp') || lower.includes('project management professional')) return 'pmp'
  if (lower.includes('six sigma')) return 'six sigma yellow belt' // default to yellow belt
  return null
}

// ── Main analysis function ────────────────────────────────────────────────────
async function analyseWithAI(
  chunks: { content: string; chunk_index: number }[],
  fileName: string
): Promise<CourseBrain> {

  // Sample the document: first 15 chunks (TOC/intro), middle 15, last 10
  const total = chunks.length
  const first = chunks.slice(0, 15)
  const middle = chunks.slice(Math.floor(total * 0.3), Math.floor(total * 0.3) + 15)
  const last = chunks.slice(Math.max(0, total - 10))
  const sampled = [...first, ...middle, ...last]
  const sampleText = sampled.map(c => c.content).join('\n\n---\n\n')

  // Detect exam from content
  const examName = detectExam(sampleText)
  const bokTopics = examName ? EXAM_BOK[examName] || [] : []

  const prompt = `You are an expert curriculum analyst. Analyse this study material and build a complete course brain.

FILE: ${fileName}
TOTAL CHUNKS: ${total} (showing sample below)

CONTENT SAMPLE:
${sampleText.slice(0, 12000)}

${bokTopics.length > 0 ? `
OFFICIAL EXAM BODY OF KNOWLEDGE (${examName}):
${bokTopics.join(', ')}

Compare the PDF content against this official exam list and identify coverage gaps.
` : ''}

Return ONLY this exact JSON structure — no markdown, no code blocks, no explanation:
{
  "subject": "main subject name",
  "examName": "${examName || 'unknown'}",
  "summary": "2-3 sentence overview of what this PDF covers and its suitability for exam prep",
  "totalTopics": 0,
  "totalEstimatedHours": 0,
  "syllabus": [
    {
      "id": 1,
      "title": "Topic Title (2-5 words)",
      "description": "One sentence description",
      "difficulty": "beginner",
      "estimatedMinutes": 20,
      "unit": "Unit name if applicable",
      "chapter": "Chapter name if applicable",
      "keywords": ["keyword1", "keyword2", "keyword3"],
      "prerequisites": []
    }
  ],
  "coverageGaps": ["Topic not in PDF but required for exam", "Another gap"],
  "supplementTopics": ["Related topic worth knowing", "Another supplement"],
  "lessonPlan": [
    {
      "lessonNumber": 1,
      "topicId": 1,
      "title": "Topic Title",
      "durationMinutes": 20
    }
  ]
}

Rules:
- syllabus: extract EVERY distinct topic from the PDF, ordered foundational → advanced
- Include ALL units and chapters — do not truncate or summarise
- difficulty: must be exactly "beginner", "intermediate", or "advanced"
- prerequisites: list topic ids that must be learned first (empty array for foundational topics)
- coverageGaps: topics in the official exam body of knowledge NOT covered in this PDF
- supplementTopics: 3-5 additional topics the student should know beyond the PDF
- lessonPlan: optimal teaching order accounting for prerequisites
- estimatedMinutes: realistic study time per topic (15-60 minutes)
- totalEstimatedHours: sum of all estimatedMinutes divided by 60`

  const result = await chat([
    {
      role: 'system',
      content: 'You are a curriculum analyst. Return only valid JSON. No markdown fences, no explanation, no text outside the JSON object.',
    },
    { role: 'user', content: prompt },
  ])

  let cleaned = result.answer.trim()
  cleaned = cleaned.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim()

  const jsonStart = cleaned.indexOf('{')
  const jsonEnd = cleaned.lastIndexOf('}')
  if (jsonStart === -1 || jsonEnd === -1) {
    throw new Error('AI did not return valid JSON for course brain')
  }
  cleaned = cleaned.slice(jsonStart, jsonEnd + 1)

  const brain = JSON.parse(cleaned) as CourseBrain
  brain.generatedAt = new Date().toISOString()

  // Ensure required arrays exist
  brain.coverageGaps = brain.coverageGaps || []
  brain.supplementTopics = brain.supplementTopics || []
  brain.lessonPlan = brain.lessonPlan || []

  return brain
}

// ── Public: build and store course brain ──────────────────────────────────────
export async function buildCourseBrain(
  projectId: string,
  fileName: string,
  force = false
): Promise<CourseBrain | null> {
  const supabase = getSupabaseAdmin()

  // Check if brain already exists
  if (!force) {
    const { data: existing } = await supabase
      .from('course_brain')
      .select('brain')
      .eq('project_id', projectId)
      .maybeSingle()

    if (existing?.brain) {
      console.log(`Course brain already exists for project ${projectId} — skipping`)
      return existing.brain as CourseBrain
    }
  }

  // Fetch all chunks in order
  const { data: chunks, error } = await supabase
    .from('project_chunks')
    .select('content, chunk_index')
    .eq('project_id', projectId)
    .order('chunk_index', { ascending: true })

  if (error) throw new Error(`Failed to fetch chunks: ${error.message}`)
  if (!chunks || chunks.length === 0) {
    throw new Error('No chunks found — ingest the file first')
  }

  console.log(`Building course brain for ${fileName} (${chunks.length} chunks)...`)

  const brain = await analyseWithAI(chunks, fileName)

  // Store brain
  const { error: upsertError } = await supabase
    .from('course_brain')
    .upsert(
      {
        project_id: projectId,
        brain,
        file_name: fileName,
        total_topics: brain.totalTopics,
        subject: brain.subject,
        exam_name: brain.examName,
        coverage_gaps: brain.coverageGaps,
        generated_at: brain.generatedAt,
      },
      { onConflict: 'project_id' }
    )

  if (upsertError) throw new Error(`Failed to store course brain: ${upsertError.message}`)

  // Also update the project_roadmaps table so the existing roadmap UI works
  await supabase
    .from('project_roadmaps')
    .upsert(
      {
        project_id: projectId,
        topics: {
          subject: brain.subject,
          description: brain.summary,
          totalTopics: brain.totalTopics,
          topics: brain.syllabus.map(t => ({
            id: t.id,
            title: t.title,
            description: t.description,
            difficulty: t.difficulty,
            estimatedMinutes: t.estimatedMinutes,
            keywords: t.keywords,
          })),
        },
        generated_at: brain.generatedAt,
      },
      { onConflict: 'project_id' }
    )

  console.log(`Course brain built: ${brain.totalTopics} topics, ${brain.coverageGaps.length} gaps found`)
  return brain
}

// ── Public: get brain for a project ──────────────────────────────────────────
export async function getCourseBrain(projectId: string): Promise<CourseBrain | null> {
  const supabase = getSupabaseAdmin()
  const { data } = await supabase
    .from('course_brain')
    .select('brain')
    .eq('project_id', projectId)
    .maybeSingle()

  return data?.brain as CourseBrain | null
}

// ── Public: get brain as a prompt-ready summary ───────────────────────────────
export async function getCourseBrainContext(projectId: string): Promise<string> {
  const brain = await getCourseBrain(projectId)
  if (!brain) return ''

  const topicList = brain.syllabus
    .map(t => `  ${t.id}. ${t.title} [${t.difficulty}] — ${t.description}`)
    .join('\n')

  const gaps = brain.coverageGaps.length > 0
    ? `\nKNOWLEDGE GAPS (in exam but not in PDF — teach from general knowledge):\n${brain.coverageGaps.map(g => `  - ${g}`).join('\n')}`
    : ''

  const supplements = brain.supplementTopics.length > 0
    ? `\nSUPPLEMENTARY TOPICS (worth knowing beyond the PDF):\n${brain.supplementTopics.map(s => `  - ${s}`).join('\n')}`
    : ''

  return `COURSE BRAIN — ${brain.subject}${brain.examName ? ` (${brain.examName})` : ''}
${brain.summary}

FULL SYLLABUS (${brain.totalTopics} topics, ~${brain.totalEstimatedHours}h total):
${topicList}
${gaps}
${supplements}

LESSON PLAN ORDER: ${brain.lessonPlan.map(l => l.title).join(' → ')}`
}
