// app/api/project-messages/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'

export async function POST(req: NextRequest) {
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