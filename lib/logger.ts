// lib/logger.ts
import { getSupabaseAdmin } from './supabase'

export type LogCategory = 'upload' | 'chat' | 'quiz' | 'error' | 'auth' | 'system'

export async function logEvent(
  category: LogCategory,
  event: string,
  data?: any,
  projectId?: string
) {
  try {
    const supabase = getSupabaseAdmin()
    await supabase.from('app_logs').insert({
      category,
      event,
      project_id: projectId ?? null,
      data: data ?? null,
    })
  } catch (err) {
    console.error('Logger failed silently:', err)
  }
}