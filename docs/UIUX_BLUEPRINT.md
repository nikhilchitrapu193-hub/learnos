# LearnOS UI/UX Blueprint — "The tutor that shows its work" (2026-07-07)

Design thesis: every interface must be able to answer "why?" one tap away.
Knewton died as an opaque black box; LearnOS's UI is the visible proof of the
provenance architecture. This blueprint covers every current surface and the
planned future ones. Implementation happens as its own phased build (see
Decision at bottom) so working pages are never redesigned blind.

## Design system (foundation, build first)
- Tokens over hex: extend globals.css CSS variables (--bg, --surface, --border,
  --text, --muted, --accent, --success, --warn, --danger) for dark/light/high-
  contrast. HARD RULE already learned: no hardcoded hex in pages (broke themes twice).
- Type: continue Geist; scale 12/14/16/20/24/32. Numbers (mastery %, streaks)
  in tabular-nums.
- Components to standardize (app/components/): Card, StatPill, ProgressRing,
  MasteryBar (0-1 prob -> band color), EvidenceChip, WhyPopover, EmptyState,
  Skeleton (exists), CommandPalette (exists).
- Motion: 150-200ms ease-out only; mastery changes animate the delta (+0.06)
  so learning feels visible.

## The signature component: WhyPopover (NEW — the moat made visible)
Anywhere a claim, definition, or mastery number appears, a small "why?" affordance
opens a panel showing: claim_text -> verbatim_span (quoted, styled as a excerpt)
-> source_document + section -> review_status badge (unreviewed/verified) ->
for mastery numbers: the prerequisite chain with edge tiers (EXPLICIT solid line,
CURRICULUM_INFERRED dashed, PEDAGOGICAL_HYPOTHESIS dotted) and whether the value
is evidence-locked. Data: concept_source_claims + concept_edges + genome_mastery.
This single component IS the positioning. Grades/rows without claims (g11/12
today) show an honest "provenance pending" badge — never fake certainty.

## Current surfaces — target state
- Dashboard: today-focused. Top: streak + exam-readiness ring + "next best
  action" card (from study planner). Below: due reviews (FSRS), active goals,
  recent projects. Kill any wall-of-cards layout; one primary action above the fold.
- Project overview: left rail (files, topics), center mastery summary, right
  activity. Topic rows get MasteryBar fed by genome_mastery when the topic
  resolves to a concept (now wired), else legacy confidence_score with a
  distinct "heuristic" style so the two are never conflated.
- Quiz: single-question focus view, progress dots, immediate feedback state with
  explanation + WhyPopover on the tested concept; wrong answers offer "add to
  review". End screen: per-concept mastery deltas (the BKT update made visible),
  not just score.
- Flashcards: existing FSRS flow; add mastery delta toast + WhyPopover.
- Goal pages (new/edit/detail): readiness ring computed from measured mastery
  (never projections — existing principle), plan timeline, share toggle.
- Parent share page: mastery bars + readiness with plain-language labels and
  WhyPopover — parents are the trust audience the thesis targets.
- Onboarding/age/consent (DPDP): keep single-column, one decision per screen,
  progress indicator; consent language at Class-6 reading level.
- Settings/providers/keys: group by provider with status pills (keyed/dormant),
  danger zone separated.
- Login/healthcheck: minimal; login gets the one-sentence positioning line.

## Future surfaces (planned workstreams -> their interfaces)
1. Mastery Map (genome UI): grade-scoped subgraph view; nodes colored by
   mastery band, locked nodes show a lock, misconception nodes render inverted
   (belief "does not hold it"); edge styles by tier. Click -> WhyPopover.
   Start as a per-chapter list+chain view, not a full force graph (readable > flashy).
2. Question Graph (Phase D): question detail shows concepts_tested chips ->
   each links into the Mastery Map; exam mode surfaces exam_weight badges.
3. Curiosity layer (researched, post-knowledge-validation): "Why does this
   matter?" ladder on concept pages, origin stories as expandable cultural-kind
   nodes — reuses WhyPopover chrome so curiosity content is also provenance-tagged.
4. Review/Forge console (internal): claim review queue (verify/reject spans),
   dedup merge UI, extraction density dashboard — the human 10% deserves a UI.

## Decision (stated per protocol)
Building all ~20 pages in the same session as the mastery engine would mean
redesigning screens unseen and unvalidatable here. Decision: this blueprint +
design tokens + WhyPopover and MasteryBar components are the next UI build
session's scope, executed in three passes: (1) tokens+components, (2) dashboard/
project/quiz, (3) goals/share/settings + Mastery Map v1. Each pass ships as
complete replacement files validated with real tsc/vitest.
