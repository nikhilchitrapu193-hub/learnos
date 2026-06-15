// app/api/ingest/route.ts
import { NextResponse } from 'next/server'
import { ingestFile, getProjectFiles } from '@/lib/ingestion'
import { requireUser } from '@/lib/auth'

export const maxDuration = 60

export async function POST(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response
  try {
    const formData = await req.formData()
    const projectId = formData.get('projectId') as string
    const file = formData.get('file') as File
    const forceReindex = formData.get('forceReindex') === 'true'

    if (!projectId || !file) {
      return NextResponse.json(
        { error: 'projectId and file are required' },
        { status: 400 }
      )
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const result = await ingestFile(
      projectId,
      file.name,
      buffer,
      file.type,
      forceReindex
    )

    return NextResponse.json({
      success: true,
      fileName: file.name,
      ...result,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const projectId = searchParams.get('projectId')

  if (!projectId) {
    return NextResponse.json({ error: 'projectId required' }, { status: 400 })
  }

  try {
    const files = await getProjectFiles(projectId)
    return NextResponse.json(files)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
