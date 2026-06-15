// lib/supabase-server.ts
// SERVER ONLY - request-scoped Supabase client that reads the user's session
// from cookies. Use this in API route handlers to act AS the logged-in user
// (so Row Level Security applies to their queries).
//
// This is different from lib/supabase-admin.ts:
//   - supabase-admin  = service role, bypasses RLS (use only for trusted ops)
//   - supabase-server = the logged-in user, RLS enforced (use for user data)
import 'server-only'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function getSupabaseServer() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if middleware refreshes the session.
          }
        },
      },
    }
  )
}
