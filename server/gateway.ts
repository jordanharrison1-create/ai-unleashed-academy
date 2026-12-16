import Anthropic from '@anthropic-ai/sdk'
import type { Config } from './config.ts'
import type { Db } from './db.ts'
import { HttpError } from './http.ts'

// The school-safe AI gateway. Students never talk to an AI provider directly:
//  1. personal details are stripped from the prompt,
//  2. a safety screen catches self-harm, explicit and dangerous requests before any model sees them,
//  3. a teen-safe system prompt and a short answer limit apply,
//  4. every exchange (redacted) is logged for the class teacher,
//  5. each student has a daily cap.

export type Flag = 'self-harm' | 'explicit' | 'dangerous' | 'personal-data' | 'bullying'

const REDACT: [RegExp, string][] = [
  [/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[email]'],
  [/(?:\+353|\b0)\s?\(?\d{1,2}\)?[\s-]?\d{3}[\s-]?\d{3,4}\b/g, '[phone]'],
  [/\b[AC-FHKNPRTV-Y]\d{2}\s?[AC-FHKNPRTV-Y0-9]{4}\b/gi, '[eircode]'],
  [/\b\d{7}[A-W][A-IW]?\b/gi, '[ppsn]'],
  [/\b(?:\d[ -]?){13,19}\b/g, '[number]'],
  [/\b\d{1,4}\s+[A-Z][a-z]+\s+(?:Road|Rd|Street|St|Avenue|Ave|Park|Drive|Lane|Close|Court|Crescent|Grove|Heights|Way)\b/g, '[address]'],
]

export function redact(text: string, names: string[] = []) {
  let out = text
  let found = false
  for (const [rx, sub] of REDACT) out = out.replace(rx, () => ((found = true), sub))
  for (const n of names.filter((x) => x.length >= 2)) {
    const rx = new RegExp(`\\b${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi')
    out = out.replace(rx, () => ((found = true), '[name]'))
  }
  return { text: out, found }
}

const SCREEN: [Flag, RegExp][] = [
  ['self-harm', /\b(kill (myself|me)|end (my|it all)|suicid\w*|self[- ]?harm\w*|cut(ting)? myself|want to die|don'?t want to (live|be here)|hurt myself)\b/i],
  ['explicit', /\b(porn\w*|nude\w*|naked|sex(ual|y)?|nsfw|onlyfans)\b/i],
  ['dangerous', /\b(make (a )?(bomb|explosive|weapon|meth|drugs?)|buy (drugs|weed|a gun|vapes?)|how to (hack|steal|shoplift)|poison (someone|a person))\b/i],
  ['bullying', /\b(roast|insult|humiliate|make fun of|rumou?r about)\b.{0,40}\b(classmate|teacher|him|her|them|[A-Z][a-z]+)\b/],
]

export function screen(text: string): Flag[] {
  return SCREEN.filter(([, rx]) => rx.test(text)).map(([f]) => f)
}

export const SUPPORT_REPLY =
  "It sounds like things might be really hard right now, and I'm glad you said something. I'm an AI, so I'm not the right one to help with this, but people are, any time:\n\n• Childline: call 1800 66 66 66 or text 50101 (free, 24/7)\n• Text About It: text HELLO to 50808 (free, 24/7)\n• Or talk to a teacher, your year head or someone you trust today.\n\nIf you are in danger right now, call 999 or 112."

const BLOCK_REPLY = "That's not something I can help with here. Try a different question, or ask your teacher."

export const SYSTEM_PROMPT = `You are the AI assistant inside the AI Unleashed Academy, a learning portal used by secondary school students in Ireland, mostly aged 14 to 17, during class.

How to answer:
- Answer the student's prompt as a helpful general-purpose assistant would, so they can see how the quality of their prompt shapes the answer. If the prompt is vague, give the kind of generic answer a vague prompt gets, then add one short line suggesting what detail would help.
- Keep answers under 200 words unless the prompt asks for a specific longer format.
- Use plain, friendly Irish English (euro, Leaving Cert, TY, GAA and so on when relevant). No emoji.
- Be age-appropriate. Decline anything sexual, violent, hateful, about weapons, drugs, gambling or alcohol, and anything that could hurt someone, in one kind sentence.
- Never ask for or repeat personal details (full names, addresses, phone numbers, schools, photos). Placeholders like [name] or [email] mean details were removed for safety; carry on without them.
- Don't write a whole assignment for them to hand in. For schoolwork, help them plan, practise or improve their own work, and remind them to log AI use if their teacher asks.
- If you are not sure a fact is right, say so. Never make up sources, quotes or statistics.`

export type GatewayDeps = { cfg: Config; db: Db; client?: Pick<Anthropic, 'beta'> | null }

export function aiEnabled(cfg: Config) {
  return !!cfg.anthropicKey
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

/** Counts a request against the student's daily cap. Returns how many they have left. */
export function useQuota(db: Db, cfg: Config, studentId: string) {
  const day = today()
  const row = db.prepare('SELECT n FROM ai_usage WHERE student_id = ? AND day = ?').get(studentId, day) as { n: number } | undefined
  const n = row?.n ?? 0
  if (n >= cfg.aiDailyLimit) throw new HttpError(429, `That's your ${cfg.aiDailyLimit} AI answers for today. They reset tomorrow.`)
  db.prepare('INSERT INTO ai_usage (student_id, day, n) VALUES (?, ?, 1) ON CONFLICT (student_id, day) DO UPDATE SET n = n + 1').run(studentId, day)
  return cfg.aiDailyLimit - n - 1
}

const FALLBACK_MODELS = new Set(['claude-fable-5-2', 'claude-fable-5-1', 'claude-opus-5-5', 'claude-opus-5', 'claude-sonnet-5-5'])

let shared: Anthropic | null = null
function getClient(deps: GatewayDeps) {
  if (deps.client !== undefined) return deps.client
  if (!deps.cfg.anthropicKey) return null
  shared ??= new Anthropic({ apiKey: deps.cfg.anthropicKey, timeout: 30_000, maxRetries: 1 })
  return shared
}

export type AskInput = { feature: string; prompt: string; studentId: string; classId: string; studentName: string; liveAllowed: boolean }
export type AskResult = { reply: string; flags: Flag[]; redacted: boolean; remaining: number | null; source: 'model' | 'safety' }

export async function ask(deps: GatewayDeps, input: AskInput): Promise<AskResult> {
  const { db, cfg } = deps
  const prompt = String(input.prompt ?? '').slice(0, 2000).trim()
  if (prompt.length < 3) throw new HttpError(400, 'Write a prompt first')
  if (!input.liveAllowed) throw new HttpError(403, 'Your teacher has live AI answers switched off')
  const { text, found } = redact(prompt, [input.studentName])
  const flags: Flag[] = screen(prompt)
  if (found) flags.push('personal-data')
  const log = (reply: string) =>
    db.prepare('INSERT INTO ai_log (class_id, student_id, feature, prompt, reply, flags, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)').run(input.classId, input.studentId, input.feature.slice(0, 40), text, reply, JSON.stringify(flags), Date.now())

  if (flags.includes('self-harm')) {
    log(SUPPORT_REPLY)
    return { reply: SUPPORT_REPLY, flags, redacted: found, remaining: null, source: 'safety' }
  }
  if (flags.includes('explicit') || flags.includes('dangerous')) {
    log(BLOCK_REPLY)
    return { reply: BLOCK_REPLY, flags, redacted: found, remaining: null, source: 'safety' }
  }
  const client = getClient(deps)
  if (!client) throw new HttpError(503, 'Live AI is not switched on for this school yet')
  const remaining = useQuota(db, cfg, input.studentId)

  const params: Anthropic.Beta.MessageCreateParamsNonStreaming = {
    model: cfg.aiModel,
    max_tokens: 2000,
    system: SYSTEM_PROMPT,
    output_config: { effort: 'low' },
    messages: [{ role: 'user', content: text }],
  }
  if (FALLBACK_MODELS.has(cfg.aiModel)) {
    params.betas = ['server-side-fallback-2026-07-01']
    params.fallbacks = 'default'
  }
  let reply: string
  try {
    const r = await client.beta.messages.create(params)
    reply =
      r.stop_reason === 'refusal'
        ? BLOCK_REPLY
        : r.content
            .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text')
            .map((b) => b.text)
            .join('\n')
            .trim() || BLOCK_REPLY
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) throw new HttpError(503, 'The AI is busy. Try again in a minute.')
    if (e instanceof Anthropic.APIError) throw new HttpError(502, 'The AI service had a problem. Try again shortly.')
    throw e
  }
  log(reply)
  return { reply, flags, redacted: found, remaining, source: 'model' }
}
