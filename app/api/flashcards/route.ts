// app/api/flashcards/route.ts
// GET  ?projectId=&topic=   - fetch due cards (or all for a topic if none due)
// POST { projectId, topic } - generate cards for a topic from its chunks
// PUT  { cardId, rating }   - submit SM-2 rating (0=Again 1=Hard 3=Good 4=Easy)
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { requireUser } from '@/lib/auth'
import { rateLimit, maybeSweep } from '@/lib/rate-limit-redis'
import { getUserKeys } from '@/lib/user-keys'
import { chat } from '@/lib/ai'
import { scheduleCard, CardRating } from '@/lib/spaced-repetition'
import { scheduleWithFsrs, type AppCardRating } from '@/lib/fsrs-scheduler'
import { validateBody } from '@/lib/validate'
import { logError, safeMessage } from '@/lib/error-logger'

// GET: fetch due cards for a topic (up to 20)
export async function GET(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  const { searchParams } = new URL(req.url)
  const projectId = searchParams.get('projectId') || ''
  const topic = searchParams.get('topic') || ''
  if (!projectId) return NextResponse.json({ error: 'projectId required' }, { status: 400 })

  try {
    const supabase = getSupabaseAdmin()
    let query = supabase
      .from('flashcards')
      .select('*')
      .eq('project_id', projectId)
      .eq('user_id', auth.userId)
      .lte('next_review', new Date().toISOString())
      .order('next_review', { ascending: true })
      .limit(20)

    if (topic) query = query.eq('topic', topic)

    const { data, error } = await query
    if (error) return NextResponse.json({ error: safeMessage(error) }, { status: 500 })

    // If nothing due, return a few cards anyway for practice
    if (!data || data.length === 0) {
      let allQuery = supabase
        .from('flashcards')
        .select('*')
        .eq('project_id', projectId)
        .eq('user_id', auth.userId)
        .order('last_reviewed', { ascending: true, nullsFirst: true })
        .limit(10)
      if (topic) allQuery = allQuery.eq('topic', topic)
      const { data: allCards } = await allQuery
      return NextResponse.json({ cards: allCards || [], dueCount: 0 })
    }

    return NextResponse.json({ cards: data, dueCount: data.length })
  } catch (err) {
    await logError(err, { route: '/api/flashcards GET', action: 'FETCH_CARDS_FAILED' })
    return NextResponse.json({ error: safeMessage(err) }, { status: 500 })
  }
}

// POST: generate flashcards for a topic
export async function POST(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  maybeSweep()
  const rl = await rateLimit(`${auth.userId}:flashgen`, 10, 300)
  if (!rl.allowed) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })

  try {
    const body = await req.json()
    const parsed = validateBody<{ projectId: string; topic: string }>(body, { projectId: 'uuid', topic: 'string' })
    if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 })
    const { projectId, topic } = parsed.value

    const supabase = getSupabaseAdmin()

    // Ownership check
    const { data: project } = await supabase.from('projects').select('id').eq('id', projectId).eq('user_id', auth.userId).single()
    if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    // Check if cards already exist for this topic
    const { data: existing } = await supabase.from('flashcards').select('id').eq('project_id', projectId).eq('user_id', auth.userId).eq('topic', topic).limit(1)
    if (existing && existing.length > 0) return NextResponse.json({ message: 'Cards already generated', generated: 0 })

    // Retrieve the best chunks for this topic
    const { data: chunks } = await supabase
      .from('project_chunks')
      .select('content')
      .eq('project_id', projectId)
      .not('content', 'ilike', '%......%')
      .limit(6)

    const context = (chunks || []).map(c => c.content).join('\n\n')

    const userKeys = await getUserKeys(auth.userId)
    const result = await chat([
      {
        role: 'system',
        content: 'You generate flashcards for exam preparation. Respond ONLY with valid JSON - no markdown fences, no preamble.',
      },
      {
        role: 'user',
        content: `Generate 8 flashcards for the topic "${topic}" based on this study material:\n\n${context}\n\nReturn a JSON array of objects with keys "front" (question or concept, max 20 words) and "back" (answer or definition, max 60 words). Make each card exam-focused and specific. Return ONLY the JSON array, nothing else.`,
      },
    ], userKeys)

    let cards: { front: string; back: string }[] = []
    try {
      const raw = result.answer.replace(/```json|```/g, '').trim()
      cards = JSON.parse(raw)
      if (!Array.isArray(cards)) throw new Error('not array')
    } catch {
      return NextResponse.json({ error: 'Card generation failed - please try again' }, { status: 500 })
    }

    const rows = cards.filter(c => c.front && c.back).map(c => ({
      project_id: projectId,
      user_id: auth.userId,
      topic,
      front: c.front.trim(),
      back: c.back.trim(),
    }))

    const { error } = await supabase.from('flashcards').insert(rows)
    if (error) return NextResponse.json({ error: safeMessage(error) }, { status: 500 })

    return NextResponse.json({ generated: rows.length, message: `Generated ${rows.length} flashcards for ${topic}` })
  } catch (err) {
    await logError(err, { route: '/api/flashcards POST', action: 'GENERATE_CARDS_FAILED' })
    return NextResponse.json({ error: safeMessage(err) }, { status: 500 })
  }
}

