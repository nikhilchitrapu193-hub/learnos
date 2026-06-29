// lib/course-brain.ts
// Course Brain - runs once after PDF ingestion
// Builds: full syllabus, prereq map, gap analysis, lesson plan
// Stored in: course_brain table (one row per project)
// Read by: orchestrator on every chat turn so AI always knows full course structure

import { getSupabaseAdmin } from './supabase-admin'
import { buildConceptGraph } from './knowledge-graph'
import { chat, UserKeys } from './ai'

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

// -- Known exam bodies of knowledge --------------------------------------------
// Used for gap analysis - what does the official exam require that might not be in the PDF?
// Known exam bodies of knowledge for gap analysis
// For unrecognised exams, AI generates gaps from general knowledge
const EXAM_BOK: Record<string, string[]> = {
  'six sigma yellow belt': [
    'What is Six Sigma', 'Six Sigma History', 'DMAIC Overview', 'DMADV Overview',
    'Define Phase', 'Measure Phase', 'Analyze Phase', 'Improve Phase', 'Control Phase',
    'SIPOC Diagram', 'Voice of the Customer', 'Critical to Quality CTQ',
    'Process Mapping', 'Value Stream Mapping', 'Lean Concepts', 'Muda and Waste',
    'Five Whys', 'Fishbone Diagram', 'Pareto Analysis', 'Control Charts',
    'Process Capability', 'Statistical Process Control', 'Measurement System Analysis',
    'Hypothesis Testing Basics', 'Sigma Levels and DPMO', 'Project Charter',
    'Stakeholder Management', 'Team Roles and Responsibilities',
    'Change Management', 'Kaizen', 'Poka-Yoke', 'Five S 5S',
  ],
  'six sigma green belt': [
    'DMAIC in depth', 'Statistical Analysis', 'Regression Analysis', 'DOE Basics',
    'Gage RR', 'FMEA', 'Control Plan', 'SPC Advanced', 'Hypothesis Testing',
    'Confidence Intervals', 'Sample Size Determination', 'Correlation Analysis',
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
  ],
  'aws cloud practitioner': [
    'Cloud Concepts', 'AWS Global Infrastructure', 'Core AWS Services',
    'Security and Compliance', 'Pricing and Support', 'IAM', 'EC2', 'S3',
    'RDS', 'VPC', 'CloudWatch', 'Shared Responsibility Model',
  ],
  'scrum master': [
    'Scrum Framework', 'Sprint Planning', 'Daily Scrum', 'Sprint Review',
    'Sprint Retrospective', 'Product Backlog', 'Definition of Done',
    'Scrum Values', 'Empiricism', 'Self-Organization',
  ],
  'cfa level 1': [
    'Ethical and Professional Standards', 'Quantitative Methods', 'Economics',
    'Financial Statement Analysis', 'Corporate Finance', 'Equity Investments',
    'Fixed Income', 'Derivatives', 'Alternative Investments', 'Portfolio Management',
  ],
  'cissp': [
    'Security and Risk Management', 'Asset Security', 'Security Architecture',
    'Communication and Network Security', 'Identity and Access Management',
    'Security Assessment and Testing', 'Security Operations', 'Software Development Security',
  ],
}

function detectExam(text: string): string | null {
  const lower = text.toLowerCase()
  if (lower.includes('yellow belt')) return 'six sigma yellow belt'
  if (lower.includes('green belt') && lower.includes('sigma')) return 'six sigma green belt'
  if (lower.includes('black belt') && lower.includes('sigma')) return 'six sigma black belt'
  if (lower.includes('prince2')) return 'prince2'
  if (lower.includes('pmp') || lower.includes('project management professional')) return 'pmp'
  if (lower.includes('aws') && lower.includes('cloud practitioner')) return 'aws cloud practitioner'
  if (lower.includes('cissp')) return 'cissp'
  if (lower.includes('cfa') && lower.includes('level 1')) return 'cfa level 1'
  if (lower.includes('scrum') && (lower.includes('master') || lower.includes('csm'))) return 'scrum master'
  if (lower.includes('six sigma')) return 'six sigma yellow belt'
  return null
}

