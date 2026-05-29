# LearnOS UX/UI Expert Audit

## Product Verdict

LearnOS has the right core thesis: a learner uploads their own material, then gets a tutor, roadmap, quiz loop, and mastery memory. The current weakness is not the idea. It is the coherence of the experience. The app often looks like separate prototypes stitched together, so learners cannot easily tell what to do next, why the AI chose a lesson, or whether they are making real progress.

## Stakeholder Panel

- Student: needs quick start, low anxiety, clear next action, mobile usability, and explanations at the right level.
- Parent or sponsor: needs evidence that time spent is producing mastery, not only chat activity.
- Teacher or coach: needs visibility into weak concepts, misconception patterns, and whether uploaded material is actually covered.
- Exam candidate: needs exam-safe answers, question practice, revision scheduling, and confidence tracking.
- Accessibility reviewer: needs keyboard flow, readable contrast, dyslexia support, no broken symbols, and predictable navigation.
- EdTech product lead: needs a durable loop: diagnose, teach, practice, review, adapt.
- AI safety/reliability reviewer: needs source-grounding, hallucination boundaries, and clear separation between uploaded-material answers and general knowledge.

## Benchmark Lens

Large EdTech apps such as Physics Wallah win because they reduce ambiguity for learners. They package learning into tracks, daily plans, practice tests, revision loops, doubt solving, and visible outcomes. LearnOS should not copy their content model directly. Its advantage is personalization from the learner's own material. The benchmark lesson is: make the path obvious, make progress legible, and make practice unavoidable.

## Highest Priority Problems

- Fragmented visual system: login, onboarding, quiz, overview, and chat use different colors, radii, fonts, and interaction patterns.
- Broken copy and icons: encoded symbols and placeholder letters make the app feel unreliable.
- Weak first-run path: dashboard creates a course, but the next best action is not always explicit: upload, calibrate, generate roadmap, start lesson.
- Chat is too central: the tutor is useful, but an adaptive learning product needs a visible cycle around the chat.
- Progress is noisy: many metrics exist, but the learner needs one headline: what to do today, why, and what improves if they do it.
- Mobile issues: fixed grids and dense top bars risk overflow on phones.
- AI adaptation is hidden: diagnostic, gap, quiz, and study-plan agents exist, but the UI rarely shows the adaptive decision in learner-friendly language.

## Product Direction

LearnOS should become a "personal course cockpit", not just an AI chat with side pages.

The core loop should be:

1. Upload material.
2. Build learner profile and baseline.
3. Generate course roadmap.
4. Teach one concept.
5. Practice immediately.
6. Review weak concepts later.
7. Update today's plan.

Every major screen should show the next step in that loop.

## Concrete Solutions

- Create one shared app shell for project pages: same sidebar, top bar, mobile nav, and theme controls across chat, overview, roadmap, onboarding, and quiz.
- Replace generic stats with "Today" guidance: next concept, review count, recommended quiz, estimated time, and confidence.
- Add source confidence to AI answers: "from your material", "not found in uploads", or "general knowledge".
- Turn roadmap topics into actionable lesson cards with status: not started, learning, due, mastered.
- Add post-answer remediation in quiz: after each wrong answer, offer "review this concept now" and link directly back to a prefilled tutor prompt.
- Add teacher/sponsor mode later: export weak concepts, time spent, quiz trend, and material coverage.
- Use responsive layout primitives instead of page-specific fixed grids.
- Keep the design calm and operational: fewer oversized cards, more clear hierarchy, consistent tokens, no decorative clutter.

## Acceptance Criteria

- A new user can create a course, upload material, calibrate, and start the first lesson without guessing.
- On any project screen, the user can answer: "What should I do next?"
- The app works on a 390px-wide phone without horizontal scrolling.
- No mojibake or placeholder icon text is visible.
- The AI tutor states when it is using uploaded material versus general knowledge.
- Progress pages distinguish activity from mastery.
- Quiz results produce an immediate study action, not a dead-end score screen.
