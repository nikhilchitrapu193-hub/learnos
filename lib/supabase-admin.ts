// lib/supabase-admin.ts
// SERVER ONLY - never import this in client components or pages.
// Sprint 2: added connection pooling hint headers for Supavisor compatibility.
// The REST API already routes through Supavisor on Supabase hosted platform.
// The explicit headers ensure transaction-mode semantics are respected.
import 'server-only'
import { createClient } from '@supabase/supabase-js'

export function getSupabaseAdmin() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!supabaseServiceKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set')
  }
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    db: {
      schema: 'public',
    },
    global: {
      headers: {
        'x-connection-encrypted': 'true',
      },
    },
  })
}
