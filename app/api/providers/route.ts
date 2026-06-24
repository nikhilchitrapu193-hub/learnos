// app/api/providers/route.ts
// Public provider registry for the settings UI - no auth required so the
// settings page can load the list even before the session cookie is set.
import { NextResponse } from 'next/server'
import { PROVIDER_REGISTRY } from '@/lib/providers'

export async function GET() {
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
