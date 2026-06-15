// lib/auth.ts
// Auth gate for API route handlers.
//
// Usage at the top of every protected route:
//
//   import { requireUser } from '@/lib/auth'
//   export async function GET() {
//     const auth = await requireUser()
//     if (!auth.ok) return auth.response   // 401, stops here
//     const userId = auth.userId            // safe to use
//     ...
//   }
//
// This closes the BLOCKER where any unauthenticated request could read or
// mutate data. It uses the cookie-based server client, so it sees the real
// logged-in user.
import { NextResponse } from 'next/server'
import { getSupabaseServer } from './supabase-server'

type AuthOk = { ok: true; userId: string; email: string | null }
type AuthFail = { ok: false; response: NextResponse }

export async function requireUser(): Promise<AuthOk | AuthFail> {
  const supabase = await getSupabaseServer()
  const { data, error } = await supabase.auth.getUser()

  if (error || !data?.user) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Not authenticated. Please sign in.' },
        { status: 401 }
      ),
    }
  }

  return { ok: true, userId: data.user.id, email: data.user.email ?? null }
}
