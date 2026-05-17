// lib/memory-manager.ts
// Handles precise memory deletion — chat, concepts, quiz history
// NEVER touches: project_chunks, project_files, storage, system tables

import { getSupabaseAdmin } from './supabase-admin'
import { logEvent } from './logger'

export type MemoryOperation =
  | 'delete_last_message'
  | 'delete_concept'
  | 'clear_chat_history'
  | 'clear_quiz_history'
  | 'clear_concept_mastery'
  | 'full_reset'
  | 'none'

// Detect if the user is requesting a memory operation in their message
export function detectMemoryIntent(message: string): {
  operation: MemoryOperation
  target?: string
} {
  const lower = message.toLowerCase().trim()

  if (
    lower.match(/delete (my )?last (message|answer|response)/) ||
    lower === 'delete that' ||
    lower === 'forget that' ||
    lower === 'ignore that'
  ) {
    return { operation: 'delete_last_message' }
  }

  if (lower.match(/forget (what i said about|my knowledge of|the topic) (.+)/)) {
    const match = lower.match(/forget (?:what i said about|my knowledge of|the topic) (.+)/)
    return { operation: 'delete_concept', target: match?.[1]?.trim() }
  }

  if (lower.match(/clear (all )?(my )?(chat|conversation|messages|history)/)) {
    return { operation: 'clear_chat_history' }
  }

  if (lower.match(/clear (my )?(quiz|test) (history|scores|results)/)) {
    return { operation: 'clear_quiz_history' }
  }

  if (lower.match(/reset (my )?(concept|topic|knowledge) (map|mastery|tracking)/)) {
    return { operation: 'clear_concept_mastery' }
  }

  if (lower.match(/full reset|start (completely|everything|all) (over|fresh|again)/)) {
    return { operation: 'full_reset' }
  }

  return { operation: 'none' }
}

// Execute a memory operation
export async function executeMemoryOperation(
  projectId: string,
  operation: MemoryOperation,
  target?: string
): Promise<string> {
  const supabase = getSupabaseAdmin()

  switch (operation) {
    case 'delete_last_message': {
      // Get last 2 messages (user + AI pair)
      const { data } = await supabase
        .from('project_messages')
        .select('id')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false })
        .limit(2)

      if (data && data.length > 0) {
        await supabase
          .from('project_messages')
          .delete()
          .in('id', data.map(m => m.id))
      }

      await logEvent('system', 'MEMORY_DELETE_LAST', { projectId }, projectId)
      return "✓ Done — I've removed the last exchange from our conversation history."
    }

    case 'delete_concept': {
      if (!target) return "I'm not sure which concept to forget. Can you be more specific?"

      const { data } = await supabase
        .from('concept_mastery')
        .select('id, concept_name')
        .eq('project_id', projectId)
        .ilike('concept_name', `%${target}%`)

      if (!data || data.length === 0) {
        return `I couldn't find any tracked concept matching "${target}". Your concept map is unchanged.`
      }

      await supabase
        .from('concept_mastery')
        .delete()
        .in('id', data.map(c => c.id))

      await logEvent('system', 'MEMORY_DELETE_CONCEPT', { target, count: data.length }, projectId)
      return `✓ Done — I've removed "${data[0].concept_name}" from your concept mastery tracking. Your PDF knowledge base is untouched.`
    }

    case 'clear_chat_history': {
      await supabase
        .from('project_messages')
        .delete()
        .eq('project_id', projectId)

      await logEvent('system', 'MEMORY_CLEAR_CHAT', { projectId }, projectId)
      return "✓ Done — Chat history cleared. Your uploaded files and knowledge base are still intact. We can start fresh!"
    }

    case 'clear_quiz_history': {
      await supabase
        .from('quiz_history')
        .delete()
        .eq('project_id', projectId)

      await logEvent('system', 'MEMORY_CLEAR_QUIZ', { projectId }, projectId)
      return "✓ Done — Quiz history cleared. Your concept mastery map and chat history are untouched."
    }

    case 'clear_concept_mastery': {
      await supabase
        .from('concept_mastery')
        .delete()
        .eq('project_id', projectId)

      await supabase
        .from('quiz_history')
        .delete()
        .eq('project_id', projectId)

      await logEvent('system', 'MEMORY_CLEAR_CONCEPTS', { projectId }, projectId)
      return "✓ Done — Concept mastery map and quiz history reset. Your chat history and uploaded files are intact."
    }

    case 'full_reset': {
      await supabase.from('project_messages').delete().eq('project_id', projectId)
      await supabase.from('quiz_history').delete().eq('project_id', projectId)
      await supabase.from('concept_mastery').delete().eq('project_id', projectId)
      await supabase
        .from('learner_profiles')
        .update({
          total_sessions: 0,
          weak_patterns: [],
          memory_hooks: [],
          interest_anchors: [],
        })
        .eq('project_id', projectId)

      await logEvent('system', 'MEMORY_FULL_RESET', { projectId }, projectId)
      return "✓ Full reset complete. Chat history, quiz scores, and concept map are all cleared. Your uploaded PDF files and knowledge base are still here — the AI still knows your study material."
    }

    default:
      return ''
  }
}

// API-level reset options (called from Overview page buttons)
export async function resetProjectData(
  projectId: string,
  type: 'chat' | 'quiz' | 'concepts' | 'full'
): Promise<void> {
  const supabase = getSupabaseAdmin()

  if (type === 'chat' || type === 'full') {
    await supabase.from('project_messages').delete().eq('project_id', projectId)
  }
  if (type === 'quiz' || type === 'concepts' || type === 'full') {
    await supabase.from('quiz_history').delete().eq('project_id', projectId)
  }
  if (type === 'concepts' || type === 'full') {
    await supabase.from('concept_mastery').delete().eq('project_id', projectId)
  }
  if (type === 'full') {
    await supabase
      .from('learner_profiles')
      .update({ total_sessions: 0, weak_patterns: [], memory_hooks: [], interest_anchors: [] })
      .eq('project_id', projectId)
  }

  await logEvent('system', `RESET_${type.toUpperCase()}`, { projectId }, projectId)
}
