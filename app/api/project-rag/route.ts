// app/api/project-rag/route.ts
import { NextResponse } from 'next/server'
import { ingestFile } from '@/lib/ingestion'

export const maxDuration = 60

export async function POST(req: Request) {
  try {
    const { pdfUrl, projectId } = await req.json()

    if (!pdfUrl || !projectId) {
      return NextResponse.json(
        { error: 'pdfUrl and projectId required' },
        { status: 400 }
      )
    }

    // Download file from URL
    const fileResponse = await fetch(pdfUrl)
    const buffer = Buffer.from(await fileResponse.arrayBuffer())
    
    // Extract filename from URL
    const fileName = pdfUrl.split('/').pop() || 'document.pdf'
    
    // Determine mime type
    let mimeType = 'application/pdf'
    if (fileName.endsWith('.docx')) {
      mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    } else if (fileName.match(/\.(jpg|jpeg|png|gif)$/i)) {
      mimeType = 'image/' + fileName.split('.').pop()?.toLowerCase()
    }

    // Ingest into pgvector
    const result = await ingestFile(projectId, fileName, buffer, mimeType, false)

    return NextResponse.json({
      success: true,
      chunks: result.chunks,
      skipped: result.skipped
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'RAG processing failed' },
      { status: 500 }
    )
  }
}
