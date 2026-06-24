// lib/user-keys.ts
// Server-only data access for BYOK keys. All functions are scoped to a userId
// (the caller must have passed requireUser() first). RLS is the second line of
// defense; this app-layer scoping is the first.
//
// Security review:
//   F-3: provider allowlist + length cap enforced here before any encryption.
//   F-2: deleteUserKey hard-deletes (row physically removed).
//   No function ever returns a decrypted key to a caller that will serialize it
//        to the browser - getUserKeys is server-request-time only.
import 'server-only'
import { getSupabaseAdmin } from './supabase-admin'
import { encryptKey, decryptKey, keyLast4 } from './key-vault'

// Provider list is the single registry - adding a provider there automatically
// makes it valid here for user BYOK storage.
import { ALL_PROVIDER_IDS } from './providers'

const SUPPORTED_PROVIDERS = ALL_PROVIDER_IDS as readonly string[]
export type Provider = string

const MAX_KEY_LENGTH = 500

export function isSupportedProvider(p: string): p is Provider {
  return SUPPORTED_PROVIDERS.includes(p)
}

export function validateRawKey(provider: string, rawKey: string): string | null {
  if (!isSupportedProvider(provider)) return 'Unknown provider'
  if (typeof rawKey !== 'string') return 'Key must be a string'
  const trimmed = rawKey.trim()
  if (trimmed.length === 0) return 'Key is empty'
  if (trimmed.length > MAX_KEY_LENGTH) return 'Key is too long'
  return null
}

// Returns decrypted keys for use in the AI/embedding cascade at request time.
// Map of provider -> decrypted key. Missing/corrupt rows are skipped (never
// throws on a single bad row, so one bad key cannot break a user's whole app).
export async function getUserKeys(userId: string): Promise<Partial<Record<Provider, string>>> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('user_api_keys')
    .select('provider, encrypted_key')
    .eq('user_id', userId)

  if (error || !data) return {}

  const out: Partial<Record<Provider, string>> = {}
  for (const row of data) {
    if (!isSupportedProvider(row.provider)) continue
    try {
      out[row.provider] = decryptKey(row.encrypted_key)
    } catch {
      // Corrupt/tampered ciphertext: skip this provider, fall back to shared pool.
      continue
    }
  }
  return out
}

// Browser-safe metadata: provider + last4 only, never the key.
export async function listUserKeyMeta(userId: string): Promise<{ provider: Provider; last4: string }[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('user_api_keys')
    .select('provider, key_last4')
    .eq('user_id', userId)

  if (error || !data) return []
  return data
    .filter(r => isSupportedProvider(r.provider))
    .map(r => ({ provider: r.provider as Provider, last4: r.key_last4 }))
}

export async function saveUserKey(userId: string, provider: string, rawKey: string): Promise<void> {
  const err = validateRawKey(provider, rawKey)
  if (err) throw new Error(err)

  const trimmed = rawKey.trim()
  const supabase = getSupabaseAdmin()
  const { error } = await supabase
    .from('user_api_keys')
    .upsert(
      {
        user_id: userId,
        provider,
        encrypted_key: encryptKey(trimmed),
        key_last4: keyLast4(trimmed),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,provider' }
    )
  if (error) throw new Error(error.message)
}

// Hard delete (F-2): row physically removed, user reverts to shared pool.
export async function deleteUserKey(userId: string, provider: string): Promise<void> {
  if (!isSupportedProvider(provider)) throw new Error('Unknown provider')
  const supabase = getSupabaseAdmin()
  const { error } = await supabase
    .from('user_api_keys')
    .delete()
    .eq('user_id', userId)
    .eq('provider', provider)
  if (error) throw new Error(error.message)
}

export async function deleteAllUserKeys(userId: string): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase
    .from('user_api_keys')
    .delete()
    .eq('user_id', userId)
  if (error) throw new Error(error.message)
}
