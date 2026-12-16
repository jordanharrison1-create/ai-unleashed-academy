# AI Unleashed Academy: build brief

A short handover so anyone (or any Claude Code session) can pick this up.

## What this is
An interactive AI learning portal for Irish secondary schools, starting with Transition Year. It follows on from the AI Unleashed TY workshop and also works standalone. Pilot: 3 to 5 schools from January 2027. Spec: the step 1 concept doc ("AI Unleashed Learning Portal: concept", Claude Doc in the project).

Two promises drive every decision:
- **Students:** it should feel like doing real AI, not reading about it. Polish and interactivity over breadth.
- **Teachers:** no AI expertise and no prep. A cover teacher can run any lesson from one screen.

## What's built (prototype v2, Dec 2026)

v2 is a premium redesign after Jordan's feedback that v1 was too basic: new logo, navy/gold/cream design, a motion system, two new labs and a much deeper teacher view.
| Area | Where | Notes |
|---|---|---|
| Welcome + role choice | `src/views/Welcome.tsx` | Demo class code UNL-4821 |
| Student dashboard | `src/views/StudentHome.tsx` | Levels, XP, 8 badges, module map 0 to 10 |
| Module 0 Launch | `src/views/Launch.tsx` | The 5 workshop skills, ends in a Workshop Passport |
| Module 2 Build a Brain | `src/views/BuildABrain.tsx`, `src/ai/knn.ts` | On-device classifier: draw mode + webcam mode, "what the brain sees" PCA map, garbage-data mission |
| Module 3 Be the Language Model | `src/views/LanguageModel.tsx`, `src/ai/bigram.ts` | Learn / Play / Build / Reflect. Next-word prediction game, then a real trainable bigram model with a temperature dial |
| Module 5 Hallucination Hunt | `src/views/HallucinationHunt.tsx` | Newgrange answer with 3 planted errors, Find-Check-Judge-Cite-Reference, Harvard builder |
| Modules hub | `src/views/Modules.tsx` | All 11 Fundamentals |
| Module 4 Prompt Gym | `src/views/PromptGym.tsx`, `src/ai/gateway.ts` | Goal / Return Format / Warnings / Context Dump coach, live pillar bars, 4 challenges |
| AI or Real? daily | `src/views/AiOrReal.tsx` | Text rounds (public-domain Irish writing vs AI), 5 a day, leaderboard |
| €200 business project | `src/views/Business.tsx` | Idea spinner, budget + break-even, brand/logo maker, 4-part website prompt, pitch timer + teleprompter |
| AI Pulse (sample drop) | `src/views/Pulse.tsx` | Explainer, "so what", 5-min starter, quiz |
| Teacher dashboard | `src/views/Teacher.tsx` | Live student row + 24 sample students, class skill radar, engagement chart, misconceptions, nudges, safety toggles, 12-week scheme of work with curriculum alignment, AI activity log, portfolio summary with reflections |
| Cover mode | `src/views/Teacher.tsx`, `src/data/lessons.ts` | Full-screen lesson, timer, teacher script, arrow keys |

All content is plain data in `src/data/` so it can move to a CMS later.

## Non-negotiable rules
- **No student accounts on outside AI tools.** Ireland's digital age of consent is 16 and many TY students are 15. Every AI call goes through `src/ai/gateway.ts`.
- **Gateway**: `server/gateway.ts` strips personal data, screens unsafe prompts (self-harm goes to Childline and Text About It without calling the model), applies a teen-safe system prompt, caps daily use and logs every exchange for the teacher. The prompt coach itself still scores on the device (`src/ai/gateway.ts`).
- **Camera/video never leaves the device.**
- Minimum student data: first name, class, progress. Sign-in via school Google/Microsoft accounts.
- Every sample/demo value is labelled as such in the UI. Don't invent testimonials or results.

## Brand and motion
From the 2026 AI Unleashed logo (engraved brain, gold arc and bolt). Navy `#0e1e2e`, gold gradient `#f0d08e → #c8963e → #9a6a24`, cream `#f6f1ea`. Display serif Fraunces, body Manrope, wordmark Montserrat. Logo marks in `src/assets/` (light version for navy, dark for cream).

Motion lives in `src/components/ui.tsx`: `NeuralField` (gold neural network canvas that reacts to the pointer), `Reveal` (scroll-in), `CountUp`, `Tilt` (3D card tilt with sheen), `Typewriter` (streamed AI answers), `Ring` (animated progress), medal minting. All of it respects `prefers-reduced-motion`.

Every lab follows Learn → Do → Reflect; reflections save to the student's TY portfolio.

