# Backend setup: what Jordan needs to do

The code for accounts, class codes, saved progress, the live teacher dashboard and the school-safe AI gateway is built and tested. To switch it on for real schools, it needs four things that only you can create, because they sit in your name.

| # | What | Why | Time | Cost |
|---|------|-----|------|------|
| 1 | A web address, e.g. `academy.aiunleashedireland.com` | Google and Microsoft only send sign-ins back to an address you register | 10 min | Free (subdomain of your site) |
| 2 | Hosting in the EU | Runs the app and keeps student data in the EU | 20 min | Small monthly fee (Render "Starter" plus a 1 GB disk; check render.com/pricing) |
| 3 | Google sign-in app | "Sign in with Google" for teachers and students | 15 min | Free |
| 4 | Microsoft sign-in app | "Sign in with Microsoft" for teachers and students | 15 min | Free |
| 5 | Anthropic API key (optional at first) | Live AI answers in Prompt Gym | 5 min | Pay per use, capped per student per day |

Everything works without step 5: the AI switch stays off and labs use their built-in examples.

## 1 and 2. Hosting (Render, Frankfurt)

1. Make a free account at render.com and connect GitHub.
2. New > Blueprint > pick `ai-unleashed-academy`. It reads `render.yaml`: Docker, Frankfurt, a 1 GB disk for the database.
3. When it asks for settings, fill in:
   - `PUBLIC_URL`: `https://academy.aiunleashedireland.com`
   - `TEACHER_EMAILS`: the pilot teachers' school emails, comma separated (only they can sign in as teachers)
   - the Google, Microsoft and Anthropic values from the steps below (you can add them later under Environment)
4. Settings > Custom Domains > add `academy.aiunleashedireland.com`. Render shows a CNAME record; add it wherever your domain's DNS lives (Wix: Domains > Manage DNS Records). HTTPS is automatic.

Any host that runs a Docker container with a persistent disk in the EU works (Fly.io, Railway, Hetzner). The `Dockerfile` is all they need.

## 3. Google sign-in

1. Go to console.cloud.google.com, sign in with the AI Unleashed Google account, create a project called "AI Unleashed Academy".
2. APIs & Services > OAuth consent screen: User type **External**, app name "AI Unleashed Academy", your support email, add `aiunleashedireland.com` as an authorised domain. Scopes: `openid`, `email`, `profile` only (these are non-sensitive, so no Google review is needed). Publish the app.
3. APIs & Services > Credentials > Create credentials > OAuth client ID > Web application.
   - Authorised redirect URI: `https://academy.aiunleashedireland.com/auth/google/callback`
4. Copy the Client ID and Client secret into `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` on Render.

Schools on Google Workspace for Education: the school's IT admin may need to allow the app under Admin console > Security > API controls > App access control (search for the client ID, mark it Trusted). Worth sending them the client ID before the first lesson.

## 4. Microsoft sign-in

1. Go to entra.microsoft.com (any Microsoft 365 or free Azure account) > App registrations > New registration.
   - Name: "AI Unleashed Academy"
   - Supported account types: **Accounts in any organizational directory (multitenant)**
   - Redirect URI: Web, `https://academy.aiunleashedireland.com/auth/microsoft/callback`
2. Certificates & secrets > New client secret (24 months). Copy the **Value** straight away.
3. Copy the Application (client) ID into `MS_CLIENT_ID` and the secret value into `MS_CLIENT_SECRET`.
4. Optional but recommended: Branding & properties > add the publisher domain, so schools see a verified name.

**Teachers with Hotmail or Outlook.com addresses** (personal Microsoft accounts): in the app registration, open Manifest and set `"requestedAccessTokenVersion": 2` (under `api`), save, then Authentication > Supported account types > **Accounts in any organizational directory and personal Microsoft accounts**. On Render set `MS_TENANT` to `common`. Personal accounts are let in only for addresses listed exactly in `TEACHER_EMAILS`; students are always asked to use a school account or the class code.

Many Irish schools' Microsoft 365 tenants block users from consenting to new apps. The school's IT admin approves it once at: Entra admin centre > Enterprise applications > AI Unleashed Academy > Permissions > Grant admin consent. Give each pilot school this step in their welcome pack.

## 5. Live AI (Anthropic)