// PUT: rate a card with SM-2
export async function PUT(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  try {
    const body = await req.json()
    const { cardId, rating } = body
    if (!cardId || rating === undefined) return NextResponse.json({ error: 'cardId and rating required' }, { status: 400 })
    if (![0, 1, 3, 4].includes(rating)) return NextResponse.json({ error: 'rating must be 0, 1, 3, or 4' }, { status: 400 })

    const supabase = getSupabaseAdmin()
    const { data: card } = await supabase.from('flashcards').select('*').eq('id', cardId).eq('user_id', auth.userId).single()
    if (!card) return NextResponse.json({ error: 'Card not found' }, { status: 404 })

    // Sprint 5: FSRS-6 scheduling (lazy migration from SM-2)
    const fsrs = scheduleWithFsrs({
      stability: card.stability ?? null,
      difficulty: card.difficulty ?? null,
      fsrs_state: card.fsrs_state ?? null,
      lapses: card.lapses ?? null,
      last_review: card.last_review ?? null,
      scheduled_days: card.scheduled_days ?? null,
      next_review: card.next_review ?? null,
    }, rating as AppCardRating)

    // Keep SM-2 columns updated too (backward compat) + write FSRS state
    const sm2 = scheduleCard(rating as CardRating, {
      easeFactor: card.ease_factor,
      intervalDays: card.interval_days,
      repetitions: card.repetitions,
    })

    const { error } = await supabase.from('flashcards').update({
      // FSRS-6 state (primary)
      stability: fsrs.state.stability,
      difficulty: fsrs.state.difficulty,
      fsrs_state: fsrs.state.state,
      lapses: fsrs.state.lapses,
      scheduled_days: fsrs.state.scheduledDays,
      last_review: fsrs.state.lastReview.toISOString(),
      next_review: fsrs.state.due.toISOString(),
      // SM-2 columns (kept in sync for backward compatibility)
      ease_factor: sm2.easeFactor,
      interval_days: fsrs.intervalDays,
      repetitions: sm2.repetitions,
      last_reviewed: new Date().toISOString(),
    }).eq('id', cardId).eq('user_id', auth.userId)

    if (error) return NextResponse.json({ error: safeMessage(error) }, { status: 500 })
    return NextResponse.json({ ok: true, nextReview: fsrs.state.due, intervalDays: fsrs.intervalDays })
  } catch (err) {
    await logError(err, { route: '/api/flashcards PUT', action: 'RATE_CARD_FAILED' })
    return NextResponse.json({ error: safeMessage(err) }, { status: 500 })
  }
}
