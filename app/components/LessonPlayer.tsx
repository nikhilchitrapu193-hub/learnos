'use client'

// app/components/LessonPlayer.tsx  <- REPLACE
// Plays one interactive lesson (format: lib/rich-lesson.ts). The lesson is a
// guided sequence in three parts, not a page to scroll through:
//   1 Learn     picture a scene -> commit to a guess -> recall what it builds
//               on -> the textbook's words -> the explanation one step at a
//               time (with a "why" behind each) -> a figure to work with ->
//               a worked example line by line -> quick questions that explain
//               every wrong option -> the common mistake
//   2 Practise  the textbook's other worked examples and its exercise
//               questions. Where an answer can be checked, the student types
//               it and gets a reply that fits the mistake, with hints on
//               request (lib/answer-check.ts). For a proof the page checks the
//               key step. Every problem can show where it is used in the
//               world, a question that goes one step further, and the lesson
//               it connects to.
//   3 Beyond    uses in the world, where the idea leads, the chapter's remarks
//               and side notes, open questions, and the student's own question
// What a lesson adds beyond the textbook carries a dashed edge (.beyond-note).
// Nothing is fetched or generated here; the whole lesson arrives with the page.

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import InteractiveWidget from '@/app/components/InteractiveWidget'
import { checkChoice, checkNumbers, checkPrimes, type AnswerCheck, type CheckResult } from '@/lib/answer-check'
import { exerciseOf, lessonContents, refLabel } from '@/lib/lesson-coverage'
import type { InteractiveSpec } from '@/lib/interactive-spec'
import type { RichChoice, RichLesson, RichLink, RichPractice, RichTable, RichThink, RichUse, RichWorked } from '@/lib/rich-lesson'

const QUESTION_KEY = 'learnos-my-question-'
const lineStyle = { marginTop: 10, paddingLeft: 14, borderLeft: '2px solid var(--border-light)' }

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

