// lib/supabase.ts
// Browser client - now COOKIE-BASED via @supabase/ssr so the session is
// readable by the server (middleware + route handlers). Previously this used
// localStorage, which the server cannot see - that is why no API route could
// authenticate the user.
//
// Same-origin fetch() calls send cookies automatically, so existing frontend
// fetch calls need no changes - they will now carry the session.
import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey)

export type Project = {
  id: string
  name: string
  description: string | null
  created_at: string
}

export type ProjectMessage = {
  id: string
  project_id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export type ProjectChunk = {
  id: string
  project_id: string
  file_name: string
  chunk_index: number
  content: string
  embedding: number[]
  created_at: string
}

// Type-safe auth helper — works around a @supabase/ssr 0.10.x / @supabase/supabase-js 2.105
// type mismatch where SupabaseAuthClient does not expose all GoTrueClient methods.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getAuth = () => supabase.auth as any
