// app/api/project-rag/route.ts
import { NextResponse } from 'next/server'
import { ingestFile } from '@/lib/ingestion'
import { buildCourseBrain } from '@/lib/course-brain'
import { requireUser } from '@/lib/auth'
import { getUserKeys } from '@/lib/user-keys'

export const maxDuration = 900

export async function POST(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response
  try {
    const userKeys = await getUserKeys(auth.userId)
    const { pdfUrl, projectId, fileName: passedFileName } = await req.json()

    if (!pdfUrl || !projectId) {
      return NextResponse.json(
        { error: 'pdfUrl and projectId required' },
        { status: 400 }
      )
    }

    // Download file
    const fileResponse = await fetch(pdfUrl)
    if (!fileResponse.ok) {
      return NextResponse.json(
        { error: `Could not download file: HTTP ${fileResponse.status}.` },
        { status: 500 }
      )
    }

    const contentType = fileResponse.headers.get('content-type') || ''
    if (contentType.includes('text/html')) {
      return NextResponse.json(
        { error: 'Storage returned HTML instead of the file. Signed URL may have expired - try uploading again.' },
        { status: 500 }
      )
    }

    const buffer = Buffer.from(await fileResponse.arrayBuffer())
    const fileName = passedFileName || decodeURIComponent(pdfUrl.split('/').pop()?.split('?')[0] || 'document.pdf')

    const lower = fileName.toLowerCase()
    let mimeType = 'application/pdf'
    if (lower.endsWith('.docx')) mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    else if (lower.endsWith('.pptx')) mimeType = 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    else if (lower.endsWith('.xlsx')) mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    else if (lower.endsWith('.xls')) mimeType = 'application/vnd.ms-excel'
    else if (lower.endsWith('.csv')) mimeType = 'text/csv'
    else if (lower.endsWith('.json')) mimeType = 'application/json'
    else if (lower.endsWith('.txt') || lower.endsWith('.md')) mimeType = 'text/plain'
    else if (lower.match(/\.(jpg|jpeg)$/)) mimeType = 'image/jpeg'
    else if (lower.endsWith('.png')) mimeType = 'image/png'

    // Step 1: Ingest into pgvector
    const result = await ingestFile(projectId, fileName, buffer, mimeType, false)

    // Step 2: Build Course Brain automatically (non-blocking - runs after response if skipped)
    // Only build if we actually ingested new chunks
    let brainStatus = 'skipped'
    if (!result.skipped) {
      try {
        await buildCourseBrain(projectId, fileName, true, userKeys)  // force=true: rebuild whenever a new PDF is uploaded
        brainStatus = 'built'
      } catch (brainErr) {
        // Brain build failure should NOT fail the upload
        console.error('Course brain build failed (non-fatal):', brainErr instanceof Error ? brainErr.message : brainErr)
        brainStatus = 'failed'
      }
    }

    return NextResponse.json({
      success: true,
      chunks: result.chunks,
      skipped: result.skipped,
      fileName,
      brainStatus,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'RAG processing failed'
    console.error('project-rag error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