function CheckQuestion({ check, number, openAll }: { check: RichChoice; number: number; openAll: boolean }) {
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
      {openAll && check.options.map((option, i) => (
        <div key={i} className={i === check.answer ? 'answer' : 'hint'}>
          <strong>{option}: </strong>{check.why[i]}
        </div>
      ))}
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

// A laboratory inside an item or card: the task line and the live figure.
function Lab({ figure }: { figure: InteractiveSpec }) {
  return (
    <div className="widget-panel graph-paper" style={{ marginTop: 14 }}>
      {figure.task && <p className="widget-task">{figure.task}</p>}
      <InteractiveWidget spec={figure} />
    </div>
  )
}

// Where a problem is used outside the classroom. Not from the textbook, and
// marked so. A reviewer also sees what the statement rests on.
function UseBlock({ use, review }: { use: RichUse; review: boolean }) {
  return (
    <div className="beyond-note">
      <span className="beyond-note__label">{`Where this is used (${use.field}): `}</span>{use.text}
      {review && (
        <span className="beyond-note__basis">
          {use.basis ? `Basis, shown to the reviewer only: ${use.basis}` : 'Shown to the reviewer only: a made-up setting, no fact is claimed.'}
        </span>
      )}
    </div>
  )
}

// After a problem is done: a question that goes one step further, and the
// lesson the problem connects to.
function AfterBlock({ think, link, openAll }: { think?: RichThink; link?: RichLink; openAll: boolean }) {
  const [open, setOpen] = useState(false)
  const shown = openAll || open
  if (!think && !link) return null
  return (
    <div className="beyond-note" style={{ marginTop: 16 }}>
      {think && (
        <>
          <p><span className="beyond-note__label">Think further: </span>{think.q}</p>
          <button type="button" className="btn btn--quiet btn--small" style={{ marginTop: 8 }} aria-expanded={shown} onClick={() => setOpen(!open)}>
            {shown ? 'Hide the thought' : 'I have thought about it. Show one answer'}
          </button>
          {shown && <div className="hint">{think.a}</div>}
        </>
      )}
      {link && (
        <p style={{ marginTop: think ? 12 : 0 }}>
          <span className="beyond-note__label">{link.to === 'earlier' ? 'Connects back: ' : 'Connects ahead: '}</span>{link.text}
          {link.concept_id && <>{' '}<Link href={`/learn/${link.concept_id}`}>Open that lesson</Link></>}
        </p>
      )}
    </div>
  )
}

// For the reviewer: exactly what a typed answer is compared with, and every
// reply the page can give.
function CheckReview({ check }: { check: AnswerCheck }) {
  return (
    <div className="beyond-note">
      <span className="beyond-note__label">What the page checks (shown to the reviewer only): </span>
      {check.kind === 'primes' && `any way of writing ${check.n} as a product of primes, in any order.`}
      {check.kind === 'numbers' && `${check.fields.map(f => `${f.label} = ${f.value}`).join('; ')}.`}
      {check.kind === 'choice' && `the option "${check.options[check.answer]}".`}
      {check.kind === 'numbers' && (check.traps ?? []).map((t, i) => (
        <span key={i} className="beyond-note__basis">{`If ${check.fields[t.field].label} is ${t.value}, the reply is: ${t.say}`}</span>
      ))}
      {check.kind === 'choice' && check.options.map((option, i) => (
        <span key={i} className="beyond-note__basis">{`${option}: ${check.why?.[i] ?? (i === check.answer ? 'Right.' : 'Not this one.')}`}</span>
      ))}
    </div>
  )
}

// A worked example or a proof, uncovered one line at a time.
function Worked({ item, label, openAll, review }: { item: RichWorked; label?: string; openAll: boolean; review: boolean }) {
  const [opened, setLines] = useState(0)
  const total = item.steps.length
  const lines = openAll ? total : opened
  return (
    <div>
      {label && <p className="today__label" style={{ marginBottom: 6 }}>{label}</p>}
      <p style={{ fontWeight: 600 }}>{item.problem}</p>
      {item.table && <DataTable table={item.table} />}
      {item.use && <UseBlock use={item.use} review={review} />}
      {item.steps.slice(0, lines).map((line, i) => <p key={i} style={lineStyle}>{line}</p>)}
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
        <>
          <p className="today__label" style={{ marginTop: 14 }}>Cover the lines and try to write the whole solution yourself.</p>
          <AfterBlock think={item.think} link={item.link} openAll={openAll} />
        </>
      )}
    </div>
  )
}

