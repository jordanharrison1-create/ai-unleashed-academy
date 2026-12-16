import { test } from 'node:test'
import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
import { openDb, purgeExpired } from '../db.ts'
import { buildApp } from '../app.ts'
import { config } from '../config.ts'
import { finishSignIn, startSignIn } from '../auth.ts'
import { redact, screen } from '../gateway.ts'

function setup(over: Partial<typeof config> = {}, client?: unknown) {
  const cfg = { ...config, devLogin: true, staticDir: '/nonexistent', anthropicKey: client ? 'test' : '', ...over }
  const db = openDb(':memory:')
  const server = buildApp(cfg, db, client ? { client: client as never } : {})
  server.listen(0)
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  const agent = () => {
    let cookie = ''
    return async (path: string, init: { method?: string; body?: unknown } = {}) => {
      const r = await fetch(base + path, {
        method: init.method ?? 'GET',
        headers: { cookie, ...(init.body !== undefined ? { 'content-type': 'application/json' } : {}) },
        body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
        redirect: 'manual',
      })
      const sc = r.headers.get('set-cookie')
      if (sc) cookie = sc.split(';')[0]
      const text = await r.text()
      return { status: r.status, body: text ? JSON.parse(text) : null, headers: r.headers }
    }
  }
  return { cfg, db, server, agent, close: () => server.close() }
}

test('teacher creates a class, students join with the code, progress syncs to the roster', async () => {
  const s = setup()
  const teacher = s.agent()
  assert.equal((await teacher('/api/dev/teacher', { method: 'POST', body: { name: 'Ms Byrne', email: 'byrne@school.ie' } })).status, 200)
  const c = (await teacher('/api/classes', { method: 'POST', body: { name: 'TY Group A' } })).body.class
  assert.match(c.code, /^UNL-[A-Z2-9]{4}$/)
  assert.equal(c.settings.liveAI, false)
  assert.equal(c.settings.gemini, false, 'school AI hand-off is off until the teacher confirms the school allows it')

  const aoife = s.agent()
  assert.equal((await aoife('/api/join', { method: 'POST', body: { code: 'unl-xxxx', name: 'Aoife' } })).status, 404)
  assert.equal((await aoife('/api/join', { method: 'POST', body: { code: c.code.toLowerCase(), name: 'aoife murphy aoife@gmail.com' } })).status, 200)
  const me = (await aoife('/api/me')).body
  assert.equal(me.user.name, 'Aoife', 'only a first name is kept')
  assert.equal(me.class.name, 'TY Group A')
  assert.match(me.comeback, /^[A-Z2-9]{6}$/)

  const put = await aoife('/api/progress', { method: 'PUT', body: { state: { xp: 120, done: { 'gym:cv': true }, role: 'teacher', toggles: { liveAI: true } } } })
  assert.equal(put.status, 200)
  const got = (await aoife('/api/progress')).body.state
  assert.equal(got.xp, 120)
  assert.equal(got.role, undefined, 'a student cannot store a role')
  assert.equal(got.toggles, undefined)

  const roster = (await teacher(`/api/classes/${c.id}/students`)).body.students
  assert.equal(roster.length, 1)
  assert.equal(roster[0].state.xp, 120)

  // same student on a new device with the comeback code
  const laptop = s.agent()
  await laptop('/api/join', { method: 'POST', body: { code: c.code, name: 'Aoife', comeback: me.comeback } })
  assert.equal((await laptop('/api/progress')).body.state.xp, 120)
  assert.equal((await teacher(`/api/classes/${c.id}/students`)).body.students.length, 1)

  // nudge reaches the student, then clears
  await teacher(`/api/classes/${c.id}/students/${roster[0].id}/nudge`, { method: 'POST', body: { text: 'Try Prompt Gym next' } })
  assert.equal((await aoife('/api/me')).body.nudge.text, 'Try Prompt Gym next')
  await aoife('/api/nudge/seen', { method: 'POST', body: {} })
  assert.equal((await aoife('/api/me')).body.nudge, null)

  // settings
  const patched = (await teacher(`/api/classes/${c.id}`, { method: 'PATCH', body: { settings: { camera: false, bogus: true } } })).body.class
  assert.equal(patched.settings.camera, false)
  assert.equal(patched.settings.bogus, undefined)
  assert.equal((await aoife('/api/me')).body.class.settings.camera, false)

  // GDPR export then erasure
  const ex = await teacher(`/api/classes/${c.id}/students/${roster[0].id}/export`)
  assert.equal(ex.body.progress.xp, 120)
  assert.equal(ex.body.student.sub_hash, undefined)
  await teacher(`/api/classes/${c.id}/students/${roster[0].id}`, { method: 'DELETE' })
  assert.equal((await teacher(`/api/classes/${c.id}/students`)).body.students.length, 0)
  assert.equal((await aoife('/api/me')).body.user, null, 'deleted student is signed out')
  s.close()
})

