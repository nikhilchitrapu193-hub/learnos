// app/api/providers/route.ts
// Returns the public (non-secret) provider registry for the settings UI.
// Also returns which providers have a platform key set (true/false only - never
// the key itself) so the UI can show "Platform key active" vs "No platform key".
import { NextResponse } from 'next/server'
import { requireUser } from '@/lib/auth'
import { PROVIDER_REGISTRY } from '@/lib/providers'

export async function GET() {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  const providers = PROVIDER_REGISTRY.map(p => ({
    id: p.id,
    label: p.label,
    kind: p.kind,
    hint: p.hint,
    prefix: p.prefix,
    free: p.free,
    notes: p.notes,
    hasPlatformKey: !!process.env[p.envKey],
  }))

  return NextResponse.json({ providers })
}
