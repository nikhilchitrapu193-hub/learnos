# LearnOS - Project State (living document)

> **Update this file at the end of every working session.** It is the single source of
> continuity across chats, models, and tools. Last verified against the LIVE database
> via Supabase MCP and against GitHub `main` @ `326da7b` plus the lesson-section build on **2026-12-14**.
> Lesson format 3 (Class 10, Chapter 1) was added on **2026-12-15**: files only, no database change.
> Session history and chat-by-chat timeline: Claude project doc `SESSION_MAP.md`.

## Build health (verified 2026-12-14, real runs on a clean clone of main)

| Check | Result |
|---|---|
| `npm ci` | OK |
| `npx tsc --noEmit` | 0 errors |
| `npm test` (vitest) | **297/297 passing**, 19 test files (verified 2026-12-15, laboratories) |
| `next build` | compiles (placeholder keys); all 4 `/api/learn*` routes and both `/learn` pages build (re-run 2026-12-14 with all 43 Class 10 lessons) |
| Class 10 lessons in a browser | All 43 lessons opened from a production build and clicked through by a script at 1280 px (Board) and 390 px (Notebook): every step, reason, example line, answer, working line, note and table in the lesson files was found on the page; no console errors, no sideways scrolling. The page data was mocked with the lesson files; sign-in and the database were not part of this check. |
| Printing a lesson (2026-12-15) | Reviewers print to PDF, and the first independent review was done from such a print, which exposed two defects the screen tests missed: the bit-grid laboratory at its starting width scaled itself into a tower thousands of pixels tall (a scroll on screen, four smeared pages in print, squares painted over the text that follows), and figures could be torn across pages. Fixed: the bit grid renders at its natural size and never scales up, and `@media print` rules keep each laboratory, answer and quotation on one page. All three Chapter 1 lessons now print clean (19, 20 and 23 pages, checked page by page by script using the browser's own PDF engine). Lesson: screen tests check sideways overflow only; every future chapter is also printed and checked. |
| Lesson format 3 in a browser (2026-12-15) | From a production build, by script, at 1280 px and 390 px in both themes. Chapter 1 used as a student would: wrong answers get the reply written for that mistake, hints come one at a time, "Show the answer" always works, the factor tree reaches its goal only after two different routes, the three parts switch, links between lessons open, and every laboratory was worked (chairs rearranged, the 36-minute meeting stepped out and the guess checked, gears run to the hunting-tooth ending and to the worn-teeth ending, the bit grid read at 23, 24 and 73 columns, a code cracked with the right primes after a wrong try, cycles compared, paper cut, pi truncated, the float error produced): 404 checks, 0 failures. All 43 lessons clicked through in the three-part page (20 answers entered and accepted, 457 opened the paper way) and opened by a reviewer with one click: everything in the lesson files was on the page, no console errors, no sideways scrolling. The page data was mocked with the lesson files; sign-in and the database were not part of this check. |
| Class 10 lesson content checks | Run by scripts outside `npm test`: every number printed in the 265 exercise questions and 117 worked examples of the textbook text is present in the lesson's copy; lesson answers agree with the textbook's answer key wherever the key prints a number; answers recomputed by program for chapters 1-5, 7-9 and 11-14 (6 and 10 are proofs). |
| Screens | Dashboard, `/learn`, lesson page, topic page, landing, login, settings, goal pages checked in a browser in the Board and Notebook themes at 1280 px and 390 px, with mocked API data |
| `/learn` data layer | The first version ran correctly on Rapa's machine against the live database (2026-12-14 18:32, every `/api/learn*` call 200). The snapshot version (`lib/course-snapshot.ts`, speed update) is covered by tests on a fake database and reads only plain columns, but has **not** yet been run against the live database. |
| Dev log warning | FIXED 2026-12-14: the "Module not found: Can't resolve '@sentry/nextjs'" warning that was printed for every page and API route is gone (`lib/observability.ts` now marks the two optional `require()` calls with `turbopackIgnore`). The packages are still not installed; tracking stays dormant until keyed. |
| Dev cache | `experimental.turbopackFileSystemCacheForDev` is **false** in `next.config.ts` (see D20). The first page after `npm run dev` compiles from scratch; a restart always gives a correct build. |
| Git | `main` @ `9a45493` (2026-12-14 22:37) holds the Class 10 lessons: checked against the installer, all 69 files identical byte for byte, nothing else in the commit, no `.env` file. tsc 0 and vitest 264/264 on that exact commit. Not yet pushed (2026-12-15): the reviewer view and lesson format 3, together 18 files in `install-learnos-chapter1-thinking.mjs` (it includes the 8 files of the reviewer view and works with or without them). |

## Live database truth (project wakgjnaquetspmfuscrl, verified 2026-12-14)

The project had been auto-paused (INACTIVE) and was restored on 2026-12-14. All data intact.
Supabase pauses idle free projects again after a period of inactivity.

| Metric | Value |
|---|---|
| Genome concepts | 476 (mathematics 458, science 8, social_science 10) |
| Treatments | 476 |
| Maths treatments by grade | g6 81, g7 58, g8 59, g9 38, g10 52, g11 112, g12 58 |
| Source claims | 458 - one verbatim-span claim per maths treatment, **every grade 6-12 at 100%** |
| `lesson_progress` | NEW 2026-12-14: one row per (user, concept) marked done on `/learn`. RLS on, owner-only policies, anon revoked. 0 rows. Migrations recorded: 55 |
| Claims without provenance | science g6 (8) and social_science g6 (10): 0 claims |
| Claim review status | unreviewed 456, verified 1, ambiguous 1 |
| Typed edges | 447 (prerequisite 202, leads_to 144, has_component 42, is_type_of 34, sequential 25) |
| Teaching entries | 47 (all Class 10, all in current syllabus, all with attempt-first fields) |
| Teaching review status | **ai_expert_reviewed 26, ai_reviewed 21**, human_approved 0 |
| Teaching `visual_svg` | 0 of 47 filled (superseded by `interactive_spec`) |
| Teaching `interactive_spec` | 46 of 47 filled (25 of the 26 servable entries have a widget; the irrationality proof has none) |
| RLS on `concept_teaching_entries` | ENABLED 2026-12-14 (was off: anon key had full read/write) |
| `teaching_human_feedback` | 0 rows |
| `genome_mastery` | 0 rows (engine wired, never exercised by a real quiz) |
| `exam_registry` / `concept_exam_relevance` | 9 exams / 0 relevance rows |
| App data | 3 auth users, 5 projects, 4448 chunks, 1 topic_performance row; last app_logs entry 2026-07-01 |
| Migrations recorded live | 54; latest `20261214105603_c10_interactive_specs_v1` |

## Expert review panel - where it stopped

The panel HAS been run across all 47 Class 10 entries (two full runs, last write 2026-08-04).

- 26 passed -> `ai_expert_reviewed`.
- 21 still `ai_reviewed`. Recorded reason: only one provider answered (Mistral), and a
  panel needs 2+ independent models, so the entries were left waiting, not rejected.
- Pending ids: MATH-C10CH05-003, CH06-001/002/003, CH07-001, CH08-001/002, CH09-002/003,
  CH10-001/002, CH11-001/002/003, CH12-002/003, CH13-002/003, CH14-001/003/004.
- After run 1 the script was tightened (pushed in `37d4990`): panel limited to
  SambaNova / Groq / Mistral (Cerebras 404s, NVIDIA 8B judged too weak to vote);
  arithmetic gate now only flags `needs_human`, never auto-rejects.
- CHECK: the recorded pass reason on the 26 lists NVIDIA among the providers. Confirm
  whether those passes pre-date the strong-models-only rule and need a re-run.

## Extraction coverage (repo `knowledge/`)

| Class | Source markdown | Extracted files | Live treatments | Notes |
|---|---|---|---|---|
| 6 Maths | yes | 11 | 81 | Gold standard |
| 7 Maths | 15 | 15 | 58 | |
| 8 Maths | 14 | 14 | 59 | Thin density (D5) |
| 9 Maths | 8 | 8 | 38 | Source is **Ganita Manjari, Grade 9 (Part I)**, first edition April 2026: its 8 chapters are all extracted. **Part II (Chapters 9-14) is not on disk.** The earlier "iemh109-112 missing" note assumed the old textbook and was wrong. |
| 10 Maths | 14 | 14 | 52 | Thin density (D5) |
| 11 Maths | 14 | 14 | 112 | Re-extracted in contract format (meta/objects/edges); provenance repaired |
| 12 Maths | 13 | 13 | 58 | Re-extracted in contract format; provenance repaired |
| 6 Science / Social Science | Ch1 each | - | 8 / 10 | Torture-test chapters, no claims |

Source PDFs (139 files) are gitignored on `main`; a copy is on branch
`local-snapshot-2026-12-14`.

## Drift register (repo vs live DB vs chat history)

| # | Drift | Status |
|---|---|---|
| D1 | mastery-engine.ts lost from chat | FIXED 2026-07-07; in repo, imported by quiz route and orchestrator |
| D2 | Classes 8-10 zero claims | FIXED 2026-07-07 (claims still `unreviewed`) |
| D3 | `genome_mastery` DDL missing from genome_migration.sql | FIXED 2026-07-07 |
| D4 | Class 7 source markdown missing | FIXED |
| D5 | g8-10 density collapse | OPEN - re-extraction optional |
| D6 | g11-12 seeded without provenance | **FIXED - verified 2026-12-14: 112/112 and 58/58 treatments have verbatim spans** |
| D7 | The 4 live migrations of 2026-07-26 to 2026-08-04 were not committed. **RESOLVED 2026-12-15**: their SQL was recovered verbatim from the live database's own history (`supabase_migrations.schema_migrations.statements`, md5-verified against live) into `supabase/migrations/`. This also clears the failing Supabase Preview check on GitHub ("Remote migration versions not found in local migrations directory"). Nothing was applied; the files only record what already ran. |
| D8 | Serving gate mismatch (served only `human_approved`) | FIXED 2026-12-14 - `getApprovedTeachingEntry()` and `lib/learn.ts` serve `ai_expert_reviewed` and `human_approved`, with the attempt-first fields. 26 Class 10 entries now servable. |
| D9 | `CLAUDE.md` lists a 6-provider cascade; `lib/ai.ts` also has NVIDIA (8B) and Mistral | OPEN - doc only |
| D10 | `docs/STATE.md` (tracker written 2026-07-26) was never saved to the repo; this file supersedes it | CLOSED |
| D11 | Source markdown lost maths symbols set in the Symbol font (2,089 invisible private-use characters) | FIXED 2026-12-14 - `knowledge/scripts/repair-symbols.mjs` restored 2,070; 20 left on purpose |
| D12 | Displayed formulas (fractions, roots) are flattened or missing in source markdown, e.g. the quadratic formula in `jemh104.md` | OPEN - needs a formula-aware PDF reader (MinerU pilot pending) |
| D13 | Claim spans for Classes 7-10 are heading-length (137 of 207 under 25 characters); only 38 of 458 spans contain a maths symbol; teaching `ncert_span` for MATH-C10CH04-003 holds a formula that is not verbatim in the source markdown | OPEN |
| D14 | `knowledge/PIPELINE_RUNBOOK.md` documents Docling, but Classes 7-12 markdown is PyMuPDF4LLM output; `parser_name` is null on 297 claims | OPEN - doc and metadata |
| D15 | MATH-C10CH05-003 gave the AP sum as 330 (correct: 345) | FIXED 2026-12-14 in `c10_interactive_specs_v1`; entry is still `ai_reviewed` and must pass the panel |
| D16 | 43 Class 7-9 concepts name a term that does not occur in the chapter they are attributed to (e.g. Factor Theorem in Class 9 Ch 2; Class 8 Ch 8 "Fractions in Disguise" carries linear-equation concepts) | OPEN - held back from `/learn` by `HELD_BACK_IDS` in `lib/learn-catalog.ts`; nothing deleted. Fix: re-extract Classes 7-9 from source markdown. Evidence: `docs/AUDIT_2026-12-14_COURSE_TOPICS.md` |
| D17 | Claim spans in the live DB differ from the committed `knowledge/extracted/*.json` in 32 of 88 maths chapters even after ignoring case, spacing and punctuation; some are fragments ("Linear Polynomials 2.1 Introdu", "nique to find the sum...") | OPEN - breaks rebuild-from-git for claims; fixed by the same re-extraction |
| D18 | 30 `.ts`/`.tsx` files already in the repo contain non-ASCII characters (hard rule 4), e.g. `lib/knowledge-genome.ts`, `lib/study-planner.ts`, `app/share/[token]/page.tsx` | OPEN - the 5 files touched on 2026-12-14 were cleaned; the rest are untouched |
| D19 | The CSP in `next.config.ts` (`style-src 'self'`, `font-src 'self'`) blocked the Google Fonts and cdnfonts stylesheets the layout linked, so Inter and OpenDyslexic never loaded | FIXED for the interface fonts (self-hosted in `public/fonts`, OFL licence file included). OPEN for the dyslexia option: no font file is shipped, it falls back to Comic Sans MS |
| D20 | First run of the session-3 update on Rapa's machine (2026-12-14): `/learn` came up **unstyled** and every `/api/*` call answered 404. Reproduced here: after `app/globals.css` is replaced together with other files, `next dev` keeps serving the OLD stylesheet on every restart until `.next` is deleted. Cause: the Tailwind PostCSS plugin rebuilds by file time stamp, Turbopack can run it once with stale content, and the on-disk dev cache then keeps that stale result. The 404s could **not** be reproduced (on a clean `.next` all routes answer) and are assumed to come from the same stale build folder. | FIXED for the stylesheet: dev cache switched off in `next.config.ts`; the fix installer deletes `.next`. Rule: stop the dev server before running an installer; if a page looks unstyled, restart the server. 404s: CONFIRMED gone on Rapa's machine after the fix (2026-12-14 18:32, all API calls 200). |
| D21 | `/teaching-review` and `/api/teaching-review` show unreviewed teaching entries to any signed-in user (only `requireUser()`, no reviewer list) | OPEN - gate it with the same `LESSON_PREVIEW_EMAILS` list before real students sign up |
| D22 | Four Class 10 concepts are `syllabus_status = current` in the live DB but the 2026-27 reprint has no text for them: MATH-C10CH06-004 (Pythagoras Theorem Proof), MATH-C10CH06-005 (Areas of Similar Triangles), MATH-C10CH12-003 (Conversion of Solids), MATH-C10CH13-004 (Cumulative Frequency Curve; the chapter only mentions ogives in the introduction and in a note). Found while reading every chapter for the lesson files. | OPEN - no lesson was written for them (there is nothing to cite). Recommended: mark them `deleted_rationalised` like the 5 already marked, by migration. No DB change made. |

## Speed (measured on Rapa's machine, dev mode, 2026-12-14 18:32)

| What | Measured | Cause | Status |
|---|---|---|---|
| First open of a page after `npm run dev` | 28 s (`next.js: 23-25 s`) | Development mode compiles each page and API route the first time it is used. Not present in a production build. | Use `npm run build` then `npm run start` to look at the app; keep `npm run dev` for when code is being changed |
| Every request, pages and API | 0.3-2.0 s in `proxy.ts` | The proxy asked the auth server (Sydney) who the user is on every request, and each API route then asked again | FIXED: the proxy no longer runs on `/api/*`, fonts or other static files |
| Topic page data | 2.8-2.9 s of application code | About ten database reads one after another, each a round trip India to Sydney | FIXED: whole course read once (5 reads side by side) and kept in memory for 5 minutes; a topic page now needs one small read (the student's tick) |
| Chapter list data | 1.5 s of application code | 3 reads one after another | FIXED: same snapshot, one read for progress |
| Remaining floor | about 0.3-0.9 s per request | One sign-in check per API call plus one progress read, both to Sydney (`ap-southeast-2`) | OPEN: a database in Mumbai (`ap-south-1`) would cut each round trip several times over; needs a planned migration |

## NCERT course (`/learn`), rebuilt 2026-12-14 session 3

- **A common course for every signed-in user.** The dashboard opens with it (class
  picker, progress, continue button); `/learn` lists every chapter and topic of the
  chosen class in textbook order, with chapter titles read from the textbooks.
- **Every topic in the current syllabus opens a page.** A concept with a reviewed
  teaching entry opens the full lesson. Any other concept opens a topic page built only
  from the genome: the claim span (shown as a quotation when it is 40+ characters,
  otherwise as "look for ... in Chapter N"), the source, the study map from
  `concept_edges` (prerequisite, leads_to, sequential; hypothesis-tier edges hidden) and
  a figure when one fits. Unreviewed teaching text is never sent to the browser.
- **Coverage today:** Class 10 has 26 full lessons from the database and, as reviewer-only
  drafts, 43 interactive lesson files covering all 14 chapters (next section); all other
  topics are topic pages.
  Readable textbook passages: g6 53 of 81, g7 4 of 58, g8 25 of 59, g9 5 of 38,
  g10 8 of 52, g11 103 of 112, g12 51 of 58. The rest are pointer pages until the
  claims are re-extracted (D13, D17).
- **Held back:** 43 Class 7-9 concepts (D16) are not listed; their chapters say so.
- **Figures:** 25 widgets in `app/components/InteractiveWidget.tsx` (15 from session 2
  plus number line, fraction strips, angles, unit-square grid, plot a point, function
  graphs with slope and area, Venn diagram, counting, vectors and 2 x 2 matrices, square
  roots). All 47 Class 10 topics now have a figure.
  Class 10 entries carry their own `interactive_spec`; other classes get a default
  figure by chapter and concept name from `lib/learn-widgets.ts` (about 150 topics).
  Widget captions and tasks were written by the build agent and have **not** been
  through the expert panel.
- **Progress:** "Mark as done" writes `lesson_progress`; ticks, counts and "Continue"
  read it. Attempt-first answers still do not feed `genome_mastery`.
- No AI call anywhere on this path.

## Interactive lessons (`content/lessons/`, started 2026-12-14)

Rapa's direction: lessons must be more interactive and explanatory, and must trigger
imagination and questioning. Then (2026-12-14, evening): "do the entire class 10 going
through each sentence one by one and do not omit anything". Decision: lessons are **files
in the repo** (`content/lessons/class-N/<chapter ref>.json`), built into the app, because
the course is the same for everyone, reading a lesson should not need the database, and
files can be diffed and reviewed. The 47 older entries stay in `concept_teaching_entries`.

**Class 10 is written: 43 lessons in 14 chapter files, every chapter of the book, all `draft`.**

| Ch | Title | Lessons | Sections | Theorems | Worked examples (book) | Exercise questions | Question parts with answers | Remarks, activities, notes |
|---|---|---|---|---|---|---|---|---|
| 1 | Real Numbers | 3 | 4 | 3 | 7 | 10 | 20 | 2 |
| 2 | Polynomials | 2 | 4 | 0 | 5 | 3 | 18 | 1 |
| 3 | Pair of Linear Equations in Two Variables | 5 | 6 | 0 | 10 | 12 | 41 | 2 |
| 4 | Quadratic Equations | 4 | 5 | 0 | 9 | 13 | 31 | 1 |
| 5 | Arithmetic Progressions | 3 | 5 | 0 | 16 | 49 | 98 | 3 |
| 6 | Triangles | 3 | 5 | 5 | 8 | 29 | 47 | 10 |
| 7 | Coordinate Geometry | 2 | 4 | 0 | 10 | 20 | 24 | 6 |
| 8 | Introduction to Trigonometry | 3 | 5 | 0 | 12 | 19 | 49 | 4 |
| 9 | Some Applications of Trigonometry | 3 | 2 | 0 | 7 | 15 | 15 | 0 |
| 10 | Circles | 3 | 4 | 2 | 3 | 17 | 20 | 6 |
| 11 | Areas Related to Circles | 3 | 2 | 0 | 2 | 14 | 19 | 2 |
| 12 | Surface Areas and Volumes | 2 | 4 | 0 | 7 | 17 | 17 | 0 |
| 13 | Statistics | 3 | 5 | 0 | 8 | 22 | 22 | 9 |
| 14 | Probability | 4 | 2 | 0 | 13 | 25 | 56 | 7 |
| | **Total** | **43** | **57** | **10** | **117** | **265** | **477** | **53** |

- **What "everything" means, and how it is enforced.** `content/lessons/class-10/inventory.json`
  lists what each chapter contains: sections, theorems, worked examples, remarks, activities,
  notes and every exercise question part by part (714 items). `tests/unit/lesson-coverage.test.ts`
  fails if any item is missing from the lessons, is given twice, or is claimed by a lesson
  but not in the list; it also scans each chapter's source markdown and fails if the scan
  finds a section, theorem, example, exercise question, remark, activity or note that the
  list does not have. The scan misses some headings where the markdown is damaged, so the
  list was completed by reading each chapter and cross-checked against the answer key.
- Lessons are written in our own words: the textbook's prose is not reprinted. Exercise
  questions and example problems are stated so the student can work them; each has its
  answer and its working. Each lesson shows one short verbatim textbook line.
- Format (`lib/rich-lesson.ts`): picture a scene -> commit to a guess -> the textbook's
  line -> explanation uncovered step by step, each step with an optional "why" -> a figure
  with a task -> worked example a line at a time -> more worked examples and proofs
  (`more_examples`, with `ref` such as `E3`) -> check questions where every option explains
  itself -> the common mistake -> exercises from the textbook (`practice`: `ref` such as
  `X5.2.3`, `part`, question, optional table, answer, working) -> "Also in your textbook"
  (`notes`: introductions, remarks, activities, historical boxes, summaries) -> questions
  worth asking -> the student's own question. `covers` lists the sections, theorems,
  remarks, activities and notes a lesson accounts for. Tables are supported.
- Player: `app/components/LessonPlayer.tsx`. Nothing is fetched or generated at lesson time.
- Checks in `npm test` for every lesson file: the format; a figure, at least 3 check
  questions and 3 open questions; **the textbook line must occur in the chapter's source
  markdown**; the coverage rules above; and **every character must be one that the font
  files in `public/fonts` can draw** (new 2026-12-14: `learnos-sub-400/600.woff2`, a
  59-character subset of Noto Sans with raised and lowered figures, fractions and the rupee
  sign, because about 900 uses of such characters depended on the fonts of the device);
  and **the right answer must not sit in a favourite position** (as first written, the
  second option was right in 86 of 172 questions; the options were rearranged so that each
  position is right about a quarter of the time, and a test keeps it between 15% and 35%).
- Status per lesson: `draft` -> `ai_expert_reviewed` -> `human_approved`. Only the last two
  are shown to students. A `draft` is shown only to the e-mail addresses listed in
  `LESSON_PREVIEW_EMAILS` in `.env.local`, with a "Draft lesson" notice.
- **Reviewer view (2026-12-14, late):** for a listed reviewer `/learn` shows the number of
  draft lessons and, under each chapter title, one line saying how much of the chapter the
  drafts account for (`draft_cover`, computed from `inventory.json` by `chapterCover()`).
  A draft lesson opens with a box "For you, the reviewer" listing what it holds and a button
  "Open everything on this page" that uncovers every step, example line, option feedback,
  answer and working at once. Students get neither: their lesson still opens a step at a time.
- **Lesson format 3 (2026-12-15): thinking, connections, real-world uses. Chapter 1 is the
  pattern; the other 13 chapters wait for Rapa's verdict.** Rapa, after printing a lesson
  with everything opened: "is this interactive enough?" (it was not: 25 clicks that only
  uncover text, 7 self-marked answers, one thing to type), then: "I want to induce thinking
  thought provocation and connection between previous lessons and future lessons and
  applications and other in world examples for every problem could include defense, space,
  manufacturing etc".
  - **Every problem** (worked example, proof, exercise question part) can carry `use`
    (where it is used: a field, a text, an optional `basis`), `think` (a question that goes
    one step further, with one answer) and `link` (the earlier or later lesson it connects
    to, with the lesson id when that lesson exists). **Every lesson** can carry `connect`
    (`before`: what it stands on; `after`: where it leads) and `in_the_world` (uses in
    defence, space, manufacturing, computing, music, nature and so on).
  - **Rule, enforced by `enrichmentGaps()` and the tests:** a lesson with `connect` must have
    all three extras on every problem, no real-world text twice, at least 3 uses in the world
    from at least 3 fields, and a lesson's material from at least 5 fields with no field on
    more than 40% of its problems. A chapter is done as a whole or not at all. Links must
    lead to lessons that exist and point the right way.
  - **Decision: this material is marked as an addition and every statement of fact carries
    its basis, because NCERT provenance does not cover it.** On the page it has a dashed
    edge (`.beyond-note`) and the words "not from NCERT and not needed for the examination".
    A real-world use is either a made-up setting, which must begin with "Suppose", or a
    statement of fact, which must have `basis`; the reviewer sees the basis under each one.
    Defence examples are kept general (codes, patrol schedules, parade formations).
    Facts looked up on 2026-12-15: 15 decimals of pi at NASA/JPL, the 1679-bit Arecibo
    message, hunting-tooth gears, the wheel sizes of the Lorenz cipher machine, the 2024
    double emergence of cicada broods, the LCM rule for pattern repeats in weaving. The
    rest is standard knowledge (RSA, ISO paper sizes, equal temperament, floating-point
    arithmetic, ISBN-10, the moons of Jupiter, GPS orbits). Every number was recomputed by
    a script (47 checks). **None of it has been reviewed by a person.**
  - **Answers the page checks (`lib/answer-check.ts`, in the browser, no AI call):**
    `primes` (any way of writing the number as a product of primes; replies such as "70 is
    not prime: it still splits into 2 x 35"), `numbers` (one to four boxes, with `traps`:
    wrong answers the author expects, each with its own reply, such as the product typed
    in place of the LCM) and `choice`. **Decision: for a proof the page checks the key step
    (`ask`), because a typed proof cannot be marked by fixed rules; the student then writes
    the proof on paper and opens the working.** Hints come one at a time (`hints`). "Show
    the answer" is always there. An empty or unreadable entry is not counted as an attempt.
  - **Player:** three parts, one on screen at a time: Learn, Practise, Beyond the textbook.
    A reviewer's "Open everything" shows all three, with the basis of every fact and exactly
    what each checked answer is compared with.
  - **Figures:** new `factor_tree` (the student chooses every split; the goal is reached
    after two routes that begin differently). `prime_factors` now writes powers as raised
    figures and says what the HCF means for the LCM.
  - **Chapter 1 now holds:** 30 problems with all three extras (10 + 9 + 11), 20 checked
    answers (7 + 5 + 8, which is every exercise part of the chapter), 13 uses in the world,
    18 connections.
  - **Laboratories (2026-12-15, second pass, after Rapa raised the standard: "interact with
    the concept before the explanation", "Beyond the textbook should feel like a
    laboratory").** Eleven new widget kinds (37 in all): chair_rows, circle_track (2-3
    runners or moons, with a guess box), gear_pair (painted tooth; hunting tooth), bit_grid
    (1679 bits that become a picture only at 23 columns), code_breaker (seeded, 4 levels,
    timed; uses checkPrimes for its replies), pulse_ring (LCM ring), cycle_sim (timeline of
    two cycles), paper_fold, float_check, pi_digits, semitone_steps (with sound, WebAudio,
    fails silently). A `figure` can now sit on an exercise question and on an
    in_the_world card; the player renders it in place; `enrichmentGaps()` requires every
    real-world card of an enriched lesson to carry an experiment and at least one exercise
    question to carry a scene. Chapter 1: all 13 cards have laboratories, 4 exercise parts
    have scenes (chairs; the proof of root 5 watches squares creep toward 5; Sonia and
    Ravi's track; the gears). Each laboratory follows predict -> interact -> observe ->
    discover (the lesson's Step by step and the checked exercises are the explain and
    apply steps). **Decision: the bit-grid message is our own 1679-bit drawing (the number
    10, a rocket, a factor tree), not the real Arecibo bitmap, so nothing is reproduced
    and decoding it is still the same discovery.** All computation stays in the browser;
    no AI call, no network; everything works offline once the page is loaded.
  - **Not done:** the other 13 chapters (589 problems). Figures for the 56 questions that
    point to a textbook figure. Checked answers are not yet sent to the mastery engine.
- **If the lessons do not show:** the page looks exactly as before the install when the
  signed-in address is not in `LESSON_PREVIEW_EMAILS`. The address is the one shown at the
  top right of the app. The server must be restarted after `.env.local` changes.
- **Not covered, and why:** the 5 concepts already marked deleted, and the 4 concepts of D22
  (no text in this edition). Questions that need a textbook figure say which figure; the
  figure itself is not redrawn. Optional Exercise 5.4 and the starred examples and questions
  ("not from the examination point of view") are included and labelled.
- **Open:** no lesson has been reviewed by anyone but the author model. The expert panel
  script reads the database, not these files, so drafts cannot be promoted yet. Decision
  still wanted from Rapa: show drafts to students with an "AI-written, not yet reviewed"
  label, or keep them hidden until reviewed. Source markdown has lost radicals and fractions
  (D12), so textbook lines are chosen from intact prose. About 350 topics of the other
  classes still have no lesson.

## Interface (2026-12-14 session 3)

- Design system "Board and Notebook" in `app/globals.css`: dark theme = blackboard green
  with chalk yellow, light theme = ruled notebook with blue-black ink, high contrast
  kept. One signature: the red margin rule. The textbook's words are the only serif.
  New token `--on-accent` for text on filled buttons.
- Fonts self-hosted in `public/fonts` (Anek Latin, Source Serif 4, a maths-symbol subset
  of Noto Sans Math, and from 2026-12-14 a 59-character subset of Noto Sans for raised and
  lowered figures, fractions and the rupee sign; all OFL 1.1, notice in `public/fonts/OFL.txt`).
- Shared top bar `app/components/AppHeader.tsx` on dashboard, `/learn`, settings and the
  goal pages. Dashboard, `/learn`, lesson page and landing page were rebuilt; login copy
  updated. Quiz, flashcards, overview, project chat, onboarding, consent and age pages
  were re-themed only (hard-coded colours replaced by tokens), not redesigned.
  `healthcheck` and `teaching-review` (internal) still have hard-coded colours.

## Per-chapter release gate (mandatory, adopted 2026-12-15)

Decision (Rapa, 2026-12-15, after an independent review of the printed Chapter 1 lesson):
**no chapter's lessons are served to students until the chapter passes this gate, and no
further chapters are built until Chapter 1 passes it as the reference implementation.**
The automated parts already run in `npm test`; the rest is tracked here per chapter.

| Area | Required before a chapter is released | Checked how |
|---|---|---|
| Content completeness | Every inventoried NCERT item accounted for (sections, theorems, examples, exercise parts, remarks, activities, notes) | Automated: `tests/unit/lesson-coverage.test.ts` against `inventory.json` |
| Mathematical accuracy | Every worked example, exercise answer and stated number recalculated by a program that did not write the content | Scripts (answers recomputed; Chapter 1 facts script); matched against the answer key |
| Conceptual quality | Theorems, proofs, explanations and prerequisite connections read and judged sound | Expert panel or human reviewer; NOT yet possible for lesson files |
| Interactive learning | Figures and checked answers work, tried as a student at laptop and phone width | Automated browser click-through; real devices still manual |
| Reasoning-aware mastery | Calculate, explain and apply credited separately; a right answer alone is not mastery | NOT BUILT: mastery engine does not yet receive lesson results |
| Figures | No unresolved reference to a textbook figure | Count of `needs` entries per chapter |
| Accessibility | Dyslexia-friendly type option, readable layouts, keyboard use, no sideways scrolling | Partly automated (overflow, focus); dyslexia font still missing |
| Sources | Every factual claim beyond the textbook carries a basis; made-up settings say so | Automated: `enrichmentGaps()` + tests |
| Exam relevance | NCERT content, supplementary material and rationalised topics visibly distinguished | Lesson labels + `deleted_rationalised` + D22 |
| Independent review | Someone other than the content's author audits the chapter | Not done for any chapter |
| Legal clearance | NCERT permission (or an approved alternative) before any commercial use | Platform-level, open; see the caution under Class 10 |

Release policy:
- **P0 blockers** (a chapter cannot be served): content completeness, mathematical
  accuracy, unresolved critical defects; legal clearance before anything is sold.
- **P1 blockers** (serve only with Rapa's explicit say-so): accessibility, figure
  coverage, independent review.
- A passing coverage test proves completeness, never teaching quality. Each chapter
  therefore carries three separate statuses:
  1. **Content complete** - inventory and automated checks pass.
  2. **Learning experience complete** - interactions, checked answers, accessibility
     and mastery tracking in place.
  3. **Independently validated** - a reviewer who did not write it approves it.

Standing today (2026-12-15): chapters 1-14 are all *content complete*. Chapter 1 is
the only chapter with the format 3 learning experience, and it is still short of
*learning experience complete* (mastery not wired, dyslexia font missing) and of
*independently validated* (no outside reviewer yet; Chapter 1 has 0 unresolved figure
references, the other chapters have 56 between them). No chapter passes the gate yet.

## Immediate next steps (priority order)

-1. **URGENT (2026-12-15): the GitHub repository is PUBLIC** (`visibility: public`, confirmed
   without signing in), and the branch `local-snapshot-2026-12-14` carries 141 PDFs including
   the NCERT textbook source PDFs for Classes 6-12. A public repo is redistributing those
   textbooks, which NCERT's terms forbid without permission; the lesson exercises also follow
   NCERT wording closely. Rapa to make the repository private again (GitHub -> Settings ->
   General -> Danger Zone -> Change visibility), or at the very least delete the snapshot
   branch from GitHub at once: `git push origin --delete local-snapshot-2026-12-14` (the
   branch stays safe locally). Give the outside reviewer access as a collaborator or with a
   `git archive` zip instead of public visibility.

0. Class 10 lesson files: (a) Rapa to install `install-learnos-chapter1-thinking.mjs`, try
   Chapter 1, and arrange the independent audit of Chapter 1 against the release gate
   above (share the repo or a `git archive` zip with the outside reviewer); decide how
   drafts are shown (label or hidden); (b) teach the expert panel to read
   `content/lessons/class-10/*.json` and write the status back into the file, then run it
   on all 43; (c) resolve D22 by migration; (d) gate `/teaching-review` (D21).
1. Run `node knowledge/scripts/test-all-apis.mjs` - the keys in `.env.local` are 4+ months old.
2. Re-run the panel on the 21 pending entries: `node knowledge/scripts/expert-review-panel.mjs --grade 10`.
   Each pass makes one more lesson live on `/learn` with no code change.
3. Push the 4 restored migration files (D7, done on disk 2026-12-15) and confirm the
   Supabase Preview check turns green on the next commit.
4. MinerU pilot on `jemh104.pdf` (D12), then decide on re-extraction and span repair (D13).
5. Re-extract Classes 7, 8, 9 from source markdown with sentence-length claim spans and re-seed (D5, D13, D16, D17); get the Class 9 Part II textbook (Chapters 9-14) first.
6. Author teaching entries for Classes 6, 11, 12 (sound genome), then 7-9 after the
   re-extraction, each through the panel before it is served. Put the widget captions
   through the panel too.
7. Wire attempt-first results and `lesson_progress` into the mastery engine.
8. Claims review pass (456 unreviewed).
9. Add `@sentry/nextjs` or guard the require.
10. Phase 5/6: auth gates on all API routes, rate limiting, streaming, Razorpay, hosting
    (Vercel Hobby is not allowed for commercial use), DPDP review.

## Not started

- Exam relevance mapping (`concept_exam_relevance` empty).
- Doubt bank; custom MCP server for authoring.
- Intelligence Layer / Orchestrator V2 (`INTELLIGENCE_LAYER_SPEC.md`) - tables exist, flow not built.
- Science, Social Science, Physics, Chemistry, Biology extraction beyond the two test chapters.

## Session log

- **2026-12-15 (repository audit response)** - The outside reviewer read the pushed code
  (main @ `aae85f6`) and reported: a failing Supabase Preview check (real: D7, now resolved,
  see the drift register), the bit-grid message risking being taken for the real Arecibo
  transmission (fixed: the widget now says on the picture itself that it is our own drawing,
  and the card says the grid carries a message of our own making), the Jupiter-moons card
  overstating the LCM (fixed: now described as a resonance that is only close to 1 : 2 : 4,
  with the model labelled idealised; basis reworded), the gears needing a model label
  (fixed: the task now says it counts which teeth meet and does not draw real tooth shapes),
  and the code-breaker timer needing framing (fixed: "the clock measures the method, not
  you; nothing here is recorded"). Found during the same check, not by the reviewer: the
  repository is public and the snapshot branch exposes the NCERT PDFs - see the urgent item
  above. Validated after the fixes: tsc 0, vitest 297/297, browser scenarios re-run, build.
  Live DB: read-only queries only (migration history); no data changed.

- **2026-12-15 (print pass)** - Rapa brought a second independent review, done from a
  21-page print of lesson 01-002 with the laboratories. Its mathematics audit agreed on
  every number; its two P0 layout defects were real and reproduced here with the
  browser's PDF engine (details under Build health, Printing a lesson). Fixed the
  bit-grid sizing and added print rules; re-ran all browser scenarios (404/0) and the
  43-lesson click-through; all three Chapter 1 lessons print clean. The review's other
  asks were already built (every activity a working experiment with changeable inputs)
  or already on the gate (mastery dimensions, independent teacher review, NCERT
  permissions, accessibility audit). Same installer, rebuilt.

- **2026-12-15 (laboratories, Chapter 1)** - Rapa raised the standard: students should
  interact with the concept before the explanation, Practise needs scenes, Beyond the
  textbook should feel like a laboratory, and gamification should be playable mathematics,
  not points. Built the eleven laboratory widgets (list under Interactive lessons), put a
  figure slot on exercise questions and real-world cards, enforced "every card is an
  experiment" by test, and drew our own 1679-bit message. Still not built, by scope
  decision: reasoning-aware mastery (needs the live DB; next delivery after Chapter 1 is
  approved) and the dyslexia font. Validated: tsc 0, vitest 297/297, `next build`, browser
  scenarios 404/0 at two widths and both themes, all 43 lessons as student and reviewer,
  installer re-tested. Delivered as the same single installer, rebuilt.

- **2026-12-15 (release gate)** - Rapa commissioned an independent review of the printed
  Chapter 1 lesson. Its two chapter-level gap claims were wrong (it saw one lesson of
  three and had no repo access), but four points were real: reasoning-aware mastery,
  independent validation before scaling, NCERT permission before commercial use, and
  figures/accessibility. Adopted its checklist as the mandatory per-chapter release gate
  above, with three statuses per chapter. No code change; doc only.

- **2026-12-15 (lesson format 3, Chapter 1)** - Rapa printed lesson 01-002 with everything
  opened and asked whether it was interactive enough. Answer: no (counts in the lessons
  section). He then asked for thinking, connections between earlier and later lessons, and
  real-world uses for every problem. Built for Chapter 1 as the pattern: lesson format 3
  (`use`, `think`, `link`, `connect`, `in_the_world`), answers the page checks with replies
  that fit the mistake and a hint ladder (`lib/answer-check.ts`), the lesson page in three
  parts, the factor tree figure, and the rule that additions to the textbook are marked and
  facts carry a basis. 18 files in `install-learnos-chapter1-thinking.mjs` (includes the
  reviewer view, which had not been pushed). Validated: tsc 0, vitest 291/291, `next build`,
  browser tests as listed under Build health, every number in the new material recomputed.
  Not validated: sign-in and the live database on this path (page data was mocked); no
  person has read the new material; the six looked-up facts rest on one or two web sources
  each. No database change. Lesson for Claude: the Write tool turns `\u` escapes into
  characters, so TypeScript written with it must be checked for non-ASCII afterwards.

- **2026-12-14 (session 3, reviewer view)** - Rapa installed and pushed the Class 10 update
  (`9a45493`) and reported that he still did not see everything. Checked: GitHub holds all
  69 files, identical to the installer; 43 lessons; tests pass on that commit; in the live
  DB all 43 lesson ids are open Class 10 topics. Likely cause on his screen: the install
  command carried the example address `you@example.com`, so no draft was shown (not
  confirmed). Built: draft count and per-chapter completeness line on `/learn`, reviewer
  box and "Open everything" on a draft lesson, installer that asks for the sign-in address
  and refuses the example one. 8 files, `install-learnos-review-view.mjs`. Validated: tsc 0,
  vitest 266/266, `next build`, reviewer view tested in a browser on all 43 lessons.
  Lesson for Claude: never put a working-looking example value in a command for Rapa.

- **2026-12-14 (session 3, Class 10 complete)** - Rapa: "do the entire class 10 going through
  each sentence one by one and do not omit anything". Lesson format extended (more worked
  examples, exercises with answers and working, notes, tables, `covers`); coverage list
  and coverage test added; all 14 chapters written as 43 draft lessons (142 worked
  examples and proofs, 477 exercise answers, 121 notes). Found D22. Added the font subset
  for raised and lowered figures, fractions and the rupee sign, with a test that keeps
  lessons to characters the shipped fonts can draw. One installer for everything since
  commit `3919def`: `install-learnos-class10.mjs` (replaces the four earlier installers).
  Validated: tsc 0, vitest 264/264, `next build`, all 43 lessons clicked through in a
  browser at two widths, question and example numbers matched against the textbook text,
  answers matched against the answer key. Not validated: sign-in and the live database on
  this path (unchanged code, still not run against the live DB since the speed update);
  no lesson has been through the expert panel.

- **2026-12-14 (session 3, interactive lessons)** - New lesson format and player, lessons as
  files in the repo, reviewer-only preview of drafts, Class 10 Chapter 1 written (3 drafts,
  textbook lines verified against `jemh101.md` by test). `install-learnos-lessons.mjs`
  (includes the speed update). Validated: tsc 0, vitest 215/215, `next build`, the lesson
  clicked through in a browser.

- **2026-12-14 (session 3, speed update)** - After the fix the app ran on Rapa's machine
  (all API calls 200). Rapa: pages are slow, lessons are thin and not interactive, why is
  the course not hardcoded. Measured the causes from the dev log (see Speed). Built:
  `lib/course-build.ts` + `lib/course-snapshot.ts` (whole course in memory, read once),
  `lib/learn.ts` rewritten on top, proxy limited to pages, square-root figure for the one
  Class 10 topic without a figure. 11 files, `install-learnos-speed.mjs`. Validated: tsc 0,
  vitest 206/206, `next build`, proxy behaviour checked in a dev run. Open: lessons for the
  ~360 topics that only have a topic page (decision needed on the review gate), build-time
  export of the snapshot into the repo, database region.

- **2026-12-14 (session 3, fix)** - Rapa's first run showed an unstyled `/learn` and 404 on
  all API calls. Stale-stylesheet bug reproduced and fixed (D20): dev cache off, `.next`
  cleared by `install-learnos-fix.mjs`. Sentry "Module not found" warning silenced. Load
  errors on `/learn` now show the HTTP status. 6 files. Validated: tsc 0, vitest 191/191,
  `next build`, the old -> update -> restart sequence serves the new stylesheet. Still to
  confirm on Rapa's machine: API routes answer, and `lib/learn.ts` against the live DB.

- **2026-12-14 (session 3)** - One combined update. NCERT course for every user: dashboard
  block, `/learn` for all classes with verified chapter titles, a page for every
  in-syllabus topic, per-user progress (`lesson_progress`, migration `20261214115019`),
  9 new widgets and default figures for Classes 6-9, 11, 12. New interface (Board and
  Notebook, self-hosted fonts, shared header). Audit of topic names against the chapters:
  43 concepts held back (D16), DB/repo span drift recorded (D17). Corrected the Class 9
  record (Ganita Manjari Part I complete, Part II missing). Validated: tsc 0, vitest
  191/191, `next build` compiles, browser screenshots with mocked data. Not validated:
  `lib/learn.ts` against the live DB.

- **2026-12-14 (session 2)** - Built the NCERT lesson section: `/learn` pages and API,
  15 browser-side widgets, `interactive_spec` column and Class 10 settings (migrations
  `20261214105428`, `20261214105603`), serving gate fix (D8), RLS enabled on
  `concept_teaching_entries`. Repaired maths symbols in source markdown (D11, commit
  `326da7b`). Validated: tsc 0, vitest 166/166, `next build` compiles. Assessed and
  recorded: OKF, OCR/PDF readers, the "setupsai" site list, local AI models.

- **2026-12-14** - Resume audit after a 4-month gap. Supabase restored from pause, data intact.
  Pushed outstanding local work (`37d4990`). Pushed 146 gitignored files (139 source PDFs/images,
  logs, build caches) to branch `local-snapshot-2026-12-14`; secrets, node_modules, .next,
  docling-env and `knowledge.zip` (over 95 MB) were not pushed. Re-verified build (tsc 0,
  vitest 121/121) and live DB. Closed D6 and D10, opened D7-D9. Attempt to move the repo to
  `C:\Projects` abandoned (folder locked); repo stays at `C:\Users\chitr\learnos`.
- **2026-07-20 to 2026-08-04** - NVIDIA switched to 8B model; expert panel built, run twice
  across Class 10, script hardened; 4 resolution/requeue migrations applied live (see D7).
- **2026-07-08 to 2026-07-19** - Cross-class edges, id normalisation, g11-12 re-extraction,
  syllabus audit, Class 10 teaching library authored, governance revert, attempt-first schema
  and retrofit, teaching_human_feedback.
- **2026-07-07** - Mastery engine rebuilt and wired; g8-10 claims backfilled; exam registry;
  subjects.json; CLAUDE.md, docs/, skills created; full audit (`docs/AUDIT_2026-07-07.md`).