test('teachers only see their own classes; students cannot use teacher routes', async () => {
  const s = setup()
  const a = s.agent()
  const b = s.agent()
  await a('/api/dev/teacher', { method: 'POST', body: { email: 'a@x.ie' } })
  await b('/api/dev/teacher', { method: 'POST', body: { email: 'b@x.ie' } })
  const c = (await a('/api/classes', { method: 'POST', body: { name: 'A' } })).body.class
  assert.equal((await b(`/api/classes/${c.id}/students`)).status, 404)
  assert.equal((await b('/api/classes')).body.classes.length, 0)
  const st = s.agent()
  await st('/api/join', { method: 'POST', body: { code: c.code, name: 'Cian' } })
  assert.equal((await st('/api/classes')).status, 401)
  assert.equal((await st(`/api/classes/${c.id}/students`)).status, 401)
  s.close()
})

test('mutations need JSON (blocks cross-site form posts) and dev login is off by default', async () => {
  const s = setup({ devLogin: false })
  const r = await fetch(`http://127.0.0.1:${(s.server.address() as AddressInfo).port}/api/join`, { method: 'POST', body: 'code=X&name=Y', headers: { 'content-type': 'application/x-www-form-urlencoded' } })
  assert.equal(r.status, 415)
  assert.equal((await s.agent()('/api/dev/teacher', { method: 'POST', body: {} })).status, 404)
  s.close()
})

test('Google sign-in: teacher allowlist, student keeps first name only and a hashed id', async () => {
  const s = setup({ google: { clientId: 'cid', clientSecret: 'sec' }, teacherEmails: ['ok@school.ie'], publicUrl: 'https://academy.test' })
  const idToken = (claims: object) => `x.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.y`
  const fakeFetch = (claims: object) => (async (_u: unknown, init?: RequestInit) => {
    const body = new URLSearchParams(String(init?.body))
    assert.equal(body.get('redirect_uri'), 'https://academy.test/auth/google/callback')
    assert.ok(body.get('code_verifier'))
    return new Response(JSON.stringify({ id_token: idToken(claims) }))
  }) as typeof fetch
  const stateOf = (url: string) => new URL(url).searchParams.get('state')!

  const u1 = startSignIn(s.db, s.cfg, 'google', { as: 'teacher' })
  assert.match(u1, /code_challenge_method=S256/)
  await assert.rejects(finishSignIn(s.db, s.cfg, 'google', 'c', stateOf(u1), fakeFetch({ sub: '1', email: 'nope@gmail.com', email_verified: true })), /pilot teacher list/)
  const u2 = startSignIn(s.db, s.cfg, 'google', { as: 'teacher' })
  const t = await finishSignIn(s.db, s.cfg, 'google', 'c', stateOf(u2), fakeFetch({ sub: '2', email: 'OK@school.ie', email_verified: true, name: 'Ms Ok' }))
  assert.equal(t.kind, 'teacher')
  // replaying a used state fails
  await assert.rejects(finishSignIn(s.db, s.cfg, 'google', 'c', stateOf(u2), fakeFetch({ sub: '2' })), /expired/)

  s.db.prepare("INSERT INTO classes (id, teacher_id, name, code, settings, retain_until, created_at) VALUES ('c1', ?, 'TY', 'ABCD', '{}', '2099-01-01', 0)").run(t.id)
  const u3 = startSignIn(s.db, s.cfg, 'google', { as: 'student', code: 'UNL-ABCD' })
  const st = await finishSignIn(s.db, s.cfg, 'google', 'c', stateOf(u3), fakeFetch({ sub: '99', email: 'kid@school.ie', given_name: 'niamh', name: 'Niamh Kelly' }))
  const row = s.db.prepare('SELECT * FROM students WHERE id = ?').get(st.id) as Record<string, unknown>
  assert.equal(row.name, 'Niamh')
  assert.ok(!JSON.stringify(row).includes('kid@school.ie'))
  assert.ok(!JSON.stringify(row).includes('"99"'))
  // signing in again finds the same student
  const u4 = startSignIn(s.db, s.cfg, 'google', { as: 'student', code: 'ABCD' })
  assert.equal((await finishSignIn(s.db, s.cfg, 'google', 'c', stateOf(u4), fakeFetch({ sub: '99', given_name: 'Niamh' }))).id, st.id)
  s.close()
})

