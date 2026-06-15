// app/api/files/route.ts - BUG-002 fixed: use admin client not browser client
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { requireUser } from '@/lib/auth'

export async function GET() {
  const auth = await requireUser()
  if (!auth.ok) return auth.response
  try {
    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase.storage.from('uploads').list('', { limit: 100 })

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, files: data })
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
