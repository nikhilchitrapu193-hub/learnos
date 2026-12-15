// lib/learn.ts  <- REPLACE
// Server-side read layer for the NCERT course (/learn).
//
// The course itself (classes, chapters, topic pages) comes from the in-memory
// snapshot in lib/course-snapshot.ts. This file adds the one thing that belongs
// to a single student: which topics they have marked as done. So a request
// costs one small database read, not a dozen.
//
// Every topic in the current syllabus opens a page: the full lesson when its
// teaching entry has passed review, otherwise a topic page built from the
// genome. Teaching text that has not passed review is never returned from here.
// No AI call is made anywhere on this path.
import 'server-only'
import { getSupabaseAdmin } from './supabase-admin'
import { getCourse } from './course-snapshot'
import { RICH_LESSONS } from '../content/lessons/index'
import inventoryClass10 from '../content/lessons/class-10/inventory.json'
import { isLessonReviewer, richLessonServable, type RichLesson } from './rich-lesson'
import { chapterCover, type ChapterCover, type ChapterInventory } from './lesson-coverage'
import type { CourseConcept, CourseTopic } from './course-build'
import {
  bookFor, gradeOf, GRADES, isConceptId, isHeldBack, nextUp, opensPage,
  type CoverageCounts, type LessonStatus,
} from './learn-catalog'

export type { LessonBody, MapLink, TextbookLine, TopicLink } from './course-build'

// rich: this topic has an interactive lesson file. 'ready' = reviewed, shown to
// everyone; 'draft' = not reviewed, listed for reviewers only.
export type IndexConcept = {
  concept_id: string; name: string; status: LessonStatus; has_widget: boolean; done: boolean; rich?: 'ready' | 'draft'
}
// draft_cover: for reviewers only, and only while a chapter has draft lessons:
// how much of the chapter (as listed in the class's inventory.json) they account for.
export type IndexChapter = {
  chapter_ref: string; number: number; title: string; concepts: IndexConcept[]; coverage: CoverageCounts; held_back: number
  draft_cover?: ChapterCover
}

// What each chapter contains, by chapter ref. Only Class 10 has a list so far.
const INVENTORY = inventoryClass10 as unknown as Record<string, ChapterInventory>

// The reviewer's summary line for a chapter, or null when it has no list or no lessons.
export function draftCoverFor(chapterRef: string, lessons: Record<string, RichLesson> = RICH_LESSONS): ChapterCover | null {
  const inv = INVENTORY[chapterRef]
  if (!inv) return null
  const mine = Object.values(lessons).filter(l => l.concept_id.startsWith(chapterRef + '-'))
  return mine.length > 0 ? chapterCover(inv, mine) : null
}
export type LearnIndex = {
  grade: number
  subject: string
  book: string
  note: string | null
  chapters: IndexChapter[]
  coverage: CoverageCounts
  open_topics: number
  done: number
  held_back: number
  next_up: { concept_id: string; name: string } | null
}

// rich: the interactive lesson, when one exists and this viewer may see it.
// rich_draft: true when it is an unreviewed draft shown to a reviewer.
export type Topic = CourseTopic & { done: boolean; rich: RichLesson | null; rich_draft: boolean }

// The interactive lesson for a concept as this viewer may see it.
function richFor(conceptId: string, email?: string | null): { lesson: RichLesson; draft: boolean } | null {
  const lesson = RICH_LESSONS[conceptId]
  if (!lesson) return null
  if (richLessonServable(lesson)) return { lesson, draft: false }
  return isLessonReviewer(email) ? { lesson, draft: true } : null
}

export type GradeSummary = { grade: number; book: string; chapters: number; topics: number; lessons: number; done: number }
export type CourseSummary = { grades: GradeSummary[]; last_grade: number | null }

const EMPTY: CoverageCounts = { total: 0, live: 0, in_review: 0, not_written: 0, not_in_syllabus: 0 }

// Concept ids this student has marked as done, newest first.
async function doneList(userId: string | null | undefined, grade?: number): Promise<string[]> {
  if (!userId) return []
  let q = getSupabaseAdmin().from('lesson_progress').select('concept_id, completed_at').eq('user_id', userId)
  if (grade) q = q.like('concept_id', `%-C${grade}CH%`)
  const { data, error } = await q.order('completed_at', { ascending: false }).limit(5000)
  if (error) throw new Error(`lesson progress: ${error.message}`)
  return ((data ?? []) as { concept_id: string }[]).map(r => r.concept_id)
}

