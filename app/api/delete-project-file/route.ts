// app/api/delete-project-file/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { requireUser } from '@/lib/auth'
import { logError, safeMessage } from '@/lib/error-logger'

export async function POST(req: NextRequest) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response
  try {
    const { fileId, fileUrl } = await req.json()

    if (!fileId) {
      return NextResponse.json({ error: 'Missing fileId' }, { status: 400 })
    }

    const supabase = getSupabaseAdmin()

    // Get file details first
    const { data: fileRecord } = await supabase
      .from('project_files')
      .select('storage_path, file_name, project_id')
      .eq('id', fileId)
      .single()

    // Delete chunks from vector store
    if (fileRecord) {
      await supabase
        .from('project_chunks')
        .delete()
        .eq('project_id', fileRecord.project_id)
        .eq('file_name', fileRecord.file_name)

      await Promise.all([
        supabase.from('course_brain').delete().eq('project_id', fileRecord.project_id),
        supabase.from('project_roadmaps').delete().eq('project_id', fileRecord.project_id),
      ])

      // Delete from storage if path exists
      if (fileRecord.storage_path) {
        await supabase.storage
          .from('project-files')
          .remove([fileRecord.storage_path])
      }
    }

    // Delete file record
    await supabase.from('project_files').delete().eq('id', fileId)

    return NextResponse.json({ success: true })
  } catch (error: unknown) {
    console.log(error)
    const message = error instanceof Error ? error.message : 'Delete failed'
    await logError(error, { route: '/api/delete-project-file', action: 'DELETE_FILE_FAILED' })
    return NextResponse.json({ error: safeMessage(error) }, { status: 500 })
  }
}
