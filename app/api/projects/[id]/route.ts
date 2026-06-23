// app/api/projects/[id]/route.ts
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { requireUser } from '@/lib/auth'
import { logError, safeMessage } from '@/lib/error-logger'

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
    .eq('user_id', auth.userId)
    .single()

  if (error) return NextResponse.json({ error: safeMessage(error) }, { status: 404 })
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

  try {
    // Verify ownership before deleting
    const { data: project } = await supabase
      .from('projects')
      .select('id')
      .eq('id', id)
      .eq('user_id', auth.userId)
      .single()

    if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    // Remove storage objects first (storage is NOT covered by DB cascade).
    const { data: files } = await supabase
      .from('project_files')
      .select('storage_path')
      .eq('project_id', id)

    if (files && files.length > 0) {
      const storagePaths = files.map(f => f.storage_path).filter(Boolean)
      if (storagePaths.length > 0) {
        await supabase.storage.from('project-files').remove(storagePaths)
      }
    }

    // All 10 child tables have ON DELETE CASCADE foreign keys, so deleting the
    // project row removes them automatically. app_logs has no FK, clean it up.
    await supabase.from('app_logs').delete().eq('project_id', id)

    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id)
      .eq('user_id', auth.userId)

    if (error) return NextResponse.json({ error: safeMessage(error) }, { status: 500 })

    return NextResponse.json({ success: true })
  } catch (err) {
    await logError(err, { route: '/api/projects/[id]', projectId: id, action: 'PROJECT_DELETE_FAILED' })
    return NextResponse.json({ error: safeMessage(err) }, { status: 500 })
  }
}
