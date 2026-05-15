// lib/supabase.ts
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Client for browser/public use
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Admin client for server-side API routes ONLY (bypasses RLS)
// This must ONLY be called from API routes or server components
export function getSupabaseAdmin() {
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!supabaseServiceKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set')
  }
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}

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