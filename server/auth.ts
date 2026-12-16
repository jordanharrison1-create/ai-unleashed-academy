import { createHash, randomBytes, randomUUID } from 'node:crypto'
import type { IncomingMessage } from 'node:http'
import type { Config } from './config.ts'
import { salt, type Db } from './db.ts'
import { cookies, HttpError } from './http.ts'

// Sign-in for the pilot:
//   Teachers: Google or Microsoft school account (OpenID Connect, authorisation code + PKCE).
//   Students: a class code plus first name, or their school Google/Microsoft account plus the class code.
// For students we store a first name only. Their account id is stored as a salted hash, never their email.

export const SESSION_COOKIE = 'aiu_sid'
export type Provider = 'google' | 'microsoft'
export type Who = { kind: 'teacher'; id: string; name: string; email: string | null } | { kind: 'student'; id: string; name: string; classId: string }

const b64url = (b: Buffer) => b.toString('base64url')
export const newId = () => randomUUID()

// ---------- sessions ----------
export function createSession(db: Db, cfg: Config, kind: 'teacher' | 'student', userId: string) {
  const id = b64url(randomBytes(32))
  db.prepare('INSERT INTO sessions (id, kind, user_id, expires_at) VALUES (?, ?, ?, ?)').run(id, kind, userId, Date.now() + cfg.sessionDays * 86_400_000)
  return id
}

export function endSession(db: Db, req: IncomingMessage) {
  const sid = cookies(req)[SESSION_COOKIE]
  if (sid) db.prepare('DELETE FROM sessions WHERE id = ?').run(sid)
}

export function whoami(db: Db, req: IncomingMessage): Who | null {
  const sid = cookies(req)[SESSION_COOKIE]
  if (!sid) return null
  const s = db.prepare('SELECT kind, user_id, expires_at FROM sessions WHERE id = ?').get(sid) as { kind: string; user_id: string; expires_at: number } | undefined
  if (!s || s.expires_at < Date.now()) return null
  if (s.kind === 'teacher') {
    const t = db.prepare('SELECT id, name, email FROM teachers WHERE id = ?').get(s.user_id) as { id: string; name: string; email: string | null } | undefined
    return t ? { kind: 'teacher', id: t.id, name: t.name, email: t.email } : null
  }
  const st = db.prepare('SELECT id, name, class_id FROM students WHERE id = ?').get(s.user_id) as { id: string; name: string; class_id: string } | undefined
  return st ? { kind: 'student', id: st.id, name: st.name, classId: st.class_id } : null
}

export function requireTeacher(who: Who | null) {
  if (!who || who.kind !== 'teacher') throw new HttpError(401, 'Teacher sign-in needed')
  return who
}
export function requireStudent(who: Who | null) {
  if (!who || who.kind !== 'student') throw new HttpError(401, 'Join a class first')
  return who
}

// ---------- names, codes ----------
/** First name only, tidy, no emails or numbers: data minimisation for under-18s. */
export function cleanFirstName(raw: unknown) {
  const s = String(raw ?? '').replace(/\S+@\S+/g, '').replace(/[^\p{L}\p{M}' -]/gu, '').trim().split(/\s+/)[0] ?? ''
  const n = s.slice(0, 20)
  return n ? n[0].toLocaleUpperCase('en-IE') + n.slice(1) : ''
}

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export function randomCode(len: number) {
  const b = randomBytes(len)
  return [...b].map((x) => CODE_ALPHABET[x % CODE_ALPHABET.length]).join('')
}
export const normaliseCode = (c: unknown) => String(c ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^UNL/, '')

export function findClassByCode(db: Db, code: unknown) {
  const c = normaliseCode(code)
  if (c.length < 4) return null
  return (db.prepare('SELECT id, name, settings FROM classes WHERE code = ?').get(c) as { id: string; name: string; settings: string } | undefined) ?? null
}

/** Code + first name. A returning student adds their comeback code to get the same record back on a new device. */
export function joinWithCode(db: Db, code: unknown, name: unknown, comeback?: unknown) {
  const cls = findClassByCode(db, code)
  if (!cls) throw new HttpError(404, "That class code doesn't match a class. Check it with your teacher.")
  const first = cleanFirstName(name)
  if (!first) throw new HttpError(400, 'Type your first name')
  const cb = String(comeback ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')
  if (cb) {
    const st = db.prepare('SELECT id, name FROM students WHERE class_id = ? AND comeback = ?').get(cls.id, cb) as { id: string; name: string } | undefined
    if (!st) throw new HttpError(404, "That comeback code isn't right. Your teacher can see it on the class page.")
    return { studentId: st.id, classId: cls.id, created: false }
  }
  const id = newId()
  db.prepare('INSERT INTO students (id, class_id, name, comeback, created_at) VALUES (?, ?, ?, ?, ?)').run(id, cls.id, first, randomCode(6), Date.now())
  return { studentId: id, classId: cls.id, created: true }
}

// ---------- OpenID Connect (Google, Microsoft) ----------
const ENDPOINTS = {
  google: { auth: 'https://accounts.google.com/o/oauth2/v2/auth', token: 'https://oauth2.googleapis.com/token' },
  microsoft: (tenant: string) => ({
    auth: `https://login.microsoftonline.com/${tenant}/oauth2/v2.0/authorize`,
    token: `https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`,
  }),
}

function providerCfg(cfg: Config, p: Provider) {
  if (p === 'google' && cfg.google) return { ...cfg.google, ...ENDPOINTS.google }
  if (p === 'microsoft' && cfg.microsoft) return { ...cfg.microsoft, ...ENDPOINTS.microsoft(cfg.microsoft.tenant) }
  throw new HttpError(404, `${p} sign-in isn't set up yet`)
}

export type Intent = { as: 'teacher' } | { as: 'student'; code: string }

export function startSignIn(db: Db, cfg: Config, p: Provider, intent: Intent) {
  const pc = providerCfg(cfg, p)
  if (intent.as === 'student' && !findClassByCode(db, intent.code)) throw new HttpError(404, "That class code doesn't match a class")
  const state = b64url(randomBytes(24))
  const verifier = b64url(randomBytes(32))
  const challenge = b64url(createHash('sha256').update(verifier).digest())
  db.prepare('INSERT INTO oauth_states (state, verifier, provider, intent, created_at) VALUES (?, ?, ?, ?, ?)').run(state, verifier, p, JSON.stringify(intent), Date.now())
  const q = new URLSearchParams({
    client_id: pc.clientId,
    redirect_uri: `${cfg.publicUrl}/auth/${p}/callback`,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    prompt: 'select_account',
  })
  return `${pc.auth}?${q}`
}

/** Tenant id Microsoft gives every personal account (consumers). */
export const PERSONAL_MS_TENANT = '9188040d-6c67-4c5b-b112-36a304b66dad'

export type Claims = { sub: string; oid?: string; tid?: string; email?: string; preferred_username?: string; email_verified?: boolean; name?: string; given_name?: string; hd?: string }

/**
 * The ID token comes straight from the provider's token endpoint over TLS, authenticated with our client secret,
 * so OpenID Connect Core 3.1.3.7 lets us read its claims without re-checking the signature.
 */
export function decodeIdToken(t: string): Claims {
  const part = t.split('.')[1]
  if (!part) throw new HttpError(502, 'Sign-in failed: no ID token')
  return JSON.parse(Buffer.from(part, 'base64url').toString('utf8'))
}

export async function finishSignIn(db: Db, cfg: Config, p: Provider, code: string, state: string, fetchImpl: typeof fetch = fetch) {
  const row = db.prepare('SELECT verifier, provider, intent, created_at FROM oauth_states WHERE state = ?').get(state) as
    | { verifier: string; provider: string; intent: string; created_at: number }
    | undefined
  db.prepare('DELETE FROM oauth_states WHERE state = ?').run(state)
  if (!row || row.provider !== p || Date.now() - row.created_at > 15 * 60_000) throw new HttpError(400, 'Sign-in expired. Please try again.')
  const pc = providerCfg(cfg, p)
  const r = await fetchImpl(pc.token, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: pc.clientId,
      client_secret: pc.clientSecret,
      code,
      code_verifier: row.verifier,
      grant_type: 'authorization_code',
      redirect_uri: `${cfg.publicUrl}/auth/${p}/callback`,
    }),
  })
  if (!r.ok) throw new HttpError(502, 'Sign-in failed at the provider')
  const tok = (await r.json()) as { id_token?: string }
  const c = decodeIdToken(tok.id_token ?? '')
  const intent = JSON.parse(row.intent) as Intent
  // Microsoft's stable id across apps is tid+oid; Google's is sub.
  const subject = p === 'microsoft' && c.oid ? `${c.tid}:${c.oid}` : c.sub
  const email = (c.email ?? c.preferred_username ?? '').toLowerCase() || null
  if (p === 'google' && c.email && c.email_verified === false) throw new HttpError(403, 'Verify your Google email first')
  // Personal Microsoft accounts (Hotmail, Outlook.com) all sign in under this one tenant id. Allowed for listed teachers
  // only: students must use a school account or the class code, so no child's personal account is linked to a class.
  const personalMs = p === 'microsoft' && c.tid === PERSONAL_MS_TENANT
  if (personalMs && intent.as !== 'teacher')
    throw new HttpError(403, 'Use your school Microsoft account, or join with your class code and first name.')
  if (personalMs && !(email && cfg.teacherEmails.includes(email)))
    throw new HttpError(403, "Personal Microsoft accounts work only for teachers on the pilot list. Ask AI Unleashed to add you.")

  if (intent.as === 'teacher') {
    if (!teacherAllowed(cfg, email)) throw new HttpError(403, "This account isn't on the pilot teacher list yet. Ask AI Unleashed to add you.")
    const existing = db.prepare('SELECT id FROM teachers WHERE provider = ? AND sub = ?').get(p, subject) as { id: string } | undefined
    const id = existing?.id ?? newId()
    if (existing) db.prepare('UPDATE teachers SET email = ?, name = ? WHERE id = ?').run(email, c.name ?? email ?? 'Teacher', id)
    else db.prepare('INSERT INTO teachers (id, provider, sub, email, name, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(id, p, subject, email, c.name ?? email ?? 'Teacher', Date.now())
    return { kind: 'teacher' as const, id }
  }
  const cls = findClassByCode(db, intent.code)
  if (!cls) throw new HttpError(404, 'That class no longer exists')
  const subHash = createHash('sha256').update(`${salt(db)}:${p}:${subject}`).digest('hex')
  const existing = db.prepare('SELECT id FROM students WHERE class_id = ? AND sub_hash = ?').get(cls.id, subHash) as { id: string } | undefined
  if (existing) return { kind: 'student' as const, id: existing.id }
  const id = newId()
  const first = cleanFirstName(c.given_name ?? c.name) || 'Student'
  db.prepare('INSERT INTO students (id, class_id, name, provider, sub_hash, comeback, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)').run(id, cls.id, first, p, subHash, randomCode(6), Date.now())
  return { kind: 'student' as const, id }
}

export function teacherAllowed(cfg: Config, email: string | null) {
  if (!cfg.teacherEmails.length && !cfg.teacherDomains.length) return true
  if (!email) return false
  return cfg.teacherEmails.includes(email) || cfg.teacherDomains.some((d) => email.endsWith(`@${d}`))
}
