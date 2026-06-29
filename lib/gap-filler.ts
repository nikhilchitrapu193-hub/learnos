// lib/gap-filler.ts
// Fills course-brain coverage gaps with supplemental teaching content.
//
// TRUST MODEL (important):
// A "gap" is a topic the exam requires that the user's uploaded materials do
// NOT cover. We cannot invent that it came from their PDF. There is no
// general web-search API wired into this project, so the realistic source is
// the model's own domain knowledge. To keep the anti-hallucination guarantee
// intact we:
//   1. Generate the supplement explicitly LABELLED as supplemental.
//   2. Store it with source_type='supplement' and a source_note, so it is
//      always distinguishable from upload-sourced chunks at retrieval time.
//   3. Let the tutor show a "Supplemented - not from your materials" badge.
// We NEVER blend supplemental content silently into PDF-grounded answers.

import { chat, UserKeys } from './ai'
import { generateEmbedding } from './embeddings'
import { getSupabaseAdmin } from './supabase-admin'
import { fetchGroundingSource } from './external-sources'

export type GapFillResult = {
  topic: string
  filled: boolean
  chunkCount: number
  note: string
}

// Generate a focused, exam-oriented explainer for a single gap topic.
// Returns the raw teaching text, or null if generation failed.
async function generateSupplement(
  subject: string,
  topic: string,
  userKeys: UserKeys
): Promise<string | null> {
  // Sprint 5: try to ground the supplement in a real external source first.
  const source = await fetchGroundingSource(topic)
  const groundingBlock = source
    ? `\n\nUse the following verified reference from ${source.provider === 'wikipedia' ? 'Wikipedia' : 'arXiv'} as your factual basis (paraphrase, do not copy verbatim):\n"${source.extract.slice(0, 800)}"\n`
    : ''

  const prompt = `You are a subject-matter expert writing a SUPPLEMENTAL study note for a student preparing for the ${subject} exam. The topic is: "${topic}".${groundingBlock}
This topic is required for the exam but is NOT in the student's uploaded materials, so you are filling the gap from established, widely-accepted domain knowledge.

Write a concise, accurate, exam-focused explainer (250-400 words) that covers:
- A precise definition of the concept
- The 3-5 most exam-relevant facts or sub-points
- One concrete worked example or application
- Any common exam traps or misconceptions

Rules:
- Stick to established, mainstream, widely-agreed knowledge for this subject. Do NOT speculate or invent specific statistics, named case studies, or company-specific figures.
- If a precise figure is standard and well known (e.g. a Six Sigma defect rate), you may state it; otherwise describe qualitatively.
- Write in clear teaching prose. Do not add a preamble like "Here is" - start directly with the content.
- Do not claim this came from the student's materials.`

  try {
    const result = await chat([
      { role: 'system', content: 'You are an accurate, exam-focused subject-matter expert. Never invent specific statistics or named sources.' },
      { role: 'user', content: prompt },
    ], userKeys)
    const text = (result.answer || '').trim()
    if (text.length < 120) return null
    return text
  } catch {
    return null
  }
}

// Split a supplement into ~600-char chunks on paragraph boundaries.
function chunkSupplement(text: string): string[] {
  const paras = text.split(/\n{2,}/).map(p => p.trim()).filter(Boolean)
  const chunks: string[] = []
  let buf = ''
  for (const p of paras) {
    if ((buf + '\n\n' + p).length > 600 && buf) {
      chunks.push(buf.trim())
      buf = p
    } else {
      buf = buf ? buf + '\n\n' + p : p
    }
  }
  if (buf.trim()) chunks.push(buf.trim())
  return chunks
}

// Fill a single gap topic: generate, embed, and store as supplement chunks.
export async function fillGapTopic(
  projectId: string,
  subject: string,
  topic: string,
  userKeys: UserKeys = {}
): Promise<GapFillResult> {
  const supabase = getSupabaseAdmin()

  // Skip if we already supplemented this exact topic for this project.
  const supplementFile = `supplement:${topic}`
  const { data: existing } = await supabase
    .from('project_chunks')
    .select('id')
    .eq('project_id', projectId)
    .eq('file_name', supplementFile)
    .limit(1)

  if (existing && existing.length > 0) {
    return { topic, filled: true, chunkCount: existing.length, note: 'already supplemented' }
  }

  const supplement = await generateSupplement(subject, topic, userKeys)
  if (!supplement) {
    return { topic, filled: false, chunkCount: 0, note: 'generation failed' }
  }

  const pieces = chunkSupplement(supplement)
  const rows: any[] = []
  for (let i = 0; i < pieces.length; i++) {
    let embedding: number[] | null = null
    try {
      embedding = await generateEmbedding(pieces[i])
    } catch {
      // If embedding fails, skip this piece rather than store an unsearchable row.
      continue
    }
    rows.push({
      project_id: projectId,
      file_name: supplementFile,
      chunk_index: i,
      content: pieces[i],
      embedding,
      source_type: 'supplement',
      source_note: `Supplemental note on "${topic}" - generated to fill an exam gap not covered by your uploaded materials.`,
    })
  }

  if (rows.length === 0) {
    return { topic, filled: false, chunkCount: 0, note: 'embedding failed' }
  }

  const { error } = await supabase.from('project_chunks').insert(rows)
  if (error) {
    return { topic, filled: false, chunkCount: 0, note: `store failed: ${error.message}` }
  }

  return { topic, filled: true, chunkCount: rows.length, note: 'supplemented' }
}

// Fill several gap topics (capped to avoid burning quota / long runtimes).
// offset: skip the first N gaps (so subsequent "Fill next" runs continue where left off).
export async function fillGaps(
  projectId: string,
  subject: string,
  gapTopics: string[],
  userKeys: UserKeys = {},
  maxTopics = 5,
  offset = 0
): Promise<{ results: GapFillResult[]; totalGaps: number; filled: number; remaining: number }> {
  const all = gapTopics.filter(Boolean)
  const totalGaps = all.length
  const targets = all.slice(offset, offset + maxTopics)
  const results: GapFillResult[] = []
  for (const topic of targets) {
    results.push(await fillGapTopic(projectId, subject, topic, userKeys))
  }
  // Count all supplement topics ever created for this project (across all runs)
  const filled = results.filter(r => r.filled || r.note === 'already supplemented').length
  const remaining = Math.max(0, totalGaps - offset - targets.length)
  return { results, totalGaps, filled, remaining }
}
