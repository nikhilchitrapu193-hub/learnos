// tests/unit/key-vault.test.ts
// server-only is mocked via vitest.config.ts alias -> tests/__mocks__/server-only.ts
// Stored format: base64(iv).base64(authTag).base64(ciphertext)
// This secret is for testing only - not used in production.
process.env.KEY_VAULT_SECRET = '2zao9HvkqA2nz2B5zoeBHEREqGBu0+p05hnEP8K7Ag4='

import { describe, it, expect } from 'vitest'
import { encryptKey, decryptKey, keyLast4 } from '@/lib/key-vault'

describe('encryptKey / decryptKey round-trip', () => {
  it('decrypting what was encrypted returns the original value', () => {
    const original = 'sk-test-abc123xyz'
    const stored = encryptKey(original)
    const recovered = decryptKey(stored)
    expect(recovered).toBe(original)
  })

  it('two encryptions of the same value produce different ciphertexts (random IV)', () => {
    const key = 'gsk_somegroqkey'
    const c1 = encryptKey(key)
    const c2 = encryptKey(key)
    expect(c1).not.toBe(c2)
  })

  it('encrypted output is iv.tag.ciphertext - three dot-separated parts', () => {
    const stored = encryptKey('test')
    const parts = stored.split('.')
    expect(parts.length).toBe(3)
    expect(parts[0].length).toBe(16)  // 12-byte IV in base64
    expect(parts[1].length).toBe(24)  // 16-byte GCM tag in base64
  })

  it('handles long API keys correctly', () => {
    const long = 'nvapi-' + 'x'.repeat(80)
    expect(decryptKey(encryptKey(long))).toBe(long)
  })

  it('handles keys with special characters', () => {
    const special = 'sk-or-v1/abc+def=ghi'
    expect(decryptKey(encryptKey(special))).toBe(special)
  })

  it('throws on tampered ciphertext', () => {
    const stored = encryptKey('my-secret-key')
    const parts = stored.split('.')
    const tampered = parts[0] + '.' + parts[1] + '.' + 'X' + parts[2].slice(1)
    expect(() => decryptKey(tampered)).toThrow()
  })
})

describe('keyLast4', () => {
  it('returns the last 4 characters', () => {
    expect(keyLast4('gsk_abcdefghTAny')).toBe('TAny')
  })

  it('returns the whole string if shorter than 4 chars', () => {
    expect(keyLast4('ab')).toBe('ab')
  })

  it('handles exactly 4 chars', () => {
    expect(keyLast4('1234')).toBe('1234')
  })
})