## Run it
```
npm install
npm run build && DEV_LOGIN=1 npm start   # full app with server on :8787
npm run dev:server & npm run dev          # hot reload, Vite proxies /api and /auth
npm run build:preview                     # dist-preview/index.html, single file, demo mode (for the artifact)
npm test                                  # server tests (node:test)
npm run typecheck                         # app and server
```
Without a server (the preview), the portal runs in demo mode exactly as before. Setup for Google, Microsoft, hosting and the AI key: `docs/BACKEND_SETUP.md`.

## Backend (step 3, built 16 Dec 2026)
- `server/` is plain Node 22 (type stripping, no build step), `node:sqlite`, one dependency (`@anthropic-ai/sdk`). One container (`Dockerfile`, `render.yaml` for Render Frankfurt) serves the app, API, sign-in and gateway.
- Sign-in: Google and Microsoft OpenID Connect (code + PKCE) for teachers (allowlist `TEACHER_EMAILS`) and students (with a class code). Students can also join with class code + first name, and get a comeback code for other devices. Session cookie `aiu_sid`.
- Front end: `src/api/client.ts` (detects the server, otherwise demo mode) and `src/api/sync.ts` (local-first progress sync with a dirty flag, shared-device safety via `aiu-owner`, teacher classes, nudges, live AI). Teacher dashboard uses the real roster when signed in (`views/TeacherLive.tsx`: class bar, students and data with export/delete, live AI activity with flags); otherwise the sample class.
- Students can no longer open `#teacher` or `#class-setup`. PWA: `public/manifest.webmanifest`, `public/sw.js`, icons.

## Next
1. Jordan: domain, hosting, Google and Microsoft app registrations, AI key (docs/BACKEND_SETUP.md). DPA/DPIA and privacy notice.
2. Postgres instead of SQLite if more than one server is needed (all queries live in `server/`).
3. Build a Brain: swap pixel features for MobileNet embeddings (TensorFlow.js, self-hosted weights).
4. AI or Real?: licensed image and voice rounds.
5. Remaining Fundamentals modules (1, 3, 5, 7, 8, 9, 10), real AI Pulse workflow (Claude drafts, Jordan approves).
6. PDF portfolio export + certificate, school pack, principal's guide, teacher onboarding.


## v3 (15 Dec 2026): TY deck style and more gaming
- The look now follows the TY workshop deck: lilac paper with purple, blue and lime corner blobs; heavy black italic caps headings (Montserrat 900 italic) with lime highlighter blocks; pastel colour-coded cards; neon-purple "screen" cards; handwritten notes (Caveat). The new brain logo stays.
- Gaming: rank titles per level (src/components/game.tsx RANKS), level-up screen with confetti, daily streak flame in the top bar, four daily quests plus a loot chest, a weekly TY League with tiers, and combo multipliers in AI or Real?.
- Media: VideoSlot and ImageSlot components (src/components/ui.tsx). VIDEOS in src/data/content.ts holds the title, length and filming brief for each slot. Add `src` to play a real file. Shot list: /mnt/project-files/academy-prototype/shot-list.md.

## v4 (15 Dec 2026): imagery and living animation
- src/components/scenes.tsx: LabScene (a neon laptop in the deck's style whose screen plays a looping mini-demo for each lab: network firing, next-word bars, prompt parts filling, magnifier finding the false line, AI stamp, €200 chart, news waves, class heatmap) and Robot ("Spark", the Academy's guide; it blinks, bobs and waves). Pure SVG + CSS, and it respects reduced motion.
- Scenes sit in every lab header and on the lab cards. Spark appears on the welcome page, the dashboard and the level-up screen. The welcome hero has orbiting skill chips and a tools marquee.
- Phones: the top nav is replaced by a bottom tab bar under 720px.

