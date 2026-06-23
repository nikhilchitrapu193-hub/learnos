// app/api/projects/route.ts
// List all projects (GET) and create a new project (POST)
// Auth-gated: only returns the signed-in user's own courses
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { requireUser } from '@/lib/auth'
import { logError, safeMessage } from '@/lib/error-logger'

export async function GET() {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('user_id', auth.userId)
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: safeMessage(error) }, { status: 500 })
  return NextResponse.json(data || [])
}

export async function POST(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  try {
    const { name, description } = await req.json()

    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'name is required' }, { status: 400 })
    }

    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase
      .from('projects')
      .insert({
        name: name.trim(),
        description: description?.trim() || null,
        user_id: auth.userId,
      })
      .select()
      .single()

    if (error) return NextResponse.json({ error: safeMessage(error) }, { status: 500 })
    return NextResponse.json(data)
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
