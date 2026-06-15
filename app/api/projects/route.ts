// app/api/projects/route.ts
// CONVERTED for auth. This is the TEMPLATE pattern for every other route:
//   1. Call requireUser() first - returns 401 if not signed in.
//   2. Scope every query by the authenticated userId.
//
// Security model (Phase 1):
//   - requireUser() closes the "anyone can call this" hole.
//   - Explicit user_id filtering closes the "see everyone's data" hole.
//   - RLS (see auth_rls_migration.sql) is defense-in-depth against anyone
//     hitting the database directly with the anon key.
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { requireUser } from '@/lib/auth'

export async function GET() {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('user_id', auth.userId)            // only this user's courses
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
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
        user_id: auth.userId,              // stamp ownership
      })
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json(data)
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
