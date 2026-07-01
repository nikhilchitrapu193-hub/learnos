// app/api/compliance/route.ts
// P1.3 DPDP endpoints.
//   GET                         → current compliance state for the signed-in user
//   POST { action: 'declare_age', dateOfBirth }
//   POST { action: 'request_consent', parentEmail, parentName? }
//   POST { action: 'grant_consent', consentToken }   (public — parent has no login)
//   POST { action: 'export_data' }                   → all the user's data (erasure/portability)
//   DELETE                       → delete the user's data (right to erasure)
import { NextResponse } from 'next/server'
import { requireUser } from '@/lib/auth'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { safeMessage } from '@/lib/error-logger'
import {
  getComplianceState, declareAge, requestParentalConsent, grantParentalConsent,
  logConsentEvent,
} from '@/lib/compliance'

function clientIp(req: Request): string | null {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? null
}

export async function GET() {
  const auth = await requireUser()
  if (!auth.ok) return auth.response
  const state = await getComplianceState(auth.userId)
  return NextResponse.json(state ?? { userId: auth.userId, needsAgeDeclaration: true })
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}))
  const action = body.action as string

  // grant_consent is PUBLIC (the parent has no login)
  if (action === 'grant_consent') {
    if (!body.consentToken) return NextResponse.json({ error: 'consentToken required' }, { status: 400 })
    const result = await grantParentalConsent({ consentToken: body.consentToken, ip: clientIp(req) })
    if (!result.ok) return NextResponse.json({ error: 'Invalid or expired consent link' }, { status: 404 })
    return NextResponse.json({ ok: true })
  }

  // Everything else requires auth
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  try {
    if (action === 'declare_age') {
      if (!body.dateOfBirth) return NextResponse.json({ error: 'dateOfBirth required' }, { status: 400 })
      const result = await declareAge({ userId: auth.userId, dateOfBirth: body.dateOfBirth, ip: clientIp(req) })
      return NextResponse.json(result)
    }

    if (action === 'request_consent') {
      if (!body.parentEmail) return NextResponse.json({ error: 'parentEmail required' }, { status: 400 })
      const result = await requestParentalConsent({
        userId: auth.userId, parentEmail: body.parentEmail, parentName: body.parentName, ip: clientIp(req),
      })
      // Return the consent link so the student can forward it (no email provider wired yet)
      return NextResponse.json({
        ok: true,
        consentToken: result.consentToken,
        consentUrl: `/consent/${result.consentToken}`,
      })
    }

    if (action === 'export_data') {
      const supabase = getSupabaseAdmin()
      const [projects, files, messages, goals, sessions, compliance] = await Promise.all([
        supabase.from('projects').select('*').eq('user_id', auth.userId),
        supabase.from('project_files').select('*').in('project_id',
          (await supabase.from('projects').select('id').eq('user_id', auth.userId)).data?.map(p => p.id) ?? []),
        supabase.from('project_messages').select('*').in('project_id',
          (await supabase.from('projects').select('id').eq('user_id', auth.userId)).data?.map(p => p.id) ?? []),
        supabase.from('study_goals').select('*').eq('user_id', auth.userId),
        supabase.from('study_sessions').select('*').eq('user_id', auth.userId),
        supabase.from('user_compliance').select('*').eq('user_id', auth.userId),
      ])
      await logConsentEvent({ userId: auth.userId, event: 'data_export', actor: 'user', ip: clientIp(req) })
      return NextResponse.json({
        exportedAt: new Date().toISOString(),
        userId: auth.userId,
        data: {
          projects: projects.data ?? [],
          files: files.data ?? [],
          messages: messages.data ?? [],
          goals: goals.data ?? [],
          sessions: sessions.data ?? [],
          compliance: compliance.data ?? [],
        },
      })
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (err) {
    return NextResponse.json({ error: safeMessage(err) }, { status: 500 })
  }
}

// Right to erasure: delete the user's data
export async function DELETE(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response
  try {
    const supabase = getSupabaseAdmin()
    // Deleting projects cascades to files/messages/chunks via FK ON DELETE CASCADE
    await supabase.from('projects').delete().eq('user_id', auth.userId)
    await supabase.from('study_goals').delete().eq('user_id', auth.userId)
    await logConsentEvent({ userId: auth.userId, event: 'data_delete', actor: 'user', ip: clientIp(req) })
    return NextResponse.json({ ok: true, message: 'Your learning data has been deleted.' })
  } catch (err) {
    return NextResponse.json({ error: safeMessage(err) }, { status: 500 })
  }
}
