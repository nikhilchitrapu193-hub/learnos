# LearnOS Chapter Build Standard (Classes 6 to 12)

> Adopted 2026-12-15 (Rapa). Every chapter of every class is built to the standard that
> Class 10 Chapter 1 set as the reference implementation. The rollout order is
> **Class 6 first, then 7, 8, 9, 10 (enrichment of the existing lessons), 11, 12**.
> Nothing here relaxes `docs/PROJECT_STATE.md`'s per-chapter release gate: building may
> run ahead of review, but **no chapter is served to students until it passes the gate**,
> and the first chapter built for a class is that class's pilot - Rapa judges it in the
> app before the rest of the class is built.
>
> Every rule below is enforced by a test, a script, or a named human step. A rule nobody
> checks is a wish, not a standard.

## 0. Definitions

- **Chapter build** = inventory + lessons + enrichment + laboratories + checked answers
  + tests + print check, delivered as one installer, all `status: "draft"`.
- **Reference implementation** = Class 10 Chapter 1 as of commit `aae85f6` plus the
  corrections installer. When this document and that implementation disagree, the
  implementation is wrong or this document is out of date - raise it, never silently pick one.
- The class being built is "class g"; its previous class's textbook is "the book below".

## 1. Sources (before any writing)

1. Current-edition NCERT PDFs for class g, chapter by chapter, named as NCERT names them
   (fegp = Ganita Prakash 6, eemm = Maths Mela 5, jemh = Class 10, and so on). They live in
   `knowledge/source_pdfs/class0g/mathematics/` **locally only** - that folder is
   gitignored and must never reach a public branch (see section 8).
2. Text extracted per chapter with `pdftotext -layout` into the working folder; figure
   pages rendered as images and read, so every figure's labels are known. **No chapter is
   written from memory of the textbook or from chat-pasted text** (hard rule 5: the local
   source must exist first). The markdown/text on disk is part of the provenance chain.
3. The book below (class g-1) is also on disk. It is the source for "What you already
   know": a backward connection may only claim what that book actually teaches.
   For Class 6 the book below is Maths Mela 5 (received 2026-12-15).
4. The live database's syllabus rows for class g are read before writing: concepts marked
   `deleted_rationalised` get no lesson; a concept that is `current` but absent from the
   current reprint is a D22-type finding - record it in PROJECT_STATE and propose a
   migration, never silently skip or silently include.

## 2. Inventory (the chapter's contract)

Before lessons are written, `content/lessons/class-g/inventory.json` gains the chapter:
every section, theorem, numbered example, exercise question **part by part**, remark,
activity, side note and summary, counted. The coverage test
(`lib/lesson-coverage.ts` + its test) must fail if a lesson set misses any item.
The inventory is built by reading the chapter end to end, sentence by sentence - "do not
omit anything" is the owner's standing instruction.

## 3. Lessons (format 3, all parts mandatory)

Per chapter: 2-5 lessons, one per live concept id (`MATH-C{g}CH{nn}-xxx`), each with:

- **Learn**: a scene to picture; a guess the student commits to before anything is
  explained; "What you already know" (backward connections, grounded in the book below);
  one short verbatim textbook line (checked by test against the chapter text on disk; the
  rest of the lesson is in our own words); the explanation in 2-8 steps, each with a
  "why"; a figure with a task; the main worked example uncovered line by line; 2-5 check
  questions where **every option explains itself**; the common mistake.
- **Practise**: every remaining numbered example and proof, line by line; **every exercise
  part** with answer and working. Every part with a determinate answer gets a `check`
  (typed answer, verified in the browser) and at least 2 hints; expected wrong answers get
  `traps` with replies written for that mistake; proofs get a key-step `check` with a
  reply per option. "Show the answer" is always available; an empty or unreadable entry is
  never counted as an attempt.
- **Beyond the textbook**: "In the real world" cards; "Where this leads"; the chapter's
  remarks and notes; open questions; the student's own question (kept on the device).

Enrichment rules, enforced by `enrichmentGaps()` and the tests:

- Every problem (example, proof, exercise part) carries `use` (where it is used),
  `think` (one question further, with one answer) and `link` (the earlier or later lesson
  it connects to; the link must exist and point the right way).
- `use` is either a made-up setting beginning with "Suppose", or a statement of fact
  carrying `basis` (what it rests on, shown to reviewers). At least 5 walks of life per
  lesson; no field on more than 40% of a lesson's problems; no real-world text repeated.
- At least 3 `in_the_world` cards per lesson, from at least 3 fields, each with `basis`.
- Defence examples stay general (codes, schedules, formations): students are children.
- Facts not checkable by computation are verified against sources **on the day of
  writing** (web), and the basis names the source. Every number stated anywhere in the
  enrichment is recomputed by a per-chapter facts script before delivery.
- Scientific honesty labels: an idealised or simplified model says so on the page
  (the moons, gears and Arecibo labels of Chapter 1 are the pattern); nothing of ours may
  be mistaken for a historical artefact or an engineering drawing.

## 4. Laboratories (interaction before explanation)

