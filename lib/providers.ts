// lib/providers.ts
// SINGLE SOURCE OF TRUTH for every AI/embedding provider LearnOS supports.
// Adding a new provider = adding one entry here.  Everything else (settings UI,
// user-key validation, AI cascade, embeddings cascade, env boot-check) reads
// from this list automatically.
//
// HOW TO ADD A NEW PROVIDER:
//   1. Add an entry to PROVIDER_REGISTRY below.
//   2. Add the corresponding env var to .env.example and your .env.local.
//   3. If it is a chat provider, wire it in lib/ai.ts chatWithXxx() and the
//      cascade in chat()/chatStream().  If it is an embed provider, wire it in
//      lib/embeddings.ts embedWithXxx() and generateEmbedding().
//   That is it - the settings page, validation, and boot-check update automatically.

export type ProviderKind = 'chat' | 'embed' | 'both'

export type ProviderDef = {
  id: string              // machine id used in DB + UserKeys
  label: string           // human-readable name
  kind: ProviderKind      // chat | embed | both
  envKey: string          // name of the env var holding the platform key
  hint: string            // URL where users get their own key
  prefix: string          // key prefix shown in the UI (e.g. "gsk_...")
  free: boolean           // true = has a meaningful free tier
  notes: string           // one-line description shown in settings
}

export const PROVIDER_REGISTRY: ProviderDef[] = [
  // -------------------------------------------------------------------------
  // CHAT PROVIDERS
  // -------------------------------------------------------------------------
  {
    id: 'sambanova', label: 'SambaNova', kind: 'chat',
    envKey: 'SAMBANOVA_API_KEY',
    hint: 'cloud.sambanova.ai', prefix: '',
    free: true,
    notes: 'Fast Llama 3.3 70B. Primary chat provider.',
  },
  {
    id: 'groq', label: 'Groq', kind: 'chat',
    envKey: 'GROQ_API_KEY',
    hint: 'console.groq.com', prefix: 'gsk_...',
    free: true,
    notes: 'Very fast inference. Good fallback when SambaNova is busy.',
  },
  {
    id: 'cerebras', label: 'Cerebras', kind: 'chat',
    envKey: 'CEREBRAS_API_KEY',
    hint: 'cloud.cerebras.ai', prefix: '',
    free: true,
    notes: 'Fast wafer-scale inference. Secondary fallback.',
  },
  {
    id: 'gemini', label: 'Gemini', kind: 'chat',
    envKey: 'GEMINI_API_KEY',
    hint: 'aistudio.google.com', prefix: 'AIza...',
    free: true,
    notes: 'Google Gemini 2.0 Flash. Tertiary fallback.',
  },
  {
    id: 'openrouter', label: 'OpenRouter', kind: 'chat',
    envKey: 'OPENROUTER_API_KEY',
    hint: 'openrouter.ai', prefix: 'sk-or-...',
    free: false,
    notes: 'Access 200+ models via one key. Pay-per-use.',
  },
  {
    id: 'mistral', label: 'Mistral', kind: 'chat',
    envKey: 'MISTRAL_API_KEY',
    hint: 'console.mistral.ai', prefix: '',
    free: true,
    notes: 'Mistral Large. ~1B tokens/month free — high-ceiling resilient lane.',
  },
  // -------------------------------------------------------------------------
  // EMBEDDING PROVIDERS
  // -------------------------------------------------------------------------
  {
    id: 'jina', label: 'Jina', kind: 'embed',
    envKey: 'JINA_API_KEY',
    hint: 'jina.ai', prefix: 'jina_...',
    free: true,
    notes: 'Primary embed provider. 10M free tokens.',
  },
  {
    id: 'voyage', label: 'Voyage', kind: 'embed',
    envKey: 'VOYAGE_API_KEY',
    hint: 'dash.voyageai.com', prefix: 'pa-...',
    free: true,
    notes: 'Embed fallback. Free tier available.',
  },
  {
    id: 'nvidia', label: 'NVIDIA NIM', kind: 'both',
    envKey: 'NVIDIA_API_KEY',
    hint: 'build.nvidia.com', prefix: 'nvapi-...',
    free: true,
    notes: 'Chat (Llama 3.3 70B, no daily token cap) + embed. Resilient fallback.',
  },
  {
    id: 'cohere', label: 'Cohere', kind: 'embed',
    envKey: 'COHERE_API_KEY',
    hint: 'dashboard.cohere.com', prefix: '',
    free: true,
    notes: 'Embed fallback. Free tier available.',
  },
]

// ---------------------------------------------------------------------------
// Derived views used across the codebase
// ---------------------------------------------------------------------------

export const CHAT_PROVIDERS   = PROVIDER_REGISTRY.filter(p => p.kind === 'chat' || p.kind === 'both')
export const EMBED_PROVIDERS  = PROVIDER_REGISTRY.filter(p => p.kind === 'embed' || p.kind === 'both')

// All provider ids - used for validation in user-keys.ts
export const ALL_PROVIDER_IDS = PROVIDER_REGISTRY.map(p => p.id)

// Map id -> def, for O(1) lookup
export const PROVIDER_MAP = new Map<string, ProviderDef>(
  PROVIDER_REGISTRY.map(p => [p.id, p])
)

// ---------------------------------------------------------------------------
// Boot-time env check (Option B): call once when the server starts.
// Logs which platform keys are present so you can see immediately after a
// .env change whether the new key was picked up (requires server restart).
// ---------------------------------------------------------------------------
export function logProviderBootStatus(): void {
  const active: string[] = []
  const missing: string[] = []
  for (const p of PROVIDER_REGISTRY) {
    if (process.env[p.envKey]) {
      active.push(p.label)
    } else {
      missing.push(p.label)
    }
  }
  console.log(`[LearnOS] Platform keys active : ${active.join(', ') || 'NONE'}`)
  if (missing.length) {
    console.log(`[LearnOS] Platform keys missing: ${missing.join(', ')} (users can BYOK)`)
  }
}
