// app/api/projects/[id]/route.ts
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { requireUser } from '@/lib/auth'

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response
  const { id } = await params
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 404 })
  return NextResponse.json(data)
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response
  const { id } = await params
  const supabase = getSupabaseAdmin()

  // BUG-007 fix: cascade delete all related data before deleting the project
  // Order matters - delete dependents before the parent row

  // 1. Get all file storage paths before deleting records
  const { data: files } = await supabase
    .from('project_files')
    .select('storage_path')
    .eq('project_id', id)

  // 2. Delete files from storage
  if (files && files.length > 0) {
    const storagePaths = files.map(f => f.storage_path).filter(Boolean)
    if (storagePaths.length > 0) {
      await supabase.storage.from('project-files').remove(storagePaths)
    }
  }

  // 3. Delete all related DB rows
  await Promise.all([
    supabase.from('project_messages').delete().eq('project_id', id),
    supabase.from('project_chunks').delete().eq('project_id', id),
    supabase.from('project_files').delete().eq('project_id', id),
    supabase.from('concept_mastery').delete().eq('project_id', id),
    supabase.from('topic_performance').delete().eq('project_id', id),
    supabase.from('quiz_history').delete().eq('project_id', id),
    supabase.from('learner_profiles').delete().eq('project_id', id),
    supabase.from('project_roadmaps').delete().eq('project_id', id),
    supabase.from('course_brain').delete().eq('project_id', id),
    supabase.from('app_logs').delete().eq('project_id', id),
  ])

  // 4. Finally delete the project itself
  const { error } = await supabase.from('projects').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ success: true })
}
