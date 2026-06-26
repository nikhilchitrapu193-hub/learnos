// lib/history-summariser.ts
// Sprint 2: condense long chat histories before sending to the LLM.
// Instead of replaying 20 full messages, sends a 2-sentence summary of what
// was covered plus the last 4 messages verbatim.
// Why: keeps the static system-prompt prefix identical across turns so prompt
// caching actually hits. A full rolling history changes every turn, busting
// the cache on every request.
// Summary is generated once and stored in project_messages with role='summary'.
// It is refreshed when history grows by REFRESH_AFTER more messages.
import 'server-only'
import { ChatMessage } from './ai'
import { getSupabaseAdmin } from './supabase-admin'

const KEEP_RECENT    = 4   // always keep last N messages verbatim
const MIN_TO_CONDENSE = 10  // only condense when history exceeds this
const REFRESH_AFTER  = 10  // regenerate summary every N new messages

const SUMMARY_SYSTEM =
  'You are a note-taker. In 2 sentences summarise: topics taught, key concepts,' +
  ' and any weak areas the student showed. Be factual. Never invent content.'

export async function getCondensedHistory(
  projectId: string,
  history: ChatMessage[],
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  userKeys?: any
): Promise<ChatMessage[]> {
  if (history.length <= MIN_TO_CONDENSE) return history

  const supabase = getSupabaseAdmin()

  // Fetch existing summary row and message count at time of last summary
  const { data: summaryRow } = await supabase
    .from('project_messages')
    .select('content, created_at')
    .eq('project_id', projectId)
    .eq('role', 'summary')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  // Count non-summary messages to decide whether to refresh
  const { count: totalMessages } = await supabase
    .from('project_messages')
    .select('id', { count: 'exact', head: true })
    .eq('project_id', projectId)
    .neq('role', 'summary')

  const lastSummaryCount = summaryRow
    ? parseInt((summaryRow as { content: string; created_at: string } & Record<string, string>)['summary_at_count'] ?? '0')
    : 0
  const needsRefresh = !summaryRow || ((totalMessages ?? 0) - lastSummaryCount >= REFRESH_AFTER)

  let summary = summaryRow?.content ?? null

  if (needsRefresh) {
    const toSummarise = history.slice(0, -(KEEP_RECENT))
    const summaryInput = toSummarise
      .map(m => (m.role === 'user' ? 'Student: ' : 'Tutor: ') + m.content.slice(0, 400))
      .join('\n')

    try {
      const { chat } = await import('./ai')
      const result = await chat([
        { role: 'system', content: SUMMARY_SYSTEM },
        { role: 'user', content: summaryInput },
      ], userKeys)
      summary = result.answer

      // Upsert summary - one row per project
      await supabase
        .from('project_messages')
        .upsert({
          project_id: projectId,
          role: 'summary',
          content: summary,
          topic: 'session_summary',
          mode: String(totalMessages ?? 0),
        }, { onConflict: 'project_id,role' })
        .catch(() => {})
    } catch {
      // Summary generation failed - return full history, never break chat
      return history
    }
  }

  if (!summary) return history

  const recent = history.slice(-KEEP_RECENT)
  return [
    { role: 'assistant', content: '[Session so far: ' + summary + ']' },
    ...recent,
  ]
}
