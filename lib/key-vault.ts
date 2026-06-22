// lib/key-vault.ts
// AES-256-GCM encryption for user-supplied API keys (BYOK).
// Security review F-6: random 12-byte IV per encryption, GCM auth tag stored
// and verified (tamper-evident), fail-closed on any mismatch, and a hard boot
// failure if the master secret is missing or the wrong length.
//
// The master secret KEY_VAULT_SECRET lives in the host env (Vercel env vars /
// local .env.local) and NEVER in the database. A database breach alone cannot
// decrypt any stored key.
//
// Stored format (single string): base64(iv).base64(authTag).base64(ciphertext)
import 'server-only'
import { createCipheriv, createDecipheriv, randomBytes } from 'crypto'

const ALGO = 'aes-256-gcm'
const IV_LENGTH = 12 // 96-bit IV, recommended for GCM

function getMasterKey(): Buffer {
  const secret = process.env.KEY_VAULT_SECRET
  if (!secret) {
    throw new Error(
      'KEY_VAULT_SECRET is not set. BYOK encryption cannot run. ' +
      'Set a 32-byte base64 secret in your environment.'
    )
  }
  const buf = Buffer.from(secret, 'base64')
  if (buf.length !== 32) {
    throw new Error(
      `KEY_VAULT_SECRET must decode to exactly 32 bytes (got ${buf.length}). ` +
      'Generate with: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'base64\'))"'
    )
  }
  return buf
}

export function encryptKey(plaintext: string): string {
  if (typeof plaintext !== 'string' || plaintext.length === 0) {
    throw new Error('encryptKey: plaintext must be a non-empty string')
  }
  const masterKey = getMasterKey()
  const iv = randomBytes(IV_LENGTH)
  const cipher = createCipheriv(ALGO, masterKey, iv)
  const ciphertext = Buffer.concat([
    cipher.update(plaintext, 'utf8'),
    cipher.final(),
  ])
  const authTag = cipher.getAuthTag()
  return [
    iv.toString('base64'),
    authTag.toString('base64'),
    ciphertext.toString('base64'),
  ].join('.')
}

export function decryptKey(stored: string): string {
  const masterKey = getMasterKey()
  const parts = stored.split('.')
  if (parts.length !== 3) {
    throw new Error('decryptKey: malformed stored value')
  }
  const iv = Buffer.from(parts[0], 'base64')
  const authTag = Buffer.from(parts[1], 'base64')
  const ciphertext = Buffer.from(parts[2], 'base64')

  const decipher = createDecipheriv(ALGO, masterKey, iv)
  decipher.setAuthTag(authTag) // fail-closed: throws on tamper/mismatch
  const plaintext = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ])
  return plaintext.toString('utf8')
}

// Last 4 chars for safe display (never the full key).
export function keyLast4(plaintext: string): string {
  return plaintext.slice(-4)
}
