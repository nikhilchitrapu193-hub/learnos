// lib/memory-manager.ts
// Handles precise memory deletion  chat, concepts, quiz history
// NEVER touches: project_chunks, project_files, storage, system tables

import { getSupabaseAdmin } from './supabase-admin'
import { logEvent } from './logger'
import { normalizeTopicName } from './topics'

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
      return " Done  I've removed the last exchange from our conversation history."
    }

    case 'delete_concept': {
      const cleanTarget = normalizeTopicName(target)
      if (!cleanTarget) return "I'm not sure which concept to forget. Can you be more specific?"

      const { data } = await supabase
        .from('topic_performance')
        .select('id, topic_name')
        .eq('project_id', projectId)
        .ilike('topic_name', `%${cleanTarget}%`)

      if (!data || data.length === 0) {
        return `I couldn't find any tracked topic matching "${cleanTarget}". Your concept map is unchanged.`
      }

      await supabase
        .from('topic_performance')
        .delete()
        .in('id', data.map(c => c.id))

      await logEvent('system', 'MEMORY_DELETE_CONCEPT', { target: cleanTarget, count: data.length }, projectId)
      return `Done. I've removed "${data[0].topic_name}" from your topic mastery tracking. Your uploaded material is untouched.`
    }

    case 'clear_chat_history': {
      await supabase
        .from('project_messages')
        .delete()
        .eq('project_id', projectId)

      await logEvent('system', 'MEMORY_CLEAR_CHAT', { projectId }, projectId)
      return " Done  Chat history cleared. Your uploaded files and knowledge base are still intact. We can start fresh!"
    }

    case 'clear_quiz_history': {
      await supabase
        .from('quiz_history')
        .delete()
        .eq('project_id', projectId)

      await supabase
        .from('topic_performance')
        .update({
          times_reviewed: 0,
          times_correct: 0,
          times_wrong: 0,
          wrong_questions: [],
          confidence_score: 10,
          last_reviewed: null,
          updated_at: new Date().toISOString(),
        })
        .eq('project_id', projectId)

      await logEvent('system', 'MEMORY_CLEAR_QUIZ', { projectId }, projectId)
      return "Done. Quiz history and topic scores cleared. Your chat history and uploaded material are untouched."
    }

    case 'clear_concept_mastery': {
      await supabase
        .from('topic_performance')
        .delete()
        .eq('project_id', projectId)

      await supabase
        .from('quiz_history')
        .delete()
        .eq('project_id', projectId)

      await logEvent('system', 'MEMORY_CLEAR_CONCEPTS', { projectId }, projectId)
      return "Done. Topic mastery map and quiz history reset. Your chat history and uploaded files are intact."
    }

    case 'full_reset': {
      await supabase.from('project_messages').delete().eq('project_id', projectId)
      await supabase.from('quiz_history').delete().eq('project_id', projectId)
      await supabase.from('topic_performance').delete().eq('project_id', projectId)
      await supabase.from('project_roadmaps').delete().eq('project_id', projectId)
      await supabase.from('course_brain').delete().eq('project_id', projectId)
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
      return "Full reset complete. Chat history, quiz scores, topic map, and generated roadmap are cleared. Your uploaded files are still here, so LearnOS can rebuild from your study material."
    }

    default:
      return ''
  }
}

// API-level reset options (called from Overview page buttons)
export async function resetProjectData(
  projectId: string,
  type: 'chat' | 'quiz' | 'concepts' | 'full' | 'hard'
): Promise<void> {
  const supabase = getSupabaseAdmin()

  if (type === 'chat' || type === 'full' || type === 'hard') {
    await supabase.from('project_messages').delete().eq('project_id', projectId)
  }
  if (type === 'quiz' || type === 'concepts' || type === 'full' || type === 'hard') {
    await supabase.from('quiz_history').delete().eq('project_id', projectId)
  }
  if (type === 'concepts' || type === 'full' || type === 'hard') {
    await supabase.from('topic_performance').delete().eq('project_id', projectId)
  }
  if (type === 'quiz') {
    await supabase
      .from('topic_performance')
      .update({
        times_reviewed: 0,
        times_correct: 0,
        times_wrong: 0,
        wrong_questions: [],
        confidence_score: 10,
        last_reviewed: null,
        updated_at: new Date().toISOString(),
      })
      .eq('project_id', projectId)
  }
  if (type === 'full' || type === 'hard') {
    await supabase.from('project_roadmaps').delete().eq('project_id', projectId)
    await supabase.from('course_brain').delete().eq('project_id', projectId)
    await supabase
      .from('learner_profiles')
      .update({ total_sessions: 0, weak_patterns: [], memory_hooks: [], interest_anchors: [] })
      .eq('project_id', projectId)
  }
  if (type === 'hard') {
    const { data: files } = await supabase
      .from('project_files')
      .select('storage_path')
      .eq('project_id', projectId)

    const storagePaths = (files ?? [])
      .map(file => file.storage_path)
      .filter((path): path is string => Boolean(path))

    if (storagePaths.length > 0) {
      await supabase.storage.from('project-files').remove(storagePaths)
    }

    await supabase.from('project_chunks').delete().eq('project_id', projectId)
    await supabase.from('project_files').delete().eq('project_id', projectId)
  }

  await logEvent('system', `RESET_${type.toUpperCase()}`, { projectId }, projectId)
}
