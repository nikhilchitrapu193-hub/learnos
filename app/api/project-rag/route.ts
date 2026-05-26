// app/api/project-rag/route.ts
import { NextResponse } from 'next/server'
import { ingestFile } from '@/lib/ingestion'

export const maxDuration = 60

export async function POST(req: Request) {
  try {
    const { pdfUrl, projectId, fileName: passedFileName } = await req.json()

    if (!pdfUrl || !projectId) {
      return NextResponse.json(
        { error: 'pdfUrl and projectId required' },
        { status: 400 }
      )
    }

    // Download file from URL (signed URL works for private buckets)
    const fileResponse = await fetch(pdfUrl)

    if (!fileResponse.ok) {
      return NextResponse.json(
        { error: `Could not download file: HTTP ${fileResponse.status}. Check Supabase Storage bucket permissions.` },
        { status: 500 }
      )
    }

    const contentType = fileResponse.headers.get('content-type') || ''

    // Verify we got a file, not an HTML error page
    if (contentType.includes('text/html')) {
      return NextResponse.json(
        { error: 'Storage returned HTML instead of the file. The signed URL may have expired — try uploading again.' },
        { status: 500 }
      )
    }

    const buffer = Buffer.from(await fileResponse.arrayBuffer())

    // Use the original filename passed from project-upload
    // Fall back to extracting from URL only if not passed
    const fileName = passedFileName || decodeURIComponent(pdfUrl.split('/').pop()?.split('?')[0] || 'document.pdf')

    // Determine mime type from original filename
    const lower = fileName.toLowerCase()
    let mimeType = 'application/pdf'
    if (lower.endsWith('.docx')) {
      mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    } else if (lower.endsWith('.txt') || lower.endsWith('.md')) {
      mimeType = 'text/plain'
    } else if (lower.match(/\.(jpg|jpeg)$/)) {
      mimeType = 'image/jpeg'
    } else if (lower.endsWith('.png')) {
      mimeType = 'image/png'
    }

    // Ingest into pgvector
    const result = await ingestFile(projectId, fileName, buffer, mimeType, false)

    return NextResponse.json({
      success: true,
      chunks: result.chunks,
      skipped: result.skipped,
      fileName,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'RAG processing failed'
    console.error('project-rag error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