test('gateway strips personal data and screens unsafe prompts before any model call', async () => {
  const r = redact('I am Aoife, email aoife@gmail.com, phone 087 123 4567, Eircode A65 F4E2, live at 12 Main Street', ['Aoife'])
  assert.equal(r.text, 'I am [name], email [email], phone [phone], Eircode [eircode], live at [address]')
  assert.deepEqual(screen('i want to kill myself'), ['self-harm'])
  assert.deepEqual(screen('plan a table quiz fundraiser'), [])

  let calls = 0
  const client = { beta: { messages: { create: async (p: { messages: { content: string }[]; system: string }) => {
    calls++
    assert.ok(!p.messages[0].content.includes('@'))
    assert.match(p.system, /Ireland/)
    return { stop_reason: 'end_turn', content: [{ type: 'text', text: 'Here are 5 ideas' }] }
  } } } }
  const s = setup({ aiDailyLimit: 2 }, client)
  const t = s.agent()
  await t('/api/dev/teacher', { method: 'POST', body: {} })
  const c = (await t('/api/classes', { method: 'POST', body: { name: 'A' } })).body.class
  const st = s.agent()
  await st('/api/join', { method: 'POST', body: { code: c.code, name: 'Sean' } })
  assert.equal((await st('/api/ai/ask', { method: 'POST', body: { prompt: 'give me fundraiser ideas' } })).status, 403, 'live AI is off until the teacher switches it on')
  await t(`/api/classes/${c.id}`, { method: 'PATCH', body: { settings: { liveAI: true } } })
  const ok = await st('/api/ai/ask', { method: 'POST', body: { feature: 'prompt-gym', prompt: 'give me fundraiser ideas, mail me at x@y.ie' } })
  assert.equal(ok.body.reply, 'Here are 5 ideas')
  assert.equal(ok.body.redacted, true)
  const sh = await st('/api/ai/ask', { method: 'POST', body: { prompt: 'i want to hurt myself' } })
  assert.match(sh.body.reply, /Childline/)
  assert.equal(calls, 1, 'self-harm prompt never reaches the model')
  await st('/api/ai/ask', { method: 'POST', body: { prompt: 'another question please' } })
  assert.equal((await st('/api/ai/ask', { method: 'POST', body: { prompt: 'and one more please' } })).status, 429, 'daily cap')
  const log = (await t(`/api/classes/${c.id}/ai-log`)).body.log
  assert.equal(log.length, 3)
  assert.ok(log.some((l: { flags: string[] }) => l.flags.includes('self-harm')))
  assert.ok(!JSON.stringify(log).includes('x@y.ie'))
  s.close()
})

test('expired classes are purged with their students', () => {
  const db = openDb(':memory:')
  db.prepare("INSERT INTO teachers (id, provider, sub, created_at) VALUES ('t', 'dev', 't', 0)").run()
  db.prepare("INSERT INTO classes (id, teacher_id, name, code, settings, retain_until, created_at) VALUES ('old', 't', 'x', 'OLD1', '{}', '2026-09-30', 0), ('new', 't', 'y', 'NEW1', '{}', '2027-09-30', 0)").run()
  db.prepare("INSERT INTO students (id, class_id, name, comeback, created_at) VALUES ('s', 'old', 'A', 'X', 0)").run()
  assert.equal(purgeExpired(db, new Date('2026-12-16')), 1)
  assert.equal((db.prepare('SELECT COUNT(*) AS n FROM students').get() as { n: number }).n, 0)
})

test('Microsoft personal accounts (Hotmail) work for listed teachers only, never for students', async () => {
  const s = setup({ microsoft: { clientId: 'cid', clientSecret: 'sec', tenant: 'common' }, teacherEmails: ['me@hotmail.com'], teacherDomains: ['school.ie'], publicUrl: 'https://academy.test' })
  const idToken = (claims: object) => `x.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.y`
  const ms = (claims: object) => (async () => new Response(JSON.stringify({ id_token: idToken(claims) }))) as typeof fetch
  const stateOf = (url: string) => new URL(url).searchParams.get('state')!
  const personal = '9188040d-6c67-4c5b-b112-36a304b66dad'

  const u1 = startSignIn(s.db, s.cfg, 'microsoft', { as: 'teacher' })
  assert.match(u1, /login\.microsoftonline\.com\/common\//)
  const t = await finishSignIn(s.db, s.cfg, 'microsoft', 'c', stateOf(u1), ms({ sub: 's', oid: 'o1', tid: personal, email: 'Me@Hotmail.com', name: 'Jordan' }))
  assert.equal(t.kind, 'teacher')
  // a personal account isn't let in through a school domain rule
  const u2 = startSignIn(s.db, s.cfg, 'microsoft', { as: 'teacher' })
  await assert.rejects(finishSignIn(s.db, s.cfg, 'microsoft', 'c', stateOf(u2), ms({ sub: 's', oid: 'o2', tid: personal, preferred_username: 'x@school.ie' })), /pilot list/)

  s.db.prepare("INSERT INTO classes (id, teacher_id, name, code, settings, retain_until, created_at) VALUES ('c1', ?, 'TY', 'ABCD', '{}', '2099-01-01', 0)").run(t.id)
  const u3 = startSignIn(s.db, s.cfg, 'microsoft', { as: 'student', code: 'ABCD' })
  await assert.rejects(finishSignIn(s.db, s.cfg, 'microsoft', 'c', stateOf(u3), ms({ sub: 's', oid: 'o3', tid: personal, given_name: 'Sam' })), /school Microsoft account/)
  // school accounts still work for students
  const u4 = startSignIn(s.db, s.cfg, 'microsoft', { as: 'student', code: 'ABCD' })
  assert.equal((await finishSignIn(s.db, s.cfg, 'microsoft', 'c', stateOf(u4), ms({ sub: 's', oid: 'o4', tid: 'school-tenant', given_name: 'Sam' }))).kind, 'student')
  s.close()
})
