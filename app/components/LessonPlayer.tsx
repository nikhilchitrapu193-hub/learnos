'use client'

// app/components/LessonPlayer.tsx  <- NEW
// Plays one interactive lesson (format: lib/rich-lesson.ts). The lesson is a
// guided sequence, not a page to scroll through:
//   picture a scene -> commit to a guess -> see the textbook's words ->
//   uncover the explanation one step at a time (with a "why" behind each) ->
//   change a figure -> uncover worked examples line by line ->
//   answer quick questions that explain every wrong option ->
//   work the textbook's own exercise questions (answer and working stay
//   hidden until asked for) -> read the chapter's remarks and side notes ->
//   meet questions worth asking, and write one of your own.
// Nothing is fetched or generated here; the whole lesson arrives with the page.

import { useEffect, useState } from 'react'
import InteractiveWidget from '@/app/components/InteractiveWidget'
import { exerciseOf, refLabel } from '@/lib/lesson-coverage'
import type { RichChoice, RichLesson, RichPractice, RichTable, RichWorked } from '@/lib/rich-lesson'

const QUESTION_KEY = 'learnos-my-question-'

function ChoiceList(p: {
  name: string
  options: string[]
  answer: number
  picked: number | null
  locked: boolean
  // also mark the right option once the question is closed
  reveal?: boolean
  onPick: (i: number) => void
}) {
  return (
    <div role="group" aria-label={p.name} style={{ display: 'grid', gap: 8, maxWidth: '38em', marginTop: 12 }}>
      {p.options.map((option, i) => {
        const state = p.picked === i ? (i === p.answer ? ' correct' : ' wrong') : p.reveal && i === p.answer ? ' correct' : ''
        return (
          <button
            key={i} type="button" className={'answer-option' + state}
            disabled={p.locked} aria-pressed={p.picked === i} onClick={() => p.onPick(i)}
          >
            {option}
          </button>
        )
      })}
    </div>
  )
}

function CheckQuestion({ check, number }: { check: RichChoice; number: number }) {
  const [picked, setPicked] = useState<number | null>(null)
  const solved = picked === check.answer
  return (
    <div style={{ marginTop: number === 1 ? 0 : 26 }}>
      <p style={{ fontWeight: 600 }}>{`${number}. ${check.q}`}</p>
      <ChoiceList name={`Question ${number}`} options={check.options} answer={check.answer} picked={picked} locked={solved} onPick={setPicked} />
      {picked !== null && (
        <div className={solved ? 'answer' : 'hint'} role="status">
          {check.why[picked]}
          {!solved && ' Try another option.'}
        </div>
      )}
    </div>
  )
}

