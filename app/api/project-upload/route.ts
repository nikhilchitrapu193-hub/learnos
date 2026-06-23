// app/api/project-upload/route.ts
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { requireUser } from '@/lib/auth'
import { logError, safeMessage } from '@/lib/error-logger'

export async function POST(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response
  try {
    const formData = await req.formData()
    const file = formData.get('file') as File
    const projectId = formData.get('projectId') as string

    if (!file || !projectId) {
      return NextResponse.json(
        { error: 'file and projectId required' },
        { status: 400 }
      )
    }

    const supabase = getSupabaseAdmin()
    const fileExt = file.name.split('.').pop()
    const storagePath = `${projectId}/${Date.now()}.${fileExt}`

    // Upload to Supabase Storage
    const { error } = await supabase.storage
      .from('project-files')
      .upload(storagePath, file)

    if (error) {
      return NextResponse.json({ error: safeMessage(error) }, { status: 500 })
    }

    // Use a signed URL (works whether bucket is public or private)
    const { data: signedData, error: signedError } = await supabase.storage
      .from('project-files')
      .createSignedUrl(storagePath, 300) // 5 minute expiry - enough for ingestion

    if (signedError || !signedData?.signedUrl) {
      return NextResponse.json({ error: 'Could not create signed URL' }, { status: 500 })
    }

    // Store file record - keep original file name for display
    const { data: fileRecord, error: dbError } = await supabase
      .from('project_files')
      .insert({
        project_id: projectId,
        file_name: file.name,           // original name for display
        file_url: signedData.signedUrl, // signed URL for ingestion
        storage_path: storagePath,
      })
      .select()
      .single()

    if (dbError) {
      return NextResponse.json({ error: dbError.message }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      fileUrl: signedData.signedUrl,  // pass signed URL to project-rag
      fileName: file.name,            // pass original name so project-rag uses it
      fileId: fileRecord.id,
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Upload failed' },
      { status: 500 }
    )
  }
}
