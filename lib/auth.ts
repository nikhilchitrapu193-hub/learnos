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
// Fix (Sprint 3): exported AuthOk and AuthFail so TypeScript can narrow the
// discriminated union correctly at every call site. Previously the types were
// local, causing "Property 'response' does not exist on type 'AuthOk | AuthFail'"
// errors in all 20 routes even though the pattern is correct.
import { NextResponse } from 'next/server'
import { getSupabaseServer } from './supabase-server'

export type AuthOk   = { ok: true;  userId: string; email: string | null }
export type AuthFail = { ok: false; response: NextResponse }
export type AuthResult = AuthOk | AuthFail

export async function requireUser(): Promise<AuthResult> {
  const supabase = await getSupabaseServer()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any).auth.getUser()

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
