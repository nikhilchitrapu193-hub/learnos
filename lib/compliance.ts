// lib/compliance.ts
// P1.3 DPDP compliance: age gate + verifiable parental consent + immutable logs.
//
// India DPDP Act: anyone under 18 is a "child". Processing a child's data needs
// verifiable parental consent; profiling/behavioural monitoring/targeted ads to
// children are restricted. This module centralises the rules so every surface
// enforces them the same way.
import 'server-only'
import crypto from 'crypto'
import { getSupabaseAdmin } from './supabase-admin'

export type ConsentStatus = 'not_required' | 'pending' | 'granted' | 'revoked'
export type AgeBracket = 'under_13' | '13_17' | '18_plus' | 'unknown'

export type ComplianceState = {
  userId: string
  dateOfBirth: string | null
  isMinor: boolean | null
  ageBracket: AgeBracket
  consentStatus: ConsentStatus
  allowProfiling: boolean
  allowAnalytics: boolean
  onboardingDone: boolean
}

// ── Age math ─────────────────────────────────────────────────────────────────
export function ageFromDob(dob: string): number {
  const birth = new Date(dob)
  const now = new Date()
  let age = now.getFullYear() - birth.getFullYear()
  const m = now.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--
  return age
}

export function bracketForAge(age: number): AgeBracket {
  if (age < 13) return 'under_13'
  if (age < 18) return '13_17'
  return '18_plus'
}

export function isMinorAge(age: number): boolean {
  return age < 18   // DPDP threshold
}

// ── Read compliance state ────────────────────────────────────────────────────
export async function getComplianceState(userId: string): Promise<ComplianceState | null> {
  const supabase = getSupabaseAdmin()
  const { data } = await supabase
    .from('user_compliance')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle()
  if (!data) return null
  return {
    userId: data.user_id,
    dateOfBirth: data.date_of_birth,
    isMinor: data.is_minor,
    ageBracket: data.age_bracket,
    consentStatus: data.consent_status,
    allowProfiling: data.allow_profiling,
    allowAnalytics: data.allow_analytics,
    onboardingDone: data.onboarding_done,
  }
}

// ── Append to the immutable consent log ──────────────────────────────────────
export async function logConsentEvent(params: {
  userId: string
  event: string
  detail?: Record<string, unknown>
  actor?: 'user' | 'parent' | 'system'
  ip?: string | null
}): Promise<void> {
  try {
    const supabase = getSupabaseAdmin()
    const ipHash = params.ip
      ? crypto.createHash('sha256').update(params.ip).digest('hex').slice(0, 32)
      : null
    await supabase.from('consent_log').insert({
      user_id: params.userId,
      event: params.event,
      detail: params.detail ?? {},
      actor: params.actor ?? 'system',
      ip_hash: ipHash,
    })
  } catch {
    // never break the flow over logging
  }
}

// ── Declare age (called at signup / age gate) ────────────────────────────────
// Sets minor flag, forces profiling/analytics off for minors, and sets consent
// to 'pending' when a minor (so a parent must confirm before full processing).
export async function declareAge(params: {
  userId: string
  dateOfBirth: string
  ip?: string | null
}): Promise<{ isMinor: boolean; consentRequired: boolean }> {
  const supabase = getSupabaseAdmin()
  const age = ageFromDob(params.dateOfBirth)
  const minor = isMinorAge(age)
  const bracket = bracketForAge(age)

  await supabase.from('user_compliance').upsert({
    user_id: params.userId,
    date_of_birth: params.dateOfBirth,
    is_minor: minor,
    age_bracket: bracket,
    consent_status: minor ? 'pending' : 'not_required',
    allow_profiling: !minor,   // minors: profiling OFF (non-negotiable)
    allow_analytics: !minor,   // minors: behavioural analytics OFF
    onboarding_done: !minor,   // adults finish onboarding here; minors need consent
    updated_at: new Date().toISOString(),
  }, { onConflict: 'user_id' })

  await logConsentEvent({
    userId: params.userId,
    event: 'age_declared',
    detail: { age_bracket: bracket, is_minor: minor },
    actor: 'user',
    ip: params.ip,
  })

  return { isMinor: minor, consentRequired: minor }
}

// ── Request parental consent: generate token, store parent contact ───────────
export async function requestParentalConsent(params: {
  userId: string
  parentEmail: string
  parentName?: string
  ip?: string | null
}): Promise<{ consentToken: string }> {
  const supabase = getSupabaseAdmin()
  const token = crypto.randomBytes(24).toString('hex')

  await supabase.from('user_compliance').update({
    parent_email: params.parentEmail,
    parent_name: params.parentName ?? null,
    consent_token: token,
    consent_status: 'pending',
    updated_at: new Date().toISOString(),
  }).eq('user_id', params.userId)

  await logConsentEvent({
    userId: params.userId,
    event: 'consent_requested',
    detail: { parent_email: params.parentEmail },
    actor: 'user',
    ip: params.ip,
  })

  // NOTE: emailing the parent the consent link is done by the caller/route
  // (no email provider wired yet — the token + link are returned for now).
  return { consentToken: token }
}

// ── Grant consent (parent clicks the link) ───────────────────────────────────
export async function grantParentalConsent(params: {
  consentToken: string
  ip?: string | null
}): Promise<{ ok: boolean; userId?: string }> {
  const supabase = getSupabaseAdmin()
  const { data: row } = await supabase
    .from('user_compliance')
    .select('user_id')
    .eq('consent_token', params.consentToken)
    .maybeSingle()

  if (!row?.user_id) return { ok: false }

  await supabase.from('user_compliance').update({
    consent_status: 'granted',
    consent_granted_at: new Date().toISOString(),
    onboarding_done: true,
    updated_at: new Date().toISOString(),
  }).eq('user_id', row.user_id)

  await logConsentEvent({
    userId: row.user_id,
    event: 'consent_granted',
    detail: {},
    actor: 'parent',
    ip: params.ip,
  })

  return { ok: true, userId: row.user_id }
}

// ── Gate helper: may we process this user's data fully? ───────────────────────
// Adults: always yes. Minors: only once consent granted.
export async function canProcessFully(userId: string): Promise<boolean> {
  const state = await getComplianceState(userId)
  if (!state) return false          // no compliance record → block until age declared
  if (!state.isMinor) return true   // adult
  return state.consentStatus === 'granted'
}
