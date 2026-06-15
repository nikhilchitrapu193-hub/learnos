// app/api/delete/route.ts - BUG-001 fixed: use admin client not browser client
import { NextResponse } from 'next/server'
import { requireUser } from '@/lib/auth'
import { getSupabaseAdmin } from '@/lib/supabase-admin'

export async function DELETE(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response
  try {
    const body = await req.json()
    const path = body.path

    if (!path) {
      return NextResponse.json({ success: false, error: 'No file path provided' }, { status: 400 })
    }

    const supabase = getSupabaseAdmin()
    const { error } = await supabase.storage.from('uploads').remove([path])

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