// -- Main analysis function ----------------------------------------------------
async function analyseWithAI(
  chunks: { content: string; chunk_index: number; file_name?: string }[],
  fileName: string,
  userKeys: UserKeys = {}
): Promise<CourseBrain> {

  // Sprint 5: multi-file balanced sampling.
  // Group chunks by file so one large PDF cannot crowd out the others.
  // Take first/middle/last from EACH file, then combine.
  const byFile = new Map<string, { content: string; chunk_index: number }[]>()
  for (const c of chunks) {
    const key = c.file_name || '_single'
    if (!byFile.has(key)) byFile.set(key, [])
    byFile.get(key)!.push(c)
  }

  const fileCount = byFile.size
  // Per-file quota: more files = fewer chunks each, to stay within token budget
  const perFileFirst = fileCount > 1 ? 8 : 15
  const perFileMid = fileCount > 1 ? 6 : 15
  const perFileLast = fileCount > 1 ? 4 : 10

  const sampled: { content: string; chunk_index: number }[] = []
  for (const fileChunks of byFile.values()) {
    const t = fileChunks.length
    sampled.push(...fileChunks.slice(0, perFileFirst))
    sampled.push(...fileChunks.slice(Math.floor(t * 0.3), Math.floor(t * 0.3) + perFileMid))
    sampled.push(...fileChunks.slice(Math.max(0, t - perFileLast)))
  }
  const sampleText = sampled.map(c => c.content).join('\n\n---\n\n')

  const examName = detectExam(sampleText)
  const bokTopics = examName ? EXAM_BOK[examName] || [] : []

  // -- Call 1: Extract syllabus and summary ---------------------------------
  // Kept small so it never truncates
  const syllabusPrompt = `You are a curriculum analyst. Extract a structured syllabus from this study material.

FILE: ${fileName}
CONTENT SAMPLE:
${sampleText.slice(0, 8000)}

Return ONLY this JSON - no markdown, no explanation:
{
  "subject": "main subject name",
  "examName": "${examName || 'unknown'}",
  "summary": "2-3 sentences about what this PDF covers and exam suitability",
  "totalEstimatedHours": 12,
  "syllabus": [
    {
      "id": 1,
      "title": "Topic Title",
      "description": "One sentence",
      "difficulty": "beginner",
      "estimatedMinutes": 20,
      "unit": "Unit 1",
      "chapter": "Chapter 1",
      "keywords": ["key1", "key2"],
      "prerequisites": []
    }
  ]
}

Rules:
- Extract EVERY distinct topic, unit, and chapter - do not skip any
- difficulty: exactly "beginner", "intermediate", or "advanced"
- prerequisites: ids of topics that must come first (empty for first topics)
- description: max 8 words only
- keywords: max 2 per topic
- Aim for 15-25 topics
- CRITICAL: Your entire response must be valid complete JSON. If you run out of space, close all arrays and objects properly with ] and } rather than truncating.`

  const syllabusResult = await chat([
    { role: 'system', content: 'Return only valid JSON. No markdown, no code blocks.' },
    { role: 'user', content: syllabusPrompt },
  ], userKeys)

  let syllabusJson = syllabusResult.answer.trim()
    .replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim()
  const s1 = syllabusJson.indexOf('{')
  const s2 = syllabusJson.lastIndexOf('}')
  if (s1 !== -1 && s2 !== -1) syllabusJson = syllabusJson.slice(s1, s2 + 1)
  // Repair truncated JSON: if syllabus array was cut mid-object, close it safely
  let syllabusData: any
  try {
    syllabusData = JSON.parse(syllabusJson)
  } catch {
    // Attempt repair: find last complete topic object and close the JSON properly
    const lastComplete = syllabusJson.lastIndexOf('},')
    if (lastComplete > 0) {
      const repaired = syllabusJson.slice(0, lastComplete + 1) + ']}'
      try {
        syllabusData = JSON.parse(repaired)
        console.log('Course brain: repaired truncated JSON, recovered', (syllabusData.syllabus || []).length, 'topics')
      } catch {
        // Last resort: extract just the syllabus array items we can find
        syllabusData = { syllabus: [], subject: 'Unknown', totalEstimatedHours: 10, summary: '' }
        const titleMatches = syllabusJson.matchAll(/"title"\s*:\s*"([^"]+)"/g)
        let id = 1
        for (const match of titleMatches) {
          syllabusData.syllabus.push({ id: id++, title: match[1], difficulty: 'intermediate', estimatedMinutes: 20, keywords: [], prerequisites: [] })
        }
        console.log('Course brain: extracted', syllabusData.syllabus.length, 'topics from truncated JSON')
      }
    } else {
      syllabusData = { syllabus: [], subject: 'Unknown', totalEstimatedHours: 10, summary: '' }
    }
  }

  // -- Call 2: Gap analysis and lesson plan ---------------------------------
  const topicTitles = (syllabusData.syllabus || []).map((t: any) => t.title).join(', ')

  const gapPrompt = `You are a domain-neutral curriculum analyst. Analyze only the course represented by this project's uploaded study material.

TOPICS COVERED IN THIS PDF: ${topicTitles}

${bokTopics.length > 0 ? `OFFICIAL EXAM BODY OF KNOWLEDGE (${examName}):
${bokTopics.join(', ')}` : 'No official body of knowledge is configured for this course. Do not borrow topics from another course or certification.'}

Return ONLY this JSON - no markdown, no explanation:
{
  "coverageGaps": ["Topic required for exam but not in PDF"],
  "supplementTopics": ["Useful related topic not in PDF"],
  "lessonPlan": [
    {"lessonNumber": 1, "topicId": 1, "title": "Topic Title", "durationMinutes": 20}
  ]
}

Rules:
- coverageGaps: if an official exam list is provided, include required topics that are NOT in the PDF topics above; otherwise return []
- supplementTopics: 3-5 useful related topics only if they clearly belong to this same course
- lessonPlan: optimal order accounting for prerequisites, one entry per topic`

  const gapResult = await chat([
    { role: 'system', content: 'Return only valid JSON. No markdown, no code blocks.' },
    { role: 'user', content: gapPrompt },
  ], userKeys)

  let gapJson = gapResult.answer.trim()
    .replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim()
  const g1 = gapJson.indexOf('{')
  const g2 = gapJson.lastIndexOf('}')
  if (g1 !== -1 && g2 !== -1) gapJson = gapJson.slice(g1, g2 + 1)

  let gapData: any = { coverageGaps: [], supplementTopics: [], lessonPlan: [] }
  try {
    gapData = JSON.parse(gapJson)
  } catch {
    console.warn('Gap analysis JSON parse failed - using empty gaps')
  }

  // -- Merge results ---------------------------------------------------------
  const brain: CourseBrain = {
    subject: syllabusData.subject || 'Unknown Subject',
    examName: syllabusData.examName || examName || undefined,
    totalTopics: (syllabusData.syllabus || []).length,
    totalEstimatedHours: syllabusData.totalEstimatedHours || 0,
    syllabus: syllabusData.syllabus || [],
    coverageGaps: gapData.coverageGaps || [],
    supplementTopics: gapData.supplementTopics || [],
    lessonPlan: gapData.lessonPlan || [],
    summary: syllabusData.summary || '',
    generatedAt: new Date().toISOString(),
  }

  return brain
}

