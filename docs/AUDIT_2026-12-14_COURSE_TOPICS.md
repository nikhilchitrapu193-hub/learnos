# Audit 2026-12-14: are the genome's topics really in the textbook chapters?

Run while turning `/learn` into the common NCERT course. Scope: mathematics, Classes 6-12,
458 concepts. Method, results and what was done about them.

## Method

1. For every concept in `knowledge/extracted/class*/mathematics/*.json`, the chapter's own
   source markdown (`knowledge/source_markdown/...`) was searched for each word of the
   concept name (stop words dropped, simple stemming, case ignored).
2. The verbatim span was searched in the same file after stripping markdown marks and
   collapsing white space.
3. The spans stored in the live database were compared with the committed extraction
   JSON, chapter by chapter, by hash (first exact, then ignoring case, spacing and
   punctuation).
4. For Classes 7-9 every flagged name was then judged by hand against the word counts.
   A concept is held back when its distinctive term does not occur in the chapter at
   all, or when the chapter's whole concept set contradicts the chapter (see below).

## Results

| Class | Concepts | Every name word found | Span found verbatim | Topic pages with a readable passage (span of 40+ characters, live DB) |
|---|---|---|---|---|
| 6 | 81 | 77 | 75 | 53 |
| 7 | 58 | 44 | 50 | 4 |
| 8 | 59 | 37 | 47 | 25 |
| 9 | 38 | 32 | 22 | 5 |
| 10 | 52 | 45 | 37 | 8 |
| 11 | 112 | 107 | 107 | 103 |
| 12 | 58 | 55 | 57 | 51 |

- Classes 6, 11 and 12 (extracted by the pipeline with the markdown on disk) are sound.
  Their flagged names are naming choices (for example a misconception node), not missing content.
- Class 10: the flagged names are the concepts already marked `deleted_rationalised`
  plus wording differences ("consistent" for "Consistency"). Nothing held back.
- Classes 7, 8 and 9 (extracted in chat, drift D5): 43 concepts name something the
  chapter does not contain.
- Live DB versus repo: spans differ in 42 of 88 chapters exactly, and still in 32 of 88
  after ignoring case, spacing and punctuation. Examples from the live DB:
  `MATH-C9CH02-004` and `-005` both carry the span "Linear Polynomials 2.1 Introdu";
  `MATH-C10CH05-003` carries "nique to find the sum of the first n terms of an AP".
  All 458 claims are `unreviewed`; none has a page number.

## Held back from students (43)

Zero occurrences of the distinctive term in the chapter text:

- Class 7 (12): `C7CH1-004` Roman Numerals; `C7CH4-001` Variable (the chapter says
  "letter-numbers"); `C7CH4-004` Substitution; `C7CH6-001` Divisibility; `C7CH6-002`
  Greatest Common Divisor; `C7CH6-003` Lowest Common Multiple; `C7CH11-002` Twin Primes;
  `C7CH11-003` Goldbach Conjecture; `C7CH12-003` Percentage; `C7CH13-004` Mode;
  `C7CH13-005` Scatter Plot; `C7CH15-002` Linear Pattern.
- Class 8 (25): `C8CH05-002` Algebraic Proof; `C8CH06-003` Factorisation; `C8CH07-003`
  Direct Proportion; `C8CH07-004` Inverse Proportion; `C8CH07-005` Unitary Method;
  `C8CH09-004` Converse of Pythagoras Theorem; `C8CH12-003` Box Plot; `C8CH12-004`
  Quartiles; `C8CH14-004` Surface Area of Cuboid; `C8CH14-005` Volume of Cuboid; and
  the whole concept set of four chapters whose content does not match the chapter:
  Chapter 8 "Fractions in Disguise" (about percentages; the genome lists linear
  equations, 4 concepts), Chapter 10 "Proportional Reasoning-2" (genome lists
  percentage, profit and loss, interest, 4), Chapter 11 "Exploring Some Geometric
  Themes" (genome lists tessellation and Euler's formula, 4), Chapter 13 "Algebra Play"
  (genome lists inequalities and simultaneous equations, 3).
- Class 9 (6): `C9CH01-003` Ordered Pair; `C9CH02-004` Zeroes of a Polynomial;
  `C9CH02-005` Factor Theorem; `C9CH03-005` Laws of Radicals; `C9CH07-003` Empirical
  Probability; `C9CH07-005` Probability of Complementary Events.

Kept although one generic word is missing: `C7CH6-004` Cryptarithmetic (text says
"cryptarithms"), `C7CH9-003` SSS Congruence Rule ("SSS" occurs 22 times),
`C8CH02-002` Laws of Exponents ("exponent" occurs 43 times).

## What was done

- The 43 ids are listed in `lib/learn-catalog.ts` (`HELD_BACK_IDS`). `/learn`, the topic
  API and the dashboard counts leave them out and say "being checked against the
  textbook". Nothing was deleted or changed in the genome tables.
- Recorded as drift D16 and D17 in `docs/PROJECT_STATE.md`.

## What fixes it properly

Re-extract Classes 7, 8 and 9 (and re-check 10) from the source markdown with the
pipeline (`.claude/skills/genome-pipeline/SKILL.md`), with claim spans of sentence
length, then re-seed and delete the ids from `HELD_BACK_IDS`. Class 9 also needs the
Part II textbook (Chapters 9 to 14), which is not on disk.

## Also found

- Class 9 source is "Ganita Manjari, Grade 9 (Part I)", first edition April 2026, 8
  chapters, all extracted. The older note "iemh109-112 missing" assumed the previous
  textbook and was wrong.
- Chapter titles for every class were read from the contents pages of the source PDFs
  and are now in `lib/learn-catalog.ts`.