// Every topic of a class, grouped by chapter, in textbook order, with this
// student's ticks. Held-back concepts are counted but not listed.
export async function getLearnIndex(grade: number, userId?: string | null, email?: string | null): Promise<LearnIndex> {
  const [course, doneIds] = await Promise.all([getCourse(), doneList(userId, grade)])
  const g = course.grades[grade]
  const book = bookFor(grade)
  if (!g) {
    return {
      grade, subject: 'mathematics', book: book.name, note: book.note, chapters: [], coverage: { ...EMPTY },
      open_topics: 0, done: 0, held_back: 0, next_up: null,
    }
  }
  const done = new Set(doneIds)
  const withDone = (c: CourseConcept): IndexConcept => {
    const rich = opensPage(c.status) ? richFor(c.concept_id, email) : null
    return { ...c, done: done.has(c.concept_id), ...(rich ? { rich: rich.draft ? 'draft' as const : 'ready' as const } : {}) }
  }
  const chapters: IndexChapter[] = g.chapters.map(ch => {
    const concepts = ch.concepts.map(withDone)
    const cover = concepts.some(c => c.rich === 'draft') ? draftCoverFor(ch.chapter_ref) : null
    return { ...ch, concepts, ...(cover ? { draft_cover: cover } : {}) }
  })
  const all = chapters.flatMap(ch => ch.concepts)
  const next = nextUp(all)
  return {
    grade,
    subject: g.subject,
    book: g.book,
    note: g.note,
    chapters,
    coverage: g.coverage,
    open_topics: g.open_topics,
    done: all.filter(c => opensPage(c.status) && c.done).length,
    held_back: g.held_back,
    next_up: next ? { concept_id: next.concept_id, name: next.name } : null,
  }
}

// One line per class for the dashboard: how much there is and how far the student has got.
export async function getCourseSummary(userId?: string | null): Promise<CourseSummary> {
  const [course, doneIds] = await Promise.all([getCourse(), doneList(userId)])
  const done = new Set(doneIds)
  const lastGrade = doneIds.length > 0 ? gradeOf(doneIds[0]) || null : null
  return {
    grades: GRADES.map(grade => {
      const g = course.grades[grade]
      return {
        grade,
        book: bookFor(grade).name,
        chapters: g ? g.chapters.length : 0,
        topics: g ? g.open_topics : 0,
        lessons: g ? g.lessons : 0,
        done: g ? g.order.filter(id => done.has(id)).length : 0,
      }
    }),
    last_grade: lastGrade,
  }
}

// The page for one concept, or null when it is unknown, held back, or removed
// from the current syllabus.
export async function getTopic(conceptId: string, userId?: string | null, email?: string | null): Promise<Topic | null> {
  if (!isConceptId(conceptId) || isHeldBack(conceptId)) return null
  const one = async (): Promise<boolean> => {
    if (!userId) return false
    const { data, error } = await getSupabaseAdmin()
      .from('lesson_progress').select('concept_id').eq('user_id', userId).eq('concept_id', conceptId).limit(1)
    if (error) throw new Error(`lesson progress: ${error.message}`)
    return (data ?? []).length > 0
  }
  const [course, done] = await Promise.all([getCourse(), one()])
  const topic = course.topics[conceptId]
  if (!topic || !opensPage(topic.status)) return null
  const rich = richFor(conceptId, email)
  return { ...topic, done, rich: rich ? rich.lesson : null, rich_draft: rich ? rich.draft : false }
}

// Marks a topic as done (or not done) for one student. Returns false when the
// concept is not part of the course.
export async function setTopicDone(userId: string, conceptId: string, done: boolean): Promise<boolean> {
  if (!isConceptId(conceptId) || isHeldBack(conceptId)) return false
  const course = await getCourse()
  const topic = course.topics[conceptId]
  if (!topic || !opensPage(topic.status)) return false

  const supabase = getSupabaseAdmin()
  if (done) {
    const { error } = await supabase
      .from('lesson_progress')
      .upsert({ user_id: userId, concept_id: conceptId }, { onConflict: 'user_id,concept_id', ignoreDuplicates: true })
    if (error) throw new Error(`lesson progress: ${error.message}`)
  } else {
    const { error } = await supabase.from('lesson_progress').delete().eq('user_id', userId).eq('concept_id', conceptId)
    if (error) throw new Error(`lesson progress: ${error.message}`)
  }
  return true
}