// One exercise question (or one part of it). Where the lesson says what to
// compare with, the student types the answer and the page checks it. Hints
// come one at a time, on request. The answer and the working are never forced
// on the student and never withheld.
function PracticeItem({ item, showNumber, openAll, review }: { item: RichPractice; showNumber: boolean; openAll: boolean; review: boolean }) {
  const [reached, setStage] = useState(0)
  const [typed, setTyped] = useState<string[]>([])
  const [picked, setPicked] = useState<number | null>(null)
  const [result, setResult] = useState<CheckResult | null>(null)
  const [tries, setTries] = useState(0)
  const [hintsOpen, setHintsOpen] = useState(0)
  const check = item.check
  const hints = item.hints ?? []
  const solved = result !== null && result.ok
  // 0 = working on it, 1 = the answer is on the page, 2 = the working too
  const stage = openAll ? 2 : solved ? Math.max(reached, 1) : reached
  const answered = stage >= 1
  const hintsShown = openAll ? hints.length : hintsOpen
  const number = refLabel(item.ref).split(', ')[1] ?? ''
  const key = `${item.ref}${item.part ?? ''}`

  const setBox = (i: number, value: string) => {
    const next = [...typed]
    next[i] = value
    setTyped(next)
    if (result && !result.ok) setResult(null)
  }
  const submit = () => {
    if (!check || check.kind === 'choice' || answered) return
    const reply = check.kind === 'primes' ? checkPrimes(check.n, typed[0] ?? '') : checkNumbers(check.fields, typed, check.traps)
    setResult(reply)
    // an empty box or unreadable text is not an attempt
    if (!reply.unread) setTries(tries + 1)
  }
  const pick = (i: number) => {
    if (!check || check.kind !== 'choice' || answered) return
    setPicked(i)
    setResult(checkChoice(check, i))
    setTries(tries + 1)
  }
  const showAnswer = () => {
    setStage(1)
    if (result && !result.ok) setResult(null)
  }
  const onEnter = (e: { key: string }) => { if (e.key === 'Enter') submit() }

  return (
    <div data-practice={key} style={{ marginTop: showNumber ? 26 : 18 }}>
      {showNumber && <p className="today__label" style={{ marginBottom: 4 }}>{number}</p>}
      {item.stem && <p style={{ marginBottom: 8 }}>{item.stem}</p>}
      <p style={{ fontWeight: 600 }}>{item.part ? `${item.part} ${item.q}` : item.q}</p>
      {item.table && <DataTable table={item.table} />}
      {item.needs && <p className="today__label" style={{ marginTop: 6 }}>{`This question uses ${item.needs} of your textbook. Keep the book open at that figure.`}</p>}
      {item.use && <UseBlock use={item.use} review={review} />}
      {item.figure && <Lab figure={item.figure} />}

      {check && check.ask && <p style={{ marginTop: 12 }}>{check.ask}</p>}
      {check && check.kind === 'primes' && !answered && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginTop: 12 }}>
          <label htmlFor={`answer-${key}`} className="today__label">Your answer</label>
          <input
            id={`answer-${key}`} type="text" autoComplete="off" placeholder="for example 2 x 3 x 5" style={{ width: 240 }}
            value={typed[0] ?? ''} onChange={e => setBox(0, e.target.value)} onKeyDown={onEnter}
          />
        </div>
      )}
      {check && check.kind === 'numbers' && !answered && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 18px', alignItems: 'center', marginTop: 12 }}>
          {check.fields.map((f, i) => (
            <label key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span className="today__label">{f.label}</span>
              <input
                type="text" inputMode="decimal" autoComplete="off" style={{ width: 150 }}
                value={typed[i] ?? ''} onChange={e => setBox(i, e.target.value)} onKeyDown={onEnter}
              />
            </label>
          ))}
        </div>
      )}
      {check && check.kind === 'choice' && (
        <ChoiceList name={`Answer to ${number}${item.part ? ' ' + item.part : ''}`} options={check.options} answer={check.answer} picked={picked} locked={answered} reveal={answered} onPick={pick} />
      )}

      {result && <div className={result.ok ? 'answer' : 'hint'} role="status">{result.say}</div>}
      {hints.slice(0, hintsShown).map((hint, i) => (
        <div key={i} className="hint">{`Hint ${i + 1} of ${hints.length}: ${hint}`}</div>
      ))}

      {stage === 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {check && check.kind !== 'choice' && <button type="button" className="btn btn--primary btn--small" onClick={submit}>Check my answer</button>}
          {hintsShown < hints.length && (
            <button type="button" className="btn btn--small" onClick={() => setHintsOpen(hintsOpen + 1)}>
              {hintsShown === 0 ? 'Give me a hint' : 'Another hint'}
            </button>
          )}
          <button type="button" className={check ? 'btn btn--quiet btn--small' : 'btn btn--small'} onClick={showAnswer}>
            {check ? 'Show the answer' : 'Try it on paper, then show the answer'}
          </button>
        </div>
      )}
      {answered && <div className="answer">{item.answer}</div>}
      {answered && solved && (
        <p className="today__label" style={{ marginTop: 6 }}>{tries <= 1 ? 'Right at the first attempt.' : `Right at attempt ${tries}.`}</p>
      )}
      {stage === 1 && item.steps && (
        <button type="button" className="btn btn--quiet btn--small" style={{ marginTop: 8 }} onClick={() => setStage(2)}>
          {check && check.ask ? 'Write it out on paper, then show the working' : 'Show the working'}
        </button>
      )}
      {stage === 2 && item.steps && item.steps.map((line, i) => <p key={i} style={lineStyle}>{line}</p>)}
      {answered && <AfterBlock think={item.think} link={item.link} openAll={openAll} />}
      {openAll && review && check && <CheckReview check={check} />}
    </div>
  )
}

