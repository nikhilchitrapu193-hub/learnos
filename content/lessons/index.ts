// content/lessons/index.ts  <- NEW
// Every interactive lesson that ships inside the app. One JSON file per
// chapter; each file is a list of lessons in the format of lib/rich-lesson.ts.
// The lessons are part of the build: reading one needs no database.
//
// To add a chapter: write content/lessons/class-N/<chapter ref>.json, import it
// here and add it to FILES. tests/unit/rich-lessons.test.ts then checks every
// lesson in it, including that its textbook line is really in the source
// markdown; tests/unit/lesson-coverage.test.ts checks that the lessons of a
// chapter leave nothing of the chapter out (class-N/inventory.json).
import { validateRichLesson, type RichLesson } from '../../lib/rich-lesson'
import c10ch01 from './class-10/MATH-C10CH01.json'
import c10ch02 from './class-10/MATH-C10CH02.json'
import c10ch03 from './class-10/MATH-C10CH03.json'
import c10ch04 from './class-10/MATH-C10CH04.json'
import c10ch05 from './class-10/MATH-C10CH05.json'
import c10ch06 from './class-10/MATH-C10CH06.json'
import c10ch07 from './class-10/MATH-C10CH07.json'
import c10ch08 from './class-10/MATH-C10CH08.json'
import c10ch09 from './class-10/MATH-C10CH09.json'
import c10ch10 from './class-10/MATH-C10CH10.json'
import c10ch11 from './class-10/MATH-C10CH11.json'
import c10ch12 from './class-10/MATH-C10CH12.json'
import c10ch13 from './class-10/MATH-C10CH13.json'
import c10ch14 from './class-10/MATH-C10CH14.json'

const FILES: unknown[] = [c10ch01, c10ch02, c10ch03, c10ch04, c10ch05, c10ch06, c10ch07, c10ch08, c10ch09, c10ch10, c10ch11, c10ch12, c10ch13, c10ch14]

export const RICH_LESSONS: Record<string, RichLesson> = {}
export const RICH_LESSON_ERRORS: string[] = []

for (const file of FILES) {
  if (!Array.isArray(file)) { RICH_LESSON_ERRORS.push('a lesson file is not a list'); continue }
  for (const raw of file) {
    const check = validateRichLesson(raw)
    if (!check.ok) { RICH_LESSON_ERRORS.push(check.error); continue }
    if (RICH_LESSONS[check.lesson.concept_id]) { RICH_LESSON_ERRORS.push(`${check.lesson.concept_id}: listed twice`); continue }
    RICH_LESSONS[check.lesson.concept_id] = check.lesson
  }
}