1. console.anthropic.com > create an organisation for AI Unleashed > Billing: add a card and set a monthly spend limit.
2. API keys > create a key named "academy". Put it in `ANTHROPIC_API_KEY` on Render.
3. Optional: `AI_MODEL` picks the model. The default is `claude-haiku-5-5` (Jordan's choice for the pilot: fast and cheapest); `claude-sonnet-5-5` or `claude-opus-5-5` give richer answers at higher cost. `AI_DAILY_LIMIT` caps answers per student per day (default 30).
4. Teachers then switch on **Live AI answers** in Safety controls for their class.

## School Gemini and Copilot (free to run)

Schools that already license Gemini (Google Workspace for Education) or Microsoft 365 Copilot Chat can use them alongside the built-in AI. There's nothing to set up on our side. A teacher switches on **Open in school Gemini** or **Open in school Copilot** in Safety controls, and only if the school lets students use that tool. In Prompt Gym, students then copy their prompt, open the tool signed in with their school account, paste the answer back, and judge it. The answer and their reflection go into their AI Use Log, so the teacher can see them.

No other website can run a school's Gemini or Copilot licence, and their chat pages can't be embedded, so this hand-off is the way to use them. Both are off by default for every class.

Teachers can also switch on **Open in ChatGPT** separately. It's off by default and shows the teacher a warning when switched on: ChatGPT runs on students' own personal accounts, which the school can't see or manage, and OpenAI's terms require users to be 13 or over, with a parent or guardian's permission under 18. The school's own AI policy and parental consent apply.

## All settings

| Variable | Needed | What it does |
|---|---|---|
| `PUBLIC_URL` | Yes | The portal's address, used for sign-in redirects and secure cookies |
| `DATABASE_PATH` | Set by Docker | SQLite file on the persistent disk (`/data/academy.db`) |
| `TEACHER_EMAILS` | Recommended | Comma-separated list of who may sign in as a teacher |
| `TEACHER_DOMAINS` | Optional | Or allow whole school domains, e.g. `myschool.ie` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | For Google sign-in | From step 3 |
| `MS_CLIENT_ID`, `MS_CLIENT_SECRET` | For Microsoft sign-in | From step 4 |
| `MS_TENANT` | Optional | Defaults to `organizations` (any school or work account). Set `common` to also let listed teachers use personal Hotmail/Outlook accounts |
| `ANTHROPIC_API_KEY` | For live AI | From step 5 |
| `AI_MODEL`, `AI_DAILY_LIMIT` | Optional | Model and per-student daily cap |
| `DEV_LOGIN` | Never in production | `1` adds a test teacher sign-in for local development |

## Running it locally

```
npm install
npm run build
DEV_LOGIN=1 npm start          # http://localhost:8787, with "Test sign-in" for teachers
npm test                       # server tests
```

For front-end work with hot reload, run `npm run dev:server` and `npm run dev` side by side (Vite proxies `/api` and `/auth`).

## What the server does

- **Students** join with a class code and first name, or their school Google or Microsoft account plus the code. Only a first name is stored; school account ids are stored as a salted hash, never the email. Each student gets a six-character comeback code to carry on from another device.
- **Teachers** sign in with Google or Microsoft (limited by `TEACHER_EMAILS`), create classes, see live progress, nudge students, switch features on or off per class, and see every live AI exchange with safety flags.
- **Progress** saves on the device first and syncs to the server a moment later, so labs never wait for the network and nothing is lost on patchy Wi-Fi.
- **AI gateway** (`server/gateway.ts`): strips emails, phone numbers, Eircodes, PPSNs, addresses and the student's own name; blocks explicit and dangerous requests; answers self-harm messages with Childline and Text About It without ever calling the AI, and flags them to the teacher; teen-safe system prompt; per-student daily cap; full log for the teacher.
- **GDPR**: teachers can export (access request) or delete (erasure) any student. Each class is deleted automatically on 30 September after its school year. Sessions are HttpOnly cookies; mutations need JSON (blocks cross-site form attacks); join attempts are rate limited.

## Still to decide before January (not code)

- Data Processing Agreement with each pilot school (the school is the data controller; AI Unleashed is the processor). A short DPIA for the live AI feature. Both are standard templates; a solicitor or the school's management body can supply one.
- Privacy notice for students and parents (plain English, linked from the welcome page).
- Whether live AI is on for the pilot at all, and which model (cost versus quality).
