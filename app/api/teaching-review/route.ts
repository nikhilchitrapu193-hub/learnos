// app/api/teaching-review/route.ts
// Expert review interface backend for the pre-authored teaching library.
// GET  — list teaching entries filtered by grade and review_status.
// POST — record a reviewer decision: approve, edit (with field changes), or reject.
//
// Governance model: entries flow draft -> ai_reviewed -> human_approved (served)
//                                                     -> rejected (never served)
// Only human_approved + in_current_syllabus entries are ever shown to students.
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { safeMessage } from '@/lib/error-logger'

const EDITABLE_FIELDS = [
  'hook',
  'ncert_definition',
  'plain_explanation',
  'worked_example',
  'common_mistake',
  'why_it_matters',
] as const

// GET /api/teaching-review?grade=10&status=ai_reviewed
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const grade = searchParams.get('grade')
  const status = searchParams.get('status') ?? 'ai_reviewed'

  const supabase = getSupabaseAdmin()
  let query = supabase
    .from('concept_teaching_entries')
    .select(
      'id, concept_id, grade, chapter_ref, canonical_name, in_current_syllabus, ' +
        'hook, ncert_definition, ncert_span, ncert_source, plain_explanation, ' +
        'worked_example, common_mistake, why_it_matters, online_sources, exemplar_refs, ' +
        'review_status, ai_review_note, version',
    )
    .order('concept_id', { ascending: true })

  if (grade) query = query.eq('grade', Number(grade))
  if (status !== 'all') query = query.eq('review_status', status)

  const { data, error } = await query
  if (error) return NextResponse.json({ error: safeMessage(error) }, { status: 500 })

  // Progress summary so the reviewer sees how much is left.
  const { data: counts } = await supabase
    .from('concept_teaching_entries')
    .select('review_status')
    .eq('grade', grade ? Number(grade) : 10)

  const summary = (counts ?? []).reduce<Record<string, number>>((acc, r) => {
    acc[r.review_status] = (acc[r.review_status] ?? 0) + 1
    return acc
  }, {})

  return NextResponse.json({ entries: data ?? [], summary })
}

// POST /api/teaching-review
// body: { id, action: 'approve'|'reject'|'edit', reviewer, note?, edits? }
export async function POST(req: Request) {
  let body: {
    id?: string
    action?: 'approve' | 'reject' | 'edit'
    reviewer?: string
    note?: string
    edits?: Record<string, string>
  }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { id, action, reviewer, note, edits } = body
  if (!id || !action) {
    return NextResponse.json({ error: 'id and action are required' }, { status: 400 })
  }
  if (!reviewer) {
    return NextResponse.json({ error: 'reviewer name is required' }, { status: 400 })
  }

  const supabase = getSupabaseAdmin()

  // Build the update. Edits are validated against an allowlist so a reviewer
  // can only change content fields, never provenance (concept_id, ncert_span) or status plumbing.
  const update: Record<string, unknown> = {
    reviewed_by: reviewer,
    review_note: note ?? null,
    updated_at: new Date().toISOString(),
  }

  if (action === 'approve') {
    update.review_status = 'human_approved'
  } else if (action === 'reject') {
    update.review_status = 'rejected'
  } else if (action === 'edit') {
    if (!edits || Object.keys(edits).length === 0) {
      return NextResponse.json({ error: 'edit action requires edits' }, { status: 400 })
    }
    for (const [field, value] of Object.entries(edits)) {
      if (!EDITABLE_FIELDS.includes(field as (typeof EDITABLE_FIELDS)[number])) {
        return NextResponse.json(
          { error: `Field "${field}" is not editable` },
          { status: 400 },
        )
      }
      update[field] = value
    }
    // An edit is a human touch but still needs an explicit approve to serve.
    // Keep it in ai_reviewed so the reviewer re-reads before approving.
    update.review_status = 'ai_reviewed'
    update.authored_by = 'ai+human-edited'
  } else {
    return NextResponse.json({ error: `Unknown action "${action}"` }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('concept_teaching_entries')
    .update(update)
    .eq('id', id)
    .select('id, concept_id, review_status')
    .single()

  if (error) return NextResponse.json({ error: safeMessage(error) }, { status: 500 })
  return NextResponse.json({ ok: true, entry: data })
}