## v5 to v8 (15 Dec 2026, overnight research and build)
Research and the prioritised roadmap: Claude Doc "AI Unleashed Academy: improvement research and roadmap" (https://claude.ai/artifact/WHXTYj74WMX6WB4EXvKfMZ).
- New labs: Module 1 AI Uncovered (`views/WhatIsAi.tsx`), Module 7 Bias Detective (`views/BiasDetective.tsx`), Module 8 Future Me (`views/FutureMe.tsx`, energy estimates are 2025 studies, labelled rough), Module 10 AI Use Log (`views/AiLog.tsx`, SEC rules, Harvard-style references and a declaration). Module 9 App Studio (`views/BuildWithAi.tsx`) means all 11 modules now have a lab.
- Accessibility (`components/settings.tsx`): read-aloud (en-IE voice when present), text size, Lexend font, high contrast, animations off. Stored in state.settings.
- Game: school-day streaks with one free freeze a week (`streak()` in store.ts), XP today, co-op Class Quest, seasonal EventBanner, Spark first-run Tour (all in `components/game.tsx`).
- Pages: Portfolio (printable), Glossary with Irish terms flagged as drafts to check on téarma.ie, Families (parent pack and staff starter, printable, linked from the footer and teacher dashboard).
- Teacher: framework coverage matrix (UNESCO, EU-OECD, PISA 2029), new labs in the heatmap, cover lessons for every new lab (`data/lessons.ts`).

## v11 to v17 (15 Dec 2026, late evening: deepen what's there)
- Spark Studio (`components/game.tsx` SparkStudio, `scenes.tsx` SPARK_COLOURS/SPARK_GEAR): colours and gear unlock by level, chosen on the Portfolio page; the level-up screen announces unlocks.
- Accessibility: skip link, focus moves to the new page on navigation, per-page document titles, aria-current in nav.
- AI Pulse archive (`PULSE_ARCHIVE`): December to March sample drops (voice clones, AI companions, data centres, exam season).
- Certificate in AI Fundamentals (`components/certificate.tsx`), printable on its own, unlocked by finishing all 11 modules.
- Class setup (`views/ClassSetup.tsx`): class code, dated term plan that skips the usual mid-term and Easter breaks, printable join poster.
- Deeper labs: Hallucination Hunt has three case files; AI or Real? has 13 rounds; Prompt Gym adds CV and Irish oral challenges plus a keyword-stuffing guard; Be the Language Model can swap its training data (incl. a biased set); the €200 project gains a "Test it" customer-conversation step (now 6 steps).
- Teacher: TY assessment rubric with evidence-suggested levels. Dashboard: daily recall question (`components/recall.tsx`).

## v18 to v26 (15 Dec 2026, 23:00 onwards)
- Confidence check-ins (start on the dashboard, end on the portfolio) feed a Pilot Impact panel on the teacher page (sample class blended with the live student).
- Modules page rebuilt as three chapters with animated lab cards, a progress ring and a next-step button. Welcome showcase has 8 lab cards.
- Phones: the dashboard's labs grid is a swipeable rail (`.lab-rail`).
- Launch module deepened: source triage (trust / check further / skip) before the research quiz, an upgrade-a-weak-prompt step after the prompt match, and a live logo builder for the image skill that shows why "no text in the image" matters.
- Families page: third tab, a one-page Principal's brief (what the school gets, what it asks, risks handled, three steps to start).
- Teacher: tap a student's name for a side panel with progress, a suggested next step and a buddy who has finished the lab they're stuck on. Future Me and App Studio added to the progress table (ACTIVITIES). Scheme of work now covers all 11 modules over 12 weeks, with the €200 project as a parallel strand in weeks 6 to 11.
- AI or Real?: voice-clone scam call simulator ("Is it really Mam?"), done key `aor:scam`, +30 XP.

## v27 to v39 (15 to 16 Dec 2026, 23:20 to midnight)
- AI Pulse: an anonymous class poll in every drop (`poll` field on each drop, vote kept in localStorage `aiu-poll-<id>`). The December drop links to the scam call sim.
- Teacher: "Before your first lesson" onboarding checklist (localStorage `aiu-teacher-start`). The student side panel opens the matching cover lesson. Cover lessons added for Module 6 (`aor`) and Module 8 (`future`), so every module now has one.
- €200 project: a what-if sales slider with a break-even chart, a remove button on budget items, and a live website preview beside the builder prompt.
- Expo wall (`#expo`, views/Expo.tsx): every team's pitch card, €300 of pretend money in €100 chunks, and an investment leaderboard. Done key `expo:invest`.
- Portfolio: a "Wrapped"-style 7-slide story (components/wrapped.tsx), built only from the student's own progress.
- Final boss (`#boss`, views/Boss.tsx): 12 timed questions across all modules, 3 hearts, combos, a relaxed no-timer mode, and the Boss Slayer medal (`boss:win`, +150 XP). The Modules page has a project chapter (P1, Expo, Boss). Up next on the dashboard points to the boss, then the Expo, once every lab is done.
- Quizzes: `mixOrder(n, key)` in ui.tsx gives a stable shuffled option order (Launch, Pulse, daily recall). The Boss shuffles per run.
- The Principal's brief is reachable from the welcome page without signing in. PageHead back links are role-aware.

## v40 to v44 (16 Dec 2026, just after midnight)
- Glossary: primary source, Harvard referencing, token, break-even point, safe word.
- Teacher: an exit ticket wall of lab reflections (sample plus the live student), filtered by lab, with thin or confused answers flagged.
- If a teacher nudges the live student, a banner appears on that student's dashboard (`state.nudge`).
- Reflections: sentence-starter chips above every reflection box.
- Certificate: a "with distinction" line for students who beat the final boss.
- Type-check with `npx tsc --noEmit -p tsconfig.app.json`. The root tsconfig only holds references, so `tsc -p .` checks nothing.
