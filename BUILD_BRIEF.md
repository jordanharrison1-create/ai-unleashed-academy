# AI Unleashed Academy: build brief

A short handover so anyone (or any Claude Code session) can pick this up.

## What this is
An interactive AI learning portal for Irish secondary schools, starting with Transition Year. It follows on from the AI Unleashed TY workshop and also works standalone. Pilot: 3 to 5 schools from January 2027. Spec: the step 1 concept doc ("AI Unleashed Learning Portal: concept", Claude Doc in the project).

Two promises drive every decision:
- **Students:** it should feel like doing real AI, not reading about it. Polish and interactivity over breadth.
- **Teachers:** no AI expertise and no prep. A cover teacher can run any lesson from one screen.

## What's built (prototype v1, Dec 2026)
| Area | Where | Notes |
|---|---|---|
| Welcome + role choice | `src/views/Welcome.tsx` | Demo class code UNL-4821 |
| Student dashboard | `src/views/StudentHome.tsx` | Levels, XP, 8 badges, module map 0 to 10 |
| Module 0 Launch | `src/views/Launch.tsx` | The 5 workshop skills, ends in a Workshop Passport |
| Module 2 Build a Brain | `src/views/BuildABrain.tsx`, `src/ai/knn.ts` | On-device classifier: draw mode + webcam mode, "what the brain sees" PCA map, garbage-data mission |
| Module 4 Prompt Gym | `src/views/PromptGym.tsx`, `src/ai/gateway.ts` | Goal / Return Format / Warnings / Context Dump coach, live pillar bars, 4 challenges |
| AI or Real? daily | `src/views/AiOrReal.tsx` | Text rounds (public-domain Irish writing vs AI), 5 a day, leaderboard |
| €200 business project | `src/views/Business.tsx` | Idea spinner, budget + break-even, brand/logo maker, 4-part website prompt, pitch timer + teleprompter |
| AI Pulse (sample drop) | `src/views/Pulse.tsx` | Explainer, "so what", 5-min starter, quiz |
| Teacher dashboard | `src/views/Teacher.tsx` | Live student row + 24 sample students, nudges, safety toggles, AI activity log, portfolio summary |
| Cover mode | `src/views/Teacher.tsx`, `src/data/lessons.ts` | Full-screen lesson, timer, teacher script, arrow keys |

All content is plain data in `src/data/` so it can move to a CMS later.

## Non-negotiable rules
- **No student accounts on outside AI tools.** Ireland's digital age of consent is 16 and many TY students are 15. Every AI call goes through `src/ai/gateway.ts`.
- **Gateway** (to build for the pilot): our own EU-hosted endpoint that strips personal data, applies a teen-safe system prompt and filter, logs every exchange to the teacher view, then calls the model provider. Today it runs an offline rule-based coach.
- **Camera/video never leaves the device.**
- Minimum student data: first name, class, progress. Sign-in via school Google/Microsoft accounts.
- Every sample/demo value is labelled as such in the UI. Don't invent testimonials or results.

## Brand
Lilac `#efe8fd`/`#cdb9f7`, purple `#6b3fd1`, deep `#2a1552`, lime highlighter `#d8f65a`. Headings in Permanent Marker, body in Lexend. Robot mascot and brain+lightning logo are SVG in `src/components/ui.tsx`. Source: Nov 2026 TY workshop deck.

## Run it
```
npm install
npm run dev      # local dev server
npm run build    # dist/index.html, a single self-contained file
```
The single-file build (vite-plugin-singlefile) exists so the prototype can be previewed anywhere. For hosting, drop that plugin and deploy `dist/` normally (webcam needs a real https origin; it is blocked inside sandboxed previews).

## Next (step 3: pilot-ready)
1. Backend + auth: EU-hosted (e.g. Supabase EU or Firebase europe-west), school SSO, real class codes, replace `localStorage` in `src/store.ts`.
2. Live gateway for Prompt Gym (Claude via our endpoint), with teacher-visible logs.
3. Build a Brain: swap pixel features for MobileNet embeddings (TensorFlow.js, self-hosted weights).
4. AI or Real?: licensed image and voice rounds.
5. Remaining Fundamentals modules (1, 3, 5, 7, 8, 9, 10), real AI Pulse workflow (Claude drafts, Jordan approves).
6. PDF portfolio export + certificate, school pack, principal's guide, teacher onboarding.
