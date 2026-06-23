// app/api/get-project-messages/route.ts
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { requireUser } from '@/lib/auth'
import { logError, safeMessage } from '@/lib/error-logger'

export async function POST(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response
  try {
    const { projectId } = await req.json()

    if (!projectId) {
      return NextResponse.json({ error: 'projectId required' }, { status: 400 })
    }

    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase
      .from('project_messages')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: true })

    if (error) {
      return NextResponse.json({ error: safeMessage(error) }, { status: 500 })
    }

    return NextResponse.json({ messages: data || [] })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load messages' },
      { status: 500 }
    )
  }
}
