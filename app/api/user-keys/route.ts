// app/api/user-keys/route.ts
// BYOK key management. Auth-gated. Never returns a raw key. Rate-limited.
//
// GET    -> list provider + last4 (browser-safe metadata only)
// POST   -> save/update a key   { provider, key }
// DELETE -> remove one key      { provider }   OR  { all: true } to purge
import { NextResponse } from 'next/server'
import { requireUser } from '@/lib/auth'
import { rateLimit, maybeSweep } from '@/lib/rate-limit-redis'
import {
  listUserKeyMeta, saveUserKey, deleteUserKey, deleteAllUserKeys,
  validateRawKey,
} from '@/lib/user-keys'
import { logEvent } from '@/lib/logger'
import { logError, safeMessage } from '@/lib/error-logger'

export async function GET() {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  const keys = await listUserKeyMeta(auth.userId)
  return NextResponse.json({ keys })
}

export async function POST(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  maybeSweep()
  const rl = await rateLimit(`${auth.userId}:save-key`, 20, 60) // 20/min
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } }
    )
  }

  let body: any
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { provider, key } = body ?? {}
  const validationError = validateRawKey(provider, key)
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 })
  }

  try {
    await saveUserKey(auth.userId, provider, key)
    // IMPORTANT: do NOT log the key or the body. Provider name only.
    await logEvent('system', 'user_key_saved', { provider }, undefined)
    return NextResponse.json({ ok: true })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to save key'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  let body: any = {}
  try {
    body = await req.json()
  } catch {
    // allow empty body for safety, treat as no-op below
  }

  try {
    if (body?.all === true) {
      await deleteAllUserKeys(auth.userId)
      await logEvent('system', 'user_keys_deleted_all', {}, undefined)
      return NextResponse.json({ ok: true, deleted: 'all' })
    }
    if (typeof body?.provider === 'string') {
      await deleteUserKey(auth.userId, body.provider)
      await logEvent('system', 'user_key_deleted', { provider: body.provider }, undefined)
      return NextResponse.json({ ok: true, deleted: body.provider })
    }
    return NextResponse.json({ error: 'provider or all:true required' }, { status: 400 })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to delete key'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
