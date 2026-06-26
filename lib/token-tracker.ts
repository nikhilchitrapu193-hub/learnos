// lib/token-tracker.ts
// Sprint 2: instrument token usage per route.
// Reads cached_tokens and prompt_tokens from provider responses so you can
// verify prompt caching is actually hitting in production.
// Logs to app_logs via logEvent. Zero new dependencies.
import 'server-only'
import { logEvent } from './logger'

export type TokenUsage = {
  promptTokens: number
  cachedTokens: number
  completionTokens: number
  totalTokens: number
  cacheHitRate: number
}

// Parse token usage from any OpenAI-compatible response object.
// Handles SambaNova, Groq, Cerebras, Gemini, OpenRouter field name variants.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function parseTokenUsage(response: any): TokenUsage | null {
  try {
    const usage = response?.usage
    if (!usage) return null
    const promptTokens     = usage.prompt_tokens      ?? usage.input_tokens      ?? 0
    const completionTokens = usage.completion_tokens  ?? usage.output_tokens     ?? 0
    const cachedTokens     = usage.prompt_tokens_details?.cached_tokens
                          ?? usage.cache_read_input_tokens
                          ?? 0
    const totalTokens      = usage.total_tokens ?? (promptTokens + completionTokens)
    const cacheHitRate     = promptTokens > 0 ? cachedTokens / promptTokens : 0
    return { promptTokens, cachedTokens, completionTokens, totalTokens, cacheHitRate }
  } catch {
    return null
  }
}

export async function logTokenUsage(
  route: string,
  provider: string,
  usage: TokenUsage,
  projectId?: string
): Promise<void> {
  if (usage.totalTokens === 0) return
  await logEvent('token_usage', 'TOKEN_USAGE', {
    route,
    provider,
    promptTokens:     usage.promptTokens,
    cachedTokens:     usage.cachedTokens,
    completionTokens: usage.completionTokens,
    totalTokens:      usage.totalTokens,
    cacheHitRate:     Math.round(usage.cacheHitRate * 100) + '%',
  }, projectId).catch(() => {})

  if (
    process.env.NODE_ENV === 'development' &&
    usage.promptTokens > 500 &&
    usage.cacheHitRate === 0
  ) {
    console.warn(
      '[token-tracker] ' + provider + ' cache hit 0% on ' + route +
      '. Check static-first prompt ordering.'
    )
  }
}