function Practice({ lessonId, items, openAll, review }: { lessonId: string; items: RichPractice[]; openAll: boolean; review: boolean }) {
  const exercises: string[] = []
  for (const p of items) { const e = exerciseOf(p.ref); if (!exercises.includes(e)) exercises.push(e) }
  return (
    <>
      {exercises.map(exercise => {
        const mine = items.filter(p => exerciseOf(p.ref) === exercise)
        const questions = new Set(mine.map(p => p.ref)).size
        return (
          <details key={lessonId + exercise} open={openAll || exercises.length === 1 ? true : undefined} style={{ marginTop: 14, border: '1px solid var(--border-light)', borderRadius: 10, padding: '12px 16px' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 600 }}>
              {`Exercise ${exercise}: ${questions} ${questions === 1 ? 'question' : 'questions'} for this topic`}
            </summary>
            {mine.map((p, i) => (
              <PracticeItem key={lessonId + p.ref + (p.part ?? '')} item={p} showNumber={i === 0 || mine[i - 1].ref !== p.ref} openAll={openAll} review={review} />
            ))}
          </details>
        )
      })}
    </>
  )
}

// review: true for a draft shown to a reviewer. It adds one box at the top that
// says what the lesson holds and can open every hidden part at once. Students
// never get it: they open the lesson a step at a time.
export default function LessonPlayer({ lesson, review = false }: { lesson: RichLesson; review?: boolean }) {
  const [guess, setGuess] = useState<number | null>(null)
  const [skipped, setSkipped] = useState(false)
  const [openAll, setOpenAll] = useState(false)
  const [part, setPart] = useState(0)
  const [shown, setShown] = useState(1)
  const [whys, setWhys] = useState<number[]>([])
  const [thoughts, setThoughts] = useState<number[]>([])
  const [mine, setMine] = useState('')
  const top = useRef<HTMLElement>(null)

  // a new lesson starts from the top
  useEffect(() => {
    setGuess(null); setSkipped(false); setOpenAll(false); setPart(0); setShown(1); setWhys([]); setThoughts([])
    try { setMine(window.localStorage.getItem(QUESTION_KEY + lesson.concept_id) ?? '') } catch { setMine('') }
  }, [lesson.concept_id])

  function saveMine(value: string) {
    setMine(value)
    try { window.localStorage.setItem(QUESTION_KEY + lesson.concept_id, value) } catch { /* kept for this visit only */ }
  }

  const started = guess !== null || skipped || openAll
  const toggle = (list: number[], i: number) => (list.includes(i) ? list.filter(x => x !== i) : [...list, i])
  const whyOpen = (i: number) => openAll || whys.includes(i)
  const thoughtOpen = (i: number) => openAll || thoughts.includes(i)
  const steps = lesson.explain
  const visible = openAll ? steps.length : shown
  const holds = review ? lessonContents(lesson) : null
  const more = lesson.more_examples ?? []
  const practice = lesson.practice ?? []
  const notes = lesson.notes ?? []
  const before = lesson.connect?.before ?? []
  const after = lesson.connect?.after ?? []
  const world = lesson.in_the_world ?? []
  const workedLabel = (w: RichWorked) => w.title ?? (w.ref ? `${refLabel(w.ref)} of your textbook` : undefined)

  const hasPractise = more.length + practice.length > 0
  const parts = [
    { key: 'learn', label: 'Learn' },
    ...(hasPractise ? [{ key: 'practise', label: `Practise (${more.length + practice.length})` }] : []),
    { key: 'beyond', label: 'Beyond the textbook' },
  ]
  const current = parts[Math.min(part, parts.length - 1)].key
  const showing = (key: string) => openAll || current === key
  const goTo = (key: string) => {
    setPart(Math.max(0, parts.findIndex(p => p.key === key)))
    top.current?.scrollIntoView({ block: 'start' })
  }
  const checked = practice.filter(p => p.check).length
  const problems = [lesson.example, ...more, ...practice]

  return (
    <>
      {holds && (
        <section className="lesson-block">
          <h2>For you, the reviewer</h2>
          <p className="today__label">Students do not see this box. This lesson holds:</p>
          <p style={{ marginTop: 8 }}>{`${holds.steps} explanation steps, ${holds.checks} check questions and ${holds.open_questions} open questions.`}</p>
          <p style={{ marginTop: 4 }}>{`${holds.worked.length} worked examples and proofs: ${holds.worked.join('; ')}.`}</p>
          {holds.exercises.map(e => (
            <p key={e.exercise} style={{ marginTop: 4 }}>{`Exercise ${e.exercise}: ${e.questions} ${e.questions === 1 ? 'question' : 'questions'}, ${e.answers} ${e.answers === 1 ? 'answer' : 'answers'} with working.`}</p>
          ))}
          {holds.exercises.length === 0 && <p style={{ marginTop: 4 }}>No exercise question of the textbook belongs to this topic.</p>}
          <p style={{ marginTop: 4 }}>{`${holds.notes} notes from the textbook (introductions, remarks, activities, summaries).`}</p>
          {holds.covers.length > 0 && <p style={{ marginTop: 4 }}>{`From the chapter: ${holds.covers.join(', ')}.`}</p>}
          <p style={{ marginTop: 4 }}>
            {lesson.connect
              ? `Added beyond the textbook: ${problems.filter(p => p.use).length} of ${problems.length} problems with a real-world use, ${problems.filter(p => p.think).length} with a question to think about and ${problems.filter(p => p.link).length} linked to another lesson; ${world.length} uses in the world; ${before.length + after.length} connections to earlier and later lessons. The page checks ${checked} of the ${practice.length} exercise answers itself.`
              : 'Added beyond the textbook: nothing yet for this lesson (no thinking questions, links to other lessons or real-world uses, and no answer that the page checks itself).'}
          </p>
          <button type="button" className="btn btn--small" style={{ marginTop: 12 }} aria-pressed={openAll} onClick={() => setOpenAll(!openAll)}>
            {openAll ? 'Close it again, as a student starts' : 'Open everything on this page'}
          </button>
        </section>
      )}

      <nav ref={top} aria-label="Parts of this lesson" className="lesson-parts">
        {parts.map((p, i) => (
          <button
            key={p.key} type="button" aria-current={!openAll && current === p.key ? 'step' : undefined}
            className={!openAll && current === p.key ? 'btn btn--primary btn--small' : 'btn btn--small'}
            onClick={() => { setOpenAll(false); goTo(p.key) }}
          >
            {`${i + 1}. ${p.label}`}
          </button>
        ))}
      </nav>
      {lesson.connect && (
        <p className="today__label" style={{ margin: '-8px 0 20px', maxWidth: '44em' }}>
          The problems and their answers follow your NCERT chapter. Lines with a dashed edge (Where this is used, Think further, Connects) and the small laboratories are additions and are not needed for the examination.
        </p>
      )}

      {showing('learn') && (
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
        </>
      )}

      {showing('learn') && started && (
        <>
          {before.length > 0 && (
            <section className="lesson-block">
              <h2>What you already know</h2>
              <p className="today__label">This lesson stands on these. If one feels shaky, go back to it first.</p>
              {before.map((c, i) => (
                <p key={i} style={{ marginTop: 10 }}>
                  <strong>{c.concept_id ? <Link href={`/learn/${c.concept_id}`}>{c.title}</Link> : c.title}{': '}</strong>{c.text}
                </p>
              ))}
            </section>
          )}

          <section className="lesson-block">
            <h2>In your textbook</h2>
            <blockquote className="ncert-quote">{lesson.source.span}</blockquote>
            <div className="ncert-source">{lesson.source.where}</div>
          </section>

          <section className="lesson-block">
            <h2>Step by step</h2>
            {steps.slice(0, visible).map((step, i) => (
              <div key={i} style={{ display: 'flex', gap: 14, marginTop: i === 0 ? 0 : 18 }}>
                <span aria-hidden="true" style={{ flexShrink: 0, width: 28, height: 28, borderRadius: '50%', border: '1px solid var(--border-light)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)' }}>
                  {i + 1}
                </span>
                <div style={{ minWidth: 0 }}>
                  <p>{step.say}</p>
                  {step.why && (
                    <button type="button" className="btn btn--quiet btn--small" style={{ marginTop: 8 }} aria-expanded={whyOpen(i)} onClick={() => setWhys(toggle(whys, i))}>
                      {whyOpen(i) ? 'Hide the reason' : 'Why?'}
                    </button>
                  )}
                  {step.why && whyOpen(i) && <div className="hint">{step.why}</div>}
                </div>
              </div>
            ))}
            {visible < steps.length ? (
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
            <Worked key={lesson.concept_id + '-main'} item={lesson.example} label={workedLabel(lesson.example)} openAll={openAll} review={review} />
          </section>

          <section className="lesson-block">
            <h2>Check yourself</h2>
            {lesson.checks.map((check, i) => <CheckQuestion key={lesson.concept_id + '-' + i} check={check} number={i + 1} openAll={openAll} />)}
          </section>

          <section className="lesson-block">
            <h2>A common mistake</h2>
            <p>{lesson.mistake}</p>
            {!openAll && (
              <button type="button" className="btn btn--primary btn--small" style={{ marginTop: 16 }} onClick={() => goTo(hasPractise ? 'practise' : 'beyond')}>
                {hasPractise ? 'Go on to part 2: practise' : 'Go on to part 2: beyond the textbook'}
              </button>
            )}
          </section>
        </>
      )}

      {showing('practise') && hasPractise && (
        <>
          {more.length > 0 && (
            <section className="lesson-block">
              <h2>More worked examples and proofs</h2>
              <p className="today__label">{`${more.length} more from your textbook. Each one opens a line at a time.`}</p>
              {more.map((w, i) => (
                <div key={lesson.concept_id + '-more-' + i} style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--border-light)' }}>
                  <Worked item={w} label={workedLabel(w)} openAll={openAll} review={review} />
                </div>
              ))}
            </section>
          )}

          {practice.length > 0 && (
            <section className="lesson-block">
              <h2>Exercises from your textbook</h2>
              <p className="today__label">
                {checked > 0
                  ? `Every exercise question that belongs to this topic. For ${checked} of them the page checks what you enter and tells you what went wrong; hints are there when you want one.`
                  : 'Every exercise question that belongs to this topic. Solve each one on paper before you open its answer.'}
              </p>
              <Practice lessonId={lesson.concept_id} items={practice} openAll={openAll} review={review} />
            </section>
          )}

          {!openAll && (
            <section className="lesson-block">
              <button type="button" className="btn btn--primary btn--small" onClick={() => goTo('beyond')}>Go on to part 3: beyond the textbook</button>
            </section>
          )}
        </>
      )}

      {showing('beyond') && (
        <>
          {world.length > 0 && (
            <section className="lesson-block">
              <h2>In the real world</h2>
              <p className="today__label">Beyond your textbook: these are not from NCERT and are not needed for the examination. They show why the idea matters.</p>
              {world.map((w, i) => (
                <div key={i} className="beyond-note" style={{ marginTop: 18 }}>
                  <p style={{ fontWeight: 600 }}>{`${w.field}: ${w.title}`}</p>
                  <p style={{ marginTop: 4 }}>{w.text}</p>
                  {w.figure && <Lab figure={w.figure} />}
                  {review && w.basis && <span className="beyond-note__basis">{`Basis, shown to the reviewer only: ${w.basis}`}</span>}
                </div>
              ))}
            </section>
          )}

          {after.length > 0 && (
            <section className="lesson-block">
              <h2>Where this leads</h2>
              {after.map((c, i) => (
                <p key={i} style={{ marginTop: i === 0 ? 0 : 10 }}>
                  <strong>{c.concept_id ? <Link href={`/learn/${c.concept_id}`}>{c.title}</Link> : c.title}{': '}</strong>{c.text}
                </p>
              ))}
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
                <button type="button" className="btn btn--quiet btn--small" style={{ marginTop: 8 }} aria-expanded={thoughtOpen(i)} onClick={() => setThoughts(toggle(thoughts, i))}>
                  {thoughtOpen(i) ? 'Hide' : 'Think about it first, then see one way to answer'}
                </button>
                {thoughtOpen(i) && <div className="hint">{item.think}</div>}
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
