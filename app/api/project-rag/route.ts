// app/api/project-rag/route.ts
import { NextResponse } from 'next/server'
import { ingestFile } from '@/lib/ingestion'
import { safeExtractWithQuarantine } from '@/lib/safe-ingestion'
import { buildCourseBrain } from '@/lib/course-brain'
import { requireUser } from '@/lib/auth'
import { validateBody } from '@/lib/validate'
import { rateLimit, maybeSweep } from '@/lib/rate-limit-redis'
import { getUserKeys } from '@/lib/user-keys'
import { logError, safeMessage } from '@/lib/error-logger'

export const maxDuration = 900

export async function POST(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  maybeSweep()
  const rl = await rateLimit(`${auth.userId}:rag`, 10, 60)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please slow down.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } }
    )
  }
  try {
    const userKeys = await getUserKeys(auth.userId)
    const ragBody = await req.json()
    const ragParsed = validateBody<{ projectId: string; pdfUrl: string }>(ragBody, { projectId: 'uuid', pdfUrl: 'string' })
    if (!ragParsed.ok) return NextResponse.json({ error: ragParsed.error }, { status: 400 })
    const { pdfUrl, projectId, fileName: passedFileName } = ragBody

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

    // ── Sprint 1 crash protection: validate BEFORE any parsing ──────────────
    // Magic-byte check, size cap, zip-bomb guard, executable rejection,
    // CVE-2024-4367 patch (pdfjs isEvalSupported:false). A bad file returns
    // a clear error instead of crashing the server.
    const safeResult = await safeExtractWithQuarantine(buffer, fileName, mimeType, projectId)
    if (!safeResult.ok) {
      // Return a user-friendly error — don't 500, the file is the problem not the server
      return NextResponse.json({
        error: `File rejected: ${safeResult.message}`,
        code: safeResult.code,
      }, { status: 422 })
    }
    // safeResult.text is the extracted content; ingestFile will re-extract
    // internally but now it only runs after the safety gate has passed.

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
    await logError(err, { route: '/api/project-rag', action: 'PROJECT_RAG_FAILED' })
    return NextResponse.json({ error: safeMessage(err) }, { status: 500 })
  }
}
