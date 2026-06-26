// lib/key-vault-extras.ts
// Sprint 1: additions to the key-vault that don't change the existing crypto.
//
// 1. timingSafeCompare — replaces any === comparisons on key_hash / tokens
//    with crypto.timingSafeEqual (prevents timing-oracle attacks)
// 2. rotateKeyVaultSecret — re-encrypts all stored BYOK keys from the old
//    master secret to a new one (run this as a one-off script when rotating
//    KEY_VAULT_SECRET). Documented in the report; built here.
// 3. validateKeyVaultSecret — call on boot to catch misconfiguration early
//
// Ponytail: key-vault.ts is not modified — these are additive exports.
//   The rotation script is a CLI tool, not middleware.
import 'server-only'
import { createHash, timingSafeEqual } from 'crypto'

// ─── 1. Timing-safe comparison ───────────────────────────────────────────────
// Use this wherever you compare key_hash values from the DB against a provided
// hash. Plain === leaks timing information.
//
// We hash both sides to equal-length SHA-256 before comparing, which avoids
// the ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH error when lengths differ.
export function safeEquals(a: string, b: string): boolean {
  const hashA = createHash('sha256').update(a).digest()
  const hashB = createHash('sha256').update(b).digest()
  return timingSafeEqual(hashA, hashB)
}

// ─── 2. Boot-time secret validation ─────────────────────────────────────────
// Call this in your health-check or at module load. Fails loudly rather than
// silently producing bad ciphertext.
export function validateKeyVaultSecret(): void {
  const secret = process.env.KEY_VAULT_SECRET
  if (!secret) {
    throw new Error(
      '[key-vault] KEY_VAULT_SECRET is not set. ' +
      'Generate with: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'base64\'))"'
    )
  }
  const buf = Buffer.from(secret, 'base64')
  if (buf.length !== 32) {
    throw new Error(
      `[key-vault] KEY_VAULT_SECRET must decode to 32 bytes (got ${buf.length}). ` +
      'Regenerate it.'
    )
  }
}

// ─── 3. Key rotation ─────────────────────────────────────────────────────────
// Run as a one-off script when you need to rotate KEY_VAULT_SECRET:
//
//   OLD_KEY_VAULT_SECRET=<old_value> KEY_VAULT_SECRET=<new_value> \
//   npx ts-node --project tsconfig.json -e "
//     require('./lib/key-vault-extras').rotateKeyVaultSecret().then(console.log)
//   "
//
// The script:
//   1. Reads all rows from user_api_keys
//   2. Decrypts each with OLD_KEY_VAULT_SECRET
//   3. Re-encrypts with KEY_VAULT_SECRET (the new value)
//   4. Writes back atomically (upsert on user_id+provider)
//   5. Reports success/failure per row — a single bad row never aborts the rest
//
// After rotation: remove OLD_KEY_VAULT_SECRET from all environments.
export async function rotateKeyVaultSecret(): Promise<{
  rotated: number
  failed: number
  errors: string[]
}> {
  const oldSecret = process.env.OLD_KEY_VAULT_SECRET
  if (!oldSecret) {
    throw new Error('OLD_KEY_VAULT_SECRET must be set for rotation')
  }

  // Temporarily override the env so decryptKey reads the OLD secret
  const origSecret = process.env.KEY_VAULT_SECRET
  if (!origSecret) throw new Error('KEY_VAULT_SECRET (new value) must be set')

  // Import crypto functions directly to avoid the env-read in getMasterKey()
  const { createDecipheriv, createCipheriv, randomBytes } = await import('crypto')

  function decryptWithKey(stored: string, masterKey: Buffer): string {
    const parts = stored.split('.')
    if (parts.length !== 3) throw new Error('malformed stored value')
    const iv         = Buffer.from(parts[0], 'base64')
    const authTag    = Buffer.from(parts[1], 'base64')
    const ciphertext = Buffer.from(parts[2], 'base64')
    const decipher   = createDecipheriv('aes-256-gcm', masterKey, iv)
    decipher.setAuthTag(authTag)
    return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8')
  }

  function encryptWithKey(plaintext: string, masterKey: Buffer): string {
    const iv         = randomBytes(12)
    const cipher     = createCipheriv('aes-256-gcm', masterKey, iv)
    const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()])
    const authTag    = cipher.getAuthTag()
    return [iv.toString('base64'), authTag.toString('base64'), ciphertext.toString('base64')].join('.')
  }

  const oldKey = Buffer.from(oldSecret, 'base64')
  const newKey = Buffer.from(origSecret, 'base64')

  if (oldKey.length !== 32) throw new Error('OLD_KEY_VAULT_SECRET must decode to 32 bytes')
  if (newKey.length !== 32) throw new Error('KEY_VAULT_SECRET must decode to 32 bytes')

  const { getSupabaseAdmin } = await import('./supabase-admin')
  const supabase = getSupabaseAdmin()

  const { data: rows, error } = await supabase
    .from('user_api_keys')
    .select('user_id, provider, encrypted_key')

  if (error) throw new Error(`Could not read user_api_keys: ${error.message}`)

  let rotated = 0
  let failed  = 0
  const errors: string[] = []

  for (const row of rows ?? []) {
    try {
      const plaintext    = decryptWithKey(row.encrypted_key, oldKey)
      const newEncrypted = encryptWithKey(plaintext, newKey)

      const { error: upsertError } = await supabase
        .from('user_api_keys')
        .update({ encrypted_key: newEncrypted, updated_at: new Date().toISOString() })
        .eq('user_id', row.user_id)
        .eq('provider', row.provider)

      if (upsertError) throw new Error(upsertError.message)
      rotated++
    } catch (err) {
      failed++
      errors.push(`${row.user_id}/${row.provider}: ${err instanceof Error ? err.message : err}`)
    }
  }

  return { rotated, failed, errors }
}