function DataTable({ table }: { table: RichTable }) {
  const cell = { border: '1px solid var(--border-light)', padding: '6px 12px', textAlign: 'left' as const }
  return (
    <div style={{ overflowX: 'auto', marginTop: 10 }}>
      <table style={{ borderCollapse: 'collapse', fontSize: 15 }}>
        <thead>
          <tr>{table.head.map((h, i) => <th key={i} scope="col" style={{ ...cell, fontWeight: 600 }}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {table.rows.map((row, r) => (
            <tr key={r}>{row.map((c, i) => <td key={i} style={cell}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// A worked example or a proof, uncovered one line at a time.
function Worked({ item, label }: { item: RichWorked; label?: string }) {
  const [lines, setLines] = useState(0)
  const total = item.steps.length
  return (
    <div>
      {label && <p className="today__label" style={{ marginBottom: 6 }}>{label}</p>}
      <p style={{ fontWeight: 600 }}>{item.problem}</p>
      {item.table && <DataTable table={item.table} />}
      {item.steps.slice(0, lines).map((line, i) => (
        <p key={i} style={{ marginTop: 10, paddingLeft: 14, borderLeft: '2px solid var(--border-light)' }}>{line}</p>
      ))}
      {lines < total ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
          <button type="button" className="btn btn--small" onClick={() => setLines(lines + 1)}>
            {lines === 0 ? 'Think how you would start, then show the first line' : `Decide what comes next, then show line ${lines + 1} of ${total}`}
          </button>
          {lines > 0 && (
            <button type="button" className="btn btn--quiet btn--small" onClick={() => setLines(total)}>Show all lines</button>
          )}
        </div>
      ) : (
        <p className="today__label" style={{ marginTop: 14 }}>Cover the lines and try to write the whole solution yourself.</p>
      )}
    </div>
  )
}

// One exercise question (or one part of it). Answer first, working second,
// and neither until the student asks.
function PracticeItem({ item, showNumber }: { item: RichPractice; showNumber: boolean }) {
  const [stage, setStage] = useState(0)
  const number = refLabel(item.ref).split(', ')[1] ?? ''
  return (
    <div style={{ marginTop: showNumber ? 26 : 14 }}>
      {showNumber && <p className="today__label" style={{ marginBottom: 4 }}>{number}</p>}
      {item.stem && <p style={{ marginBottom: 8 }}>{item.stem}</p>}
      <p style={{ fontWeight: 600 }}>{item.part ? `${item.part} ${item.q}` : item.q}</p>
      {item.table && <DataTable table={item.table} />}
      {item.needs && <p className="today__label" style={{ marginTop: 6 }}>{`This question uses ${item.needs} of your textbook. Keep the book open at that figure.`}</p>}
      {stage === 0 && (
        <button type="button" className="btn btn--small" style={{ marginTop: 10 }} onClick={() => setStage(1)}>
          Try it on paper, then show the answer
        </button>
      )}
      {stage >= 1 && <div className="answer" role="status">{item.answer}</div>}
      {stage === 1 && item.steps && (
        <button type="button" className="btn btn--quiet btn--small" style={{ marginTop: 8 }} onClick={() => setStage(2)}>
          Show the working
        </button>
      )}
      {stage === 2 && item.steps && item.steps.map((line, i) => (
        <p key={i} style={{ marginTop: 10, paddingLeft: 14, borderLeft: '2px solid var(--border-light)' }}>{line}</p>
      ))}
    </div>
  )
}

function Practice({ lessonId, items }: { lessonId: string; items: RichPractice[] }) {
  const exercises: string[] = []
  for (const p of items) { const e = exerciseOf(p.ref); if (!exercises.includes(e)) exercises.push(e) }
  return (
    <>
      {exercises.map(exercise => {
        const mine = items.filter(p => exerciseOf(p.ref) === exercise)
        const questions = new Set(mine.map(p => p.ref)).size
        return (
          <details key={lessonId + exercise} style={{ marginTop: 14, border: '1px solid var(--border-light)', borderRadius: 10, padding: '12px 16px' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 600 }}>
              {`Exercise ${exercise}: ${questions} ${questions === 1 ? 'question' : 'questions'} for this topic`}
            </summary>
            {mine.map((p, i) => (
              <PracticeItem key={lessonId + p.ref + (p.part ?? '')} item={p} showNumber={i === 0 || mine[i - 1].ref !== p.ref} />
            ))}
          </details>
        )
      })}
    </>
  )
}

export default function LessonPlayer({ lesson }: { lesson: RichLesson }) {
  const [guess, setGuess] = useState<number | null>(null)
  const [skipped, setSkipped] = useState(false)
  const [shown, setShown] = useState(1)
  const [whys, setWhys] = useState<number[]>([])
  const [thoughts, setThoughts] = useState<number[]>([])
  const [mine, setMine] = useState('')

  // a new lesson starts from the top
  useEffect(() => {
    setGuess(null); setSkipped(false); setShown(1); setWhys([]); setThoughts([])
    try { setMine(window.localStorage.getItem(QUESTION_KEY + lesson.concept_id) ?? '') } catch { setMine('') }
  }, [lesson.concept_id])

  function saveMine(value: string) {
    setMine(value)
    try { window.localStorage.setItem(QUESTION_KEY + lesson.concept_id, value) } catch { /* kept for this visit only */ }
  }

  const started = guess !== null || skipped
  const toggle = (list: number[], i: number) => (list.includes(i) ? list.filter(x => x !== i) : [...list, i])
  const steps = lesson.explain
  const more = lesson.more_examples ?? []
  const practice = lesson.practice ?? []
  const notes = lesson.notes ?? []
  const workedLabel = (w: RichWorked) => w.title ?? (w.ref ? `${refLabel(w.ref)} of your textbook` : undefined)

  return (
    <>
      <section className="lesson-block">
        <h2>Picture this</h2>
        <p style={{ fontSize: 18 }}>{lesson.imagine}</p>
      </section>

      <section className="lesson-block">
        <h2>Your guess first</h2>
        <p>{lesson.predict.q}</p>
        <ChoiceList
          name="Your guess" options={lesson.predict.options} answer={lesson.predict.answer}
          picked={guess} locked={started} reveal={started} onPick={setGuess}
        />
        {!started && (
          <button type="button" className="btn btn--quiet btn--small" style={{ marginTop: 12 }} onClick={() => setSkipped(true)}>
            I am not sure. Show me.
          </button>
        )}
        {started && (
          <div className="answer" role="status">
            {guess !== null && <strong>{guess === lesson.predict.answer ? 'Good guess. ' : 'Not quite, and that is useful. '}</strong>}
            {lesson.predict.reveal}
          </div>
        )}
      </section>

      {started && (
        <>
          <section className="lesson-block">
            <h2>In your textbook</h2>
            <blockquote className="ncert-quote">{lesson.source.span}</blockquote>
            <div className="ncert-source">{lesson.source.where}</div>
          </section>

          <section className="lesson-block">
            <h2>Step by step</h2>
            {steps.slice(0, shown).map((step, i) => (
              <div key={i} style={{ display: 'flex', gap: 14, marginTop: i === 0 ? 0 : 18 }}>
                <span aria-hidden="true" style={{ flexShrink: 0, width: 28, height: 28, borderRadius: '50%', border: '1px solid var(--border-light)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)' }}>
                  {i + 1}
                </span>
                <div style={{ minWidth: 0 }}>
                  <p>{step.say}</p>
                  {step.why && (
                    <button type="button" className="btn btn--quiet btn--small" style={{ marginTop: 8 }} aria-expanded={whys.includes(i)} onClick={() => setWhys(toggle(whys, i))}>
                      {whys.includes(i) ? 'Hide the reason' : 'Why?'}
                    </button>
                  )}
                  {step.why && whys.includes(i) && <div className="hint">{step.why}</div>}
                </div>
              </div>
            ))}
            {shown < steps.length ? (
              <button type="button" className="btn btn--primary btn--small" style={{ marginTop: 18 }} onClick={() => setShown(shown + 1)}>
                {`Next step (${shown} of ${steps.length} shown)`}
              </button>
            ) : (
              <p className="today__label" style={{ marginTop: 16 }}>That is the whole argument. Read it once more from step 1 and ask yourself where it could have gone wrong.</p>
            )}
          </section>

          {lesson.figure && (
            <section className="lesson-block">
              <h2>Try it</h2>
              <div className="widget-panel graph-paper">
                {lesson.figure.task && <p className="widget-task">{lesson.figure.task}</p>}
                <InteractiveWidget spec={lesson.figure} />
              </div>
            </section>
          )}

          <section className="lesson-block">
            <h2>Worked example</h2>
            <Worked key={lesson.concept_id + '-main'} item={lesson.example} label={workedLabel(lesson.example)} />
          </section>

          {more.length > 0 && (
            <section className="lesson-block">
              <h2>More worked examples and proofs</h2>
              <p className="today__label">{`${more.length} more from your textbook. Each one opens a line at a time.`}</p>
              {more.map((w, i) => (
                <div key={lesson.concept_id + '-more-' + i} style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--border-light)' }}>
                  <Worked item={w} label={workedLabel(w)} />
                </div>
              ))}
            </section>
          )}

          <section className="lesson-block">
            <h2>Check yourself</h2>
            {lesson.checks.map((check, i) => <CheckQuestion key={lesson.concept_id + '-' + i} check={check} number={i + 1} />)}
          </section>

          <section className="lesson-block">
            <h2>A common mistake</h2>
            <p>{lesson.mistake}</p>
          </section>

          {practice.length > 0 && (
            <section className="lesson-block">
              <h2>Exercises from your textbook</h2>
              <p className="today__label">Every exercise question that belongs to this topic. Solve each one on paper before you open its answer.</p>
              <Practice lessonId={lesson.concept_id} items={practice} />
            </section>
          )}

          {notes.length > 0 && (
            <section className="lesson-block">
              <h2>Also in your textbook</h2>
              {notes.map((note, i) => (
                <div key={i} style={{ marginTop: i === 0 ? 0 : 18 }}>
                  <p style={{ fontWeight: 600 }}>{note.title}</p>
                  <p style={{ marginTop: 4 }}>{note.text}</p>
                </div>
              ))}
            </section>
          )}

          <section className="lesson-block">
            <h2>Questions worth asking</h2>
            {lesson.what_if.map((item, i) => (
              <div key={i} style={{ marginTop: i === 0 ? 0 : 18 }}>
                <p style={{ fontWeight: 600 }}>{item.q}</p>
                <button type="button" className="btn btn--quiet btn--small" style={{ marginTop: 8 }} aria-expanded={thoughts.includes(i)} onClick={() => setThoughts(toggle(thoughts, i))}>
                  {thoughts.includes(i) ? 'Hide' : 'Think about it first, then see one way to answer'}
                </button>
                {thoughts.includes(i) && <div className="hint">{item.think}</div>}
              </div>
            ))}
            <div style={{ marginTop: 26, maxWidth: '38em' }}>
              <label htmlFor="my-question" style={{ display: 'block', fontWeight: 600, fontSize: 17, marginBottom: 8 }}>
                Now ask your own
              </label>
              <p className="today__label" style={{ marginBottom: 8, fontSize: 15 }}>{lesson.your_question}</p>
              <textarea
                id="my-question" rows={3} value={mine} onChange={e => saveMine(e.target.value)}
                placeholder="What if ...   Why does ...   Is it always true that ..."
                style={{ width: '100%' }}
              />
              <p className="today__label" style={{ marginTop: 6 }}>Saved on this device only. Take it to your teacher or a friend.</p>
            </div>
          </section>
        </>
      )}
    </>
  )
}
