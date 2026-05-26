// app/api/rag/route.ts
// BUG-003 fixed: old route that imported non-existent files has been replaced
// The real ingestion pipeline is at /api/project-rag and /api/ingest
// This stub keeps the route alive without crashing the build

import { NextResponse } from 'next/server'

export async function POST() {
  return NextResponse.json(
    { error: 'This endpoint is deprecated. Use /api/project-rag instead.' },
    { status: 410 }
  )
}