// -- Public: build and store course brain --------------------------------------
export async function buildCourseBrain(
  projectId: string,
  fileName: string,
  force = false,
  userKeys: UserKeys = {}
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
      console.log(`Course brain already exists for project ${projectId} - skipping`)
      return existing.brain as CourseBrain
    }
  }

  // Fetch all chunks in order
  const { data: chunks, error } = await supabase
    .from('project_chunks')
    .select('content, chunk_index, file_name')
    .eq('project_id', projectId)
    .order('chunk_index', { ascending: true })

  if (error) throw new Error(`Failed to fetch chunks: ${error.message}`)
  if (!chunks || chunks.length === 0) {
    throw new Error('No chunks found - ingest the file first')
  }

  // Brain reads ALL chunks from ALL uploaded files for this project
  // fileName here is just the most recently uploaded file (for logging)
  console.log(`Building course brain from ${chunks.length} total chunks across all uploaded files (latest: ${fileName})...`)

  const brain = await analyseWithAI(chunks, fileName, userKeys)

  // Store brain
  const { error: upsertError } = await supabase
    .from('course_brain')
    .upsert(
      {
        project_id: projectId,
        brain,
        file_name: fileName,  // most recently uploaded file
        total_topics: brain.totalTopics,
        subject: brain.subject,
        exam_name: brain.examName,
        coverage_gaps: brain.coverageGaps,
        generated_at: brain.generatedAt,
      },
      { onConflict: 'project_id' }
    )

  if (upsertError) throw new Error(`Failed to store course brain: ${upsertError.message}`)

  // Sprint 6: activate the knowledge graph from the syllabus (non-fatal).
  try {
    await buildConceptGraph(projectId, brain.subject, brain.syllabus)
  } catch (graphErr) {
    console.error('Concept graph build failed (non-fatal):', graphErr instanceof Error ? graphErr.message : graphErr)
  }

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

// -- Public: get brain for a project ------------------------------------------
export async function getCourseBrain(projectId: string): Promise<CourseBrain | null> {
  const supabase = getSupabaseAdmin()
  const { data } = await supabase
    .from('course_brain')
    .select('brain')
    .eq('project_id', projectId)
    .maybeSingle()

  return data?.brain as CourseBrain | null
}

// -- Public: get brain as a prompt-ready summary -------------------------------
export async function getCourseBrainContext(projectId: string): Promise<string> {
  const brain = await getCourseBrain(projectId)
  if (!brain) return ''

  // Limit to 25 topics to keep prompt under Groq's 12K token limit
  const topicList = brain.syllabus
    .slice(0, 25)
    .map(t => `  ${t.id}. ${t.title} [${t.difficulty}]`)
    .join('\n')
  const hiddenCount = Math.max(0, brain.syllabus.length - 25)
  const topicSuffix = hiddenCount > 0 ? `\n  ... and ${hiddenCount} more topics` : ''

  const gaps = brain.coverageGaps.length > 0
    ? `\nKNOWLEDGE GAPS (in exam but not in PDF - teach from general knowledge):\n${brain.coverageGaps.map(g => `  - ${g}`).join('\n')}`
    : ''

  const supplements = brain.supplementTopics.length > 0
    ? `\nSUPPLEMENTARY TOPICS (worth knowing beyond the PDF):\n${brain.supplementTopics.map(s => `  - ${s}`).join('\n')}`
    : ''

  return `COURSE BRAIN - ${brain.subject}${brain.examName ? ` (${brain.examName})` : ''}
${brain.summary}

FULL SYLLABUS (${brain.totalTopics} topics, ~${brain.totalEstimatedHours}h total):
${topicList}
${gaps}
${supplements}

LESSON PLAN ORDER: ${brain.lessonPlan.map(l => l.title).join(' -> ')}`
}
