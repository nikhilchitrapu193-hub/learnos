// lib/fsrs-scheduler.ts
// Sprint 5: FSRS-6 scheduling via ts-fsrs.
// Replaces the hand-rolled SM-2 in scheduleCard() with the algorithm Anki has
// shipped since v23.10. Tracks stability, difficulty, and state per card.
//
// Lazy migration: a card with no FSRS state (stability == null) starts from
// createEmptyCard() seeded with its current review timestamp. Old SM-2 columns
// remain in the DB untouched; this scheduler only reads/writes FSRS columns.
//
// Rating mapping: the app's existing CardRating is 0=Again 1=Hard 3=Good 4=Easy.
// ts-fsrs Rating is Again=1 Hard=2 Good=3 Easy=4. mapRating() bridges them.
import 'server-only'
import {
  createEmptyCard,
  fsrs,
  generatorParameters,
  Rating,
  State,
  type Card as FsrsCard,
  type Grade,
} from 'ts-fsrs'

// The app's rating scale (kept for backward compatibility with the UI)
export type AppCardRating = 0 | 1 | 3 | 4

// FSRS memory state persisted per card / per topic
export type FsrsState = {
  stability: number
  difficulty: number
  due: Date
  state: number          // 0=New 1=Learning 2=Review 3=Relearning
  reps: number
  lapses: number
  scheduledDays: number
  lastReview: Date
}

// Stored DB shape (nullable for un-migrated cards)
export type StoredFsrs = {
  stability: number | null
  difficulty: number | null
  fsrs_state: number | null
  lapses: number | null
  last_review: string | null
  scheduled_days: number | null
  next_review: string | null
}

const params = generatorParameters({
  request_retention: 0.9,
  maximum_interval: 36500,
  enable_fuzz: true,
})
const scheduler = fsrs(params)

// Map app rating (0,1,3,4) to ts-fsrs Grade (Again=1..Easy=4)
function mapRating(appRating: AppCardRating): Grade {
  switch (appRating) {
    case 0: return Rating.Again as Grade
    case 1: return Rating.Hard as Grade
    case 3: return Rating.Good as Grade
    case 4: return Rating.Easy as Grade
  }
}

// Rebuild a ts-fsrs Card from stored DB state, or a fresh card if un-migrated.
function toFsrsCard(stored: StoredFsrs): FsrsCard {
  if (stored.stability == null || stored.difficulty == null) {
    // Lazy migration: never reviewed under FSRS yet -> empty card
    return createEmptyCard()
  }
  const due = stored.next_review ? new Date(stored.next_review) : new Date()
  const lastReview = stored.last_review ? new Date(stored.last_review) : undefined
  return {
    due,
    stability: stored.stability,
    difficulty: stored.difficulty,
    elapsed_days: 0,
    scheduled_days: stored.scheduled_days ?? 0,
    reps: 0,
    lapses: stored.lapses ?? 0,
    learning_steps: 0,
    state: (stored.fsrs_state ?? State.New) as State,
    last_review: lastReview,
  }
}

// Schedule the next review given the user's rating.
// Returns both the FSRS state (to persist) and a human interval string.
export function scheduleWithFsrs(
  stored: StoredFsrs,
  appRating: AppCardRating,
  now: Date = new Date()
): { state: FsrsState; intervalDays: number } {
  const card = toFsrsCard(stored)
  const grade = mapRating(appRating)
  const result = scheduler.next(card, now, grade)
  const next = result.card

  const intervalDays = Math.max(
    0,
    Math.round((next.due.getTime() - now.getTime()) / (24 * 60 * 60 * 1000))
  )

  return {
    state: {
      stability: next.stability,
      difficulty: next.difficulty,
      due: next.due,
      state: next.state as number,
      reps: next.reps,
      lapses: next.lapses,
      scheduledDays: next.scheduled_days,
      lastReview: now,
    },
    intervalDays,
  }
}

// Human-readable interval preview for the rating buttons (before tapping).
export function previewFsrsInterval(
  stored: StoredFsrs,
  appRating: AppCardRating,
  now: Date = new Date()
): string {
  const { intervalDays } = scheduleWithFsrs(stored, appRating, now)
  if (intervalDays < 1) return '<1d'
  if (intervalDays === 1) return '1d'
  if (intervalDays < 7) return `${intervalDays}d`
  if (intervalDays < 30) return `${Math.round(intervalDays / 7)}w`
  if (intervalDays < 365) return `${Math.round(intervalDays / 30)}mo`
  return `${Math.round(intervalDays / 365)}y`
}

export const FSRS_RATING_LABELS: Record<AppCardRating, string> = {
  0: 'Again', 1: 'Hard', 3: 'Good', 4: 'Easy',
}
