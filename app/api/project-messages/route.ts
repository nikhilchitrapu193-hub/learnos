// app/api/project-messages/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { requireUser } from '@/lib/auth'

export async function POST(req: NextRequest) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response
  try {
    const { projectId, role, content, provider } = await req.json()

    const supabase = getSupabaseAdmin()
    const { error } = await supabase
      .from('project_messages')
      .insert([{ project_id: projectId, role, content, provider }])

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}