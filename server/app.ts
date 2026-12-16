import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize, resolve } from 'node:path'
import type { Config } from './config.ts'
import { purgeExpired, retainUntil, type Db } from './db.ts'
import { clientIp, HttpError, json, limiter, readJson, redirect, setCookie } from './http.ts'
import {
  cleanFirstName, createSession, endSession, finishSignIn, joinWithCode, newId, randomCode, requireStudent, requireTeacher,
  SESSION_COOKIE, startSignIn, whoami, type Provider, type Who,
} from './auth.ts'
import { aiEnabled, ask, type GatewayDeps } from './gateway.ts'

// gemini/copilot: "open in your school's AI" buttons. Off until the teacher confirms the school allows students to use them.
export const DEFAULT_SETTINGS = { coach: true, camera: true, leaderboard: true, liveAI: false, gemini: false, copilot: false, chatgpt: false }
type Settings = typeof DEFAULT_SETTINGS
const MAX_PROGRESS = 400_000

const parseSettings = (s: string): Settings => ({ ...DEFAULT_SETTINGS, ...(JSON.parse(s) as Partial<Settings>) })

/** Fields of the browser state the server never takes from a student: role and class toggles come from the server. */
function cleanProgress(state: unknown) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) throw new HttpError(400, 'Bad progress')
  const { role: _r, toggles: _t, nudge: _n, ...rest } = state as Record<string, unknown>
  return rest
}

export function buildApp(cfg: Config, db: Db, gatewayDeps?: Partial<GatewayDeps>) {
  const joinLimit = limiter(20, 10 * 60_000)
  const aiLimit = limiter(8, 60_000)
  const gw: GatewayDeps = { cfg, db, ...gatewayDeps }
  const secure = cfg.publicUrl.startsWith('https://')
  const sessionCookie = (sid: string) => setCookie(SESSION_COOKIE, sid, { maxAge: cfg.sessionDays * 86_400, secure })

  function ownClass(who: Who | null, classId: string) {
    const t = requireTeacher(who)
    const c = db.prepare('SELECT id, name, code, settings, retain_until FROM classes WHERE id = ? AND teacher_id = ?').get(classId, t.id) as
      | { id: string; name: string; code: string; settings: string; retain_until: string }
      | undefined
    if (!c) throw new HttpError(404, 'Class not found')
    return c
  }
  function ownStudent(who: Who | null, classId: string, sid: string) {
    ownClass(who, classId)
    const s = db.prepare('SELECT * FROM students WHERE id = ? AND class_id = ?').get(sid, classId) as ({ id: string } & Record<string, unknown>) | undefined
    if (!s) throw new HttpError(404, 'Student not found')
    return s
  }
  const classOut = (c: { id: string; name: string; code: string; settings: string; retain_until: string }) => ({
    id: c.id, name: c.name, code: `UNL-${c.code}`, settings: parseSettings(c.settings), retainUntil: c.retain_until,
  })

  async function api(req: IncomingMessage, res: ServerResponse, path: string, url: URL) {
    const m = req.method ?? 'GET'
    const who = whoami(db, req)
    const seg = path.split('/').filter(Boolean) // ['api', ...]

    if (path === '/api/health') return json(res, 200, { ok: true })
    if (path === '/api/config')
      return json(res, 200, { google: !!cfg.google, microsoft: !!cfg.microsoft, ai: aiEnabled(cfg), devLogin: cfg.devLogin })

    if (path === '/api/me') {
      if (!who) return json(res, 200, { user: null })
      if (who.kind === 'teacher') return json(res, 200, { user: who })
      db.prepare('UPDATE students SET last_seen = ? WHERE id = ?').run(Date.now(), who.id)
      const st = db.prepare('SELECT comeback, nudge FROM students WHERE id = ?').get(who.id) as { comeback: string; nudge: string | null }
      const c = db.prepare('SELECT name, settings FROM classes WHERE id = ?').get(who.classId) as { name: string; settings: string }
      return json(res, 200, { user: who, class: { name: c.name, settings: parseSettings(c.settings) }, comeback: st.comeback, nudge: st.nudge ? JSON.parse(st.nudge) : null })
    }

    if (path === '/api/join' && m === 'POST') {
      if (!joinLimit(clientIp(req))) throw new HttpError(429, 'Too many tries. Wait a few minutes.')
      const b = await readJson<{ code?: string; name?: string; comeback?: string }>(req)
      const r = joinWithCode(db, b.code, b.name, b.comeback)
      const sid = createSession(db, cfg, 'student', r.studentId)
      return json(res, 200, { ok: true, created: r.created }, { 'set-cookie': sessionCookie(sid) })
    }

    if (path === '/api/logout' && m === 'POST') {
      endSession(db, req)
      return json(res, 200, { ok: true }, { 'set-cookie': setCookie(SESSION_COOKIE, '', { maxAge: 0, secure }) })
    }

    if (path === '/api/dev/teacher' && m === 'POST') {
      if (!cfg.devLogin) throw new HttpError(404, 'Not found')
      const b = await readJson<{ name?: string; email?: string }>(req)
      const email = String(b.email ?? 'teacher@example.ie').toLowerCase()
      const ex = db.prepare("SELECT id FROM teachers WHERE provider = 'dev' AND sub = ?").get(email) as { id: string } | undefined
      const id = ex?.id ?? newId()
      if (!ex) db.prepare("INSERT INTO teachers (id, provider, sub, email, name, created_at) VALUES (?, 'dev', ?, ?, ?, ?)").run(id, email, email, String(b.name ?? 'Test Teacher'), Date.now())
      return json(res, 200, { ok: true }, { 'set-cookie': sessionCookie(createSession(db, cfg, 'teacher', id)) })
    }

    // ---- student progress ----
    if (path === '/api/progress') {
      const s = requireStudent(who)
      if (m === 'GET') {
        const r = db.prepare('SELECT progress, progress_at FROM students WHERE id = ?').get(s.id) as { progress: string | null; progress_at: number | null }
        return json(res, 200, { state: r.progress ? JSON.parse(r.progress) : null, at: r.progress_at })
      }
      if (m === 'PUT') {
        const b = await readJson<{ state?: unknown }>(req, MAX_PROGRESS + 10_000)
        const body = JSON.stringify(cleanProgress(b.state))
        if (body.length > MAX_PROGRESS) throw new HttpError(413, 'Progress too large')
        const at = Date.now()
        db.prepare('UPDATE students SET progress = ?, progress_at = ?, last_seen = ? WHERE id = ?').run(body, at, at, s.id)
        return json(res, 200, { ok: true, at })
      }
    }
    if (path === '/api/nudge/seen' && m === 'POST') {
      const s = requireStudent(who)
      db.prepare('UPDATE students SET nudge = NULL WHERE id = ?').run(s.id)
      return json(res, 200, { ok: true })
    }

    // ---- AI gateway ----
    if (path === '/api/ai/ask' && m === 'POST') {
      const s = requireStudent(who)
      if (!aiLimit(s.id)) throw new HttpError(429, 'Slow down a little. Try again in a minute.')
      const b = await readJson<{ feature?: string; prompt?: string }>(req)
      const c = db.prepare('SELECT settings FROM classes WHERE id = ?').get(s.classId) as { settings: string }
      const r = await ask(gw, { feature: String(b.feature ?? 'general'), prompt: String(b.prompt ?? ''), studentId: s.id, classId: s.classId, studentName: s.name, liveAllowed: parseSettings(c.settings).liveAI })
      return json(res, 200, r)
    }

    // ---- teacher: classes ----
    if (path === '/api/classes') {
      const t = requireTeacher(who)
      if (m === 'GET') {
        const rows = db.prepare('SELECT c.id, c.name, c.code, c.settings, c.retain_until, (SELECT COUNT(*) FROM students s WHERE s.class_id = c.id) AS n FROM classes c WHERE teacher_id = ? ORDER BY created_at').all(t.id) as (Parameters<typeof classOut>[0] & { n: number })[]
        return json(res, 200, { classes: rows.map((c) => ({ ...classOut(c), students: c.n })) })
      }
      if (m === 'POST') {
        const b = await readJson<{ name?: string }>(req)
        const name = String(b.name ?? '').trim().slice(0, 40) || 'My class'
        const id = newId()
        let code = randomCode(4)
        for (let i = 0; db.prepare('SELECT 1 FROM classes WHERE code = ?').get(code) && i < 20; i++) code = randomCode(i < 10 ? 4 : 5)
        db.prepare('INSERT INTO classes (id, teacher_id, name, code, settings, retain_until, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)').run(id, t.id, name, code, JSON.stringify(DEFAULT_SETTINGS), retainUntil(), Date.now())
        return json(res, 201, { class: classOut(ownClass(who, id)) })
      }
    }
    if (seg[0] === 'api' && seg[1] === 'classes' && seg[2]) {
      const classId = seg[2]
      if (seg.length === 3) {
        const c = ownClass(who, classId)
        if (m === 'PATCH') {
          const b = await readJson<{ name?: string; settings?: Partial<Settings> }>(req)
          const settings = { ...parseSettings(c.settings) }
          for (const k of Object.keys(DEFAULT_SETTINGS) as (keyof Settings)[]) if (typeof b.settings?.[k] === 'boolean') settings[k] = b.settings[k]!
          const name = b.name ? String(b.name).trim().slice(0, 40) : c.name
          db.prepare('UPDATE classes SET name = ?, settings = ? WHERE id = ?').run(name, JSON.stringify(settings), c.id)
          return json(res, 200, { class: classOut(ownClass(who, classId)) })
        }
        if (m === 'DELETE') {
          db.prepare('DELETE FROM classes WHERE id = ?').run(c.id)
          return json(res, 200, { ok: true })
        }
        return json(res, 200, { class: classOut(c) })
      }
      if (seg[3] === 'students' && seg.length === 4 && m === 'GET') {
        ownClass(who, classId)
        const rows = db.prepare('SELECT id, name, comeback, provider, progress, progress_at, last_seen, created_at FROM students WHERE class_id = ? ORDER BY name').all(classId) as Record<string, unknown>[]
        return json(res, 200, {
          students: rows.map((r) => ({ id: r.id, name: r.name, comeback: r.comeback, signIn: r.provider ?? 'code', lastSeen: r.last_seen, progressAt: r.progress_at, state: r.progress ? JSON.parse(String(r.progress)) : null })),
        })
      }
      if (seg[3] === 'ai-log' && m === 'GET') {
        ownClass(who, classId)
        const rows = db.prepare('SELECT l.id, l.feature, l.prompt, l.reply, l.flags, l.created_at, s.name FROM ai_log l LEFT JOIN students s ON s.id = l.student_id WHERE l.class_id = ? ORDER BY l.id DESC LIMIT 200').all(classId) as Record<string, unknown>[]
        return json(res, 200, { log: rows.map((r) => ({ ...r, flags: JSON.parse(String(r.flags)) })) })
      }
      if (seg[3] === 'students' && seg[4]) {
        const st = ownStudent(who, classId, seg[4])
        if (seg[5] === 'nudge' && m === 'POST') {
          const b = await readJson<{ text?: string }>(req)
          const text = String(b.text ?? '').trim().slice(0, 200)
          if (!text) throw new HttpError(400, 'Write a nudge')
          db.prepare('UPDATE students SET nudge = ? WHERE id = ?').run(JSON.stringify({ text, t: Date.now() }), st.id)
          return json(res, 200, { ok: true })
        }
        // GDPR: right of access (export) and right to erasure (delete), handled by the teacher for the school.
        if (seg[5] === 'export' && m === 'GET') {
          const log = db.prepare('SELECT feature, prompt, reply, flags, created_at FROM ai_log WHERE student_id = ?').all(st.id)
          const { sub_hash: _h, progress, ...rest } = st
          return json(res, 200, { exportedAt: new Date().toISOString(), student: rest, progress: progress ? JSON.parse(String(progress)) : null, aiLog: log }, { 'content-disposition': `attachment; filename="student-${st.id}.json"` })
        }
        if (seg.length === 5 && m === 'DELETE') {
          db.prepare('DELETE FROM students WHERE id = ?').run(st.id)
          db.prepare("DELETE FROM sessions WHERE kind = 'student' AND user_id = ?").run(st.id)
          return json(res, 200, { ok: true })
        }
        if (seg.length === 5 && m === 'PATCH') {
          const b = await readJson<{ name?: string }>(req)
          const name = cleanFirstName(b.name)
          if (!name) throw new HttpError(400, 'Name needed')
          db.prepare('UPDATE students SET name = ? WHERE id = ?').run(name, st.id)
          return json(res, 200, { ok: true })
        }
      }
    }
    throw new HttpError(404, 'Not found')
  }

  async function auth(req: IncomingMessage, res: ServerResponse, path: string, url: URL) {
    const [, , p, step] = path.split('/') as [string, string, Provider, string]
    if (p !== 'google' && p !== 'microsoft') throw new HttpError(404, 'Not found')
    const back = (msg: string) => redirect(res, `/?signin_error=${encodeURIComponent(msg)}#welcome`)
    try {
      if (step === 'start') {
        const as = url.searchParams.get('as') === 'student' ? 'student' : 'teacher'
        const to = startSignIn(db, cfg, p, as === 'student' ? { as, code: url.searchParams.get('code') ?? '' } : { as })
        return redirect(res, to)
      }
      if (step === 'callback') {
        if (url.searchParams.get('error')) return back('Sign-in was cancelled.')
        const r = await finishSignIn(db, cfg, p, url.searchParams.get('code') ?? '', url.searchParams.get('state') ?? '')
        const sid = createSession(db, cfg, r.kind, r.id)
        return redirect(res, r.kind === 'teacher' ? '/#teacher' : '/#home', { 'set-cookie': sessionCookie(sid) })
      }
    } catch (e) {
      return back(e instanceof HttpError ? e.message : 'Sign-in failed. Please try again.')
    }
    throw new HttpError(404, 'Not found')
  }

  const root = resolve(cfg.staticDir)
  const TYPES: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.json': 'application/json' }
  async function serveStatic(res: ServerResponse, path: string) {
    let file = normalize(join(root, decodeURIComponent(path)))
    if (!file.startsWith(root)) throw new HttpError(403, 'Forbidden')
    try {
      if ((await stat(file)).isDirectory()) file = join(file, 'index.html')
    } catch {
      // Clean addresses for static pages: /privacy serves privacy.html (Google and Microsoft sign-in link to it)
      const page = `${file}.html`
      file = extname(file) === '' && (await stat(page).then(() => true, () => false)) ? page : join(root, 'index.html')
    }
    try {
      const body = await readFile(file)
      const ext = extname(file)
      res.writeHead(200, { 'content-type': TYPES[ext] ?? 'application/octet-stream', 'cache-control': ext === '.html' || path.endsWith('sw.js') ? 'no-cache' : 'public, max-age=3600' })
      res.end(body)
    } catch {
      throw new HttpError(404, 'Build the front end first: npm run build')
    }
  }

  const server = createServer(async (req, res) => {
    res.setHeader('x-content-type-options', 'nosniff')
    res.setHeader('referrer-policy', 'strict-origin-when-cross-origin')
    res.setHeader('permissions-policy', 'camera=(self), microphone=(), geolocation=()')
    res.setHeader('content-security-policy', "frame-ancestors 'none'")
    if (secure) res.setHeader('strict-transport-security', 'max-age=31536000')
    const url = new URL(req.url ?? '/', 'http://x')
    const path = url.pathname
    try {
      if (path.startsWith('/api/')) return await api(req, res, path, url)
      if (path.startsWith('/auth/')) return await auth(req, res, path, url)
      return await serveStatic(res, path)
    } catch (e) {
      if (e instanceof HttpError) return json(res, e.status, { error: e.message })
      console.error(e)
      return json(res, 500, { error: 'Something went wrong' })
    }
  })

  // Daily clean-up of expired classes and sessions (GDPR storage limitation)
  purgeExpired(db)
  const timer = setInterval(() => purgeExpired(db), 6 * 3_600_000)
  timer.unref()
  return server
}