- **Every `in_the_world` card carries an experiment** and every lesson has at least one
  exercise-question scene (enforced by `enrichmentGaps()`). The sequence inside each:
  predict -> interact -> observe -> discover; the lesson's steps are the explain, the
  checked exercises are the apply.
- Playable mathematics only: the maths itself is the toy. No points, badges or mascots.
- Everything computes in the browser from the lesson file: no AI call, no network,
  works offline once loaded. Deterministic parts (seeded challenges) live as pure
  functions in `lib/interactive-spec.ts` with unit tests; a new widget kind ships with
  its helpers tested and the widget-count test updated.
- Reuse the existing 37 widget kinds first; a new kind is justified only when no existing
  one teaches the concept. Age fit: the same widget may need simpler wording for Class 6.
- Figures referenced by textbook questions ("needs" entries) are drawn, not pointed at,
  wherever the question is unanswerable without them; the per-chapter count of undrawn
  references is reported in the delivery note.

## 5. Language and age fit

- Class 6-7: short sentences, concrete nouns, numbers within that class's syllabus.
  Class 11-12 may use the register of the textbook. Never below or above the class.
- ASCII only in .ts/.tsx (hard rule 4); lesson JSON may use the characters the shipped
  fonts can draw (enforced by the font test). Option positions balanced (15-35% per
  position, enforced). No working-looking example values in anything Rapa will paste.

## 6. Validation per chapter (all of it, before delivery - no assumed correctness)

1. `npx tsc --noEmit` -> 0; `npx vitest run` -> 0 failures (coverage, format, enrichment,
   answer-consistency, option-balance, font tests included).
2. Audits against the chapter text: sentence word-overlap, question-number match,
   example match, answer-key match; every flagged line explained or fixed.
3. Facts script: every number in the enrichment recomputed; every checked answer's stored
   answer accepted by its own `check`.
4. Browser, from a production build, page data mocked from the lesson files: the student
   click-through (all lessons, 1280 px dark and 390 px light - every reveal, every typed
   answer, every laboratory worked) and the reviewer "Open everything" pass, with zero
   console errors and zero sideways scrolling.
5. **Print**: every lesson printed via the browser's PDF engine with everything opened;
   pages inspected - no torn figure, no overlap, no near-empty page.
6. Installer: single `.mjs` on a named base commit, NEW/REPLACE per file, accept-hashes
   for every known prior state, refuses unknown local changes, idempotent, tested from
   clean checkouts (plain, prior-installer, CRLF, local-change, --dry, --force); the
   installed tree re-validated with real tsc + vitest + build runs.
7. What was NOT validated is stated in the delivery note (sign-in and live-DB paths,
   human review), every time.

## 7. Review and serving (unchanged)

- Everything ships `draft`; drafts are visible only to `LESSON_PREVIEW_EMAILS` reviewers.
- The release gate in PROJECT_STATE decides serving: content complete / learning
  experience complete / independently validated, with its P0/P1 blockers. AI-written
  content is never labelled human-approved. The expert panel must learn to read lesson
  files (open item) before any promotion.
- The pilot rule per class: chapter 1 of the class is delivered alone first; Rapa judges
  it in the app; the remaining chapters follow at that standard.

## 8. Copyright and repository hygiene (standing)

- NCERT PDFs and extracted chapter text never reach a public branch. `knowledge/source_pdfs/`
  stays gitignored; snapshot branches carrying sources are never pushed to a public repo.
- Exercise questions necessarily follow NCERT's wording; NCERT permission (or replacement
  content) is a P0 blocker before any commercial use. A provenance record per adapted item.
- The repository stays **private**; outside reviewers get collaborator access or a
  `git archive` zip of `main` (which contains no PDFs).

## 9. Order of work and per-class notes

| Class | Book (current series) | State today | Work |
|---|---|---|---|
| 6 | Ganita Prakash (fegp) | concepts seeded, no rich lessons | full build, ~10 chapters; backward links to Maths Mela 5 |
| 7 | Ganita Prakash 7 | concepts seeded; claims thin (D16/D17) | full build from PDFs; re-extraction of claims rides along |
| 8 | (current edition) | concepts seeded; claims thin | full build from PDFs |
| 9 | Ganita Manjari I + II | Part I extracted, Part II missing | obtain Part II PDFs first; full build |
| 10 | jemh | all 43 lessons exist (format 2/3) | enrichment + laboratories for chapters 2-14 (~589 problems); D22 migration |
| 11 | (current edition) | concepts + spans good | full build |
| 12 | (current edition) | concepts + spans good | full build |

Within a class: chapters in book order, chapter 1 as the pilot. Estimated honestly: a
chapter at this standard is roughly a Class-10-Chapter-1-sized effort the first time and
shrinks with reuse; do not promise faster.

## 10. Definition of done (per chapter)

Every box ticked, in the delivery note, with numbers:
inventory items; lessons; worked examples; exercise parts (and how many checked);
notes; thinking questions; links; real-world cards (and fields); laboratories;
tests passed (counts); browser checks (counts, widths, themes); print pages checked;
facts recomputed; what was not validated; open findings (D-items) raised.
