import { getState, replaceState, resetAll, setState, subscribe, type State } from '../store'
import { api, ApiError, detect, getBackend, setBackend, type ClassInfo, type ClassSettings, type Me, type RosterEntry } from './client'

// Keeps the browser state and the school's server in step for a signed-in student,
// and loads a signed-in teacher's classes. Local-first: labs never wait on the network.

const OWNER = 'aiu-owner' // which signed-in student this browser's saved progress belongs to
const DIRTY = 'aiu-dirty' // local changes not yet saved to the server

const ls = {
  get: (k: string) => { try { return localStorage.getItem(k) } catch { return null } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* ignore */ } },
  del: (k: string) => { try { localStorage.removeItem(k) } catch { /* ignore */ } },
}

let unsub: (() => void) | null = null
let timer: ReturnType<typeof setTimeout> | null = null
let applying = false
let poll: ReturnType<typeof setInterval> | null = null

export async function startBackend() {
  const online = await detect()
  if (!online) return setBackend({ status: 'demo' })
  const config = await api<NonNullable<ReturnType<typeof getBackend>['config']>>('/api/config').catch(() => null)
  setBackend({ status: 'online', config })
  await refreshMe(true)
  const err = new URLSearchParams(location.search).get('signin_error')
  if (err) {
    sessionStorage.setItem('aiu-signin-error', err)
    history.replaceState(null, '', location.pathname + location.hash)
  }
  poll ??= setInterval(() => void refreshMe(false), 60_000)
  addEventListener('online', () => void flush())
}

async function refreshMe(first: boolean) {
  let me: Me
  try {
    me = await api<Me>('/api/me')
  } catch {
    return
  }
  setBackend({ me })
  const u = me.user
  if (!u) {
    // Signed out on the server (or deleted by the teacher): don't keep their progress on a shared device.
    if (ls.get(OWNER)) {
      ls.del(OWNER)
      ls.del(DIRTY)
      resetAll()
    }
    stopSync()
    return
  }
  if (u.kind === 'teacher') {
    applying = true
    setState(() => ({ role: 'teacher', name: u.name.split(' ')[0] }))
    applying = false
    if (first) await loadClasses()
    return
  }
  if (!('class' in me)) return
  if (first) await loadProgress(u.id, u.name)
  applying = true
  setState((s) => ({
    role: 'student',
    name: u.name,
    toggles: { ...s.toggles, ...(me.class.settings as unknown as Record<string, boolean>) },
    nudge: me.nudge ?? s.nudge ?? null,
  }))
  applying = false
  startSync()
}

async function loadProgress(id: string, name: string) {
  const sameOwner = ls.get(OWNER) === id
  const dirty = sameOwner && ls.get(DIRTY) === '1'
  const r = await api<{ state: Partial<State> | null }>('/api/progress').catch(() => null)
  applying = true
  if (r?.state && !dirty) {
    replaceState({ ...r.state, role: 'student', name, toggles: getState().toggles })
  } else if (!sameOwner && ls.get(OWNER)) {
    // A different student used this browser before: start clean.
    replaceState({ role: 'student', name })
  } else if (!r?.state) {
    // First sign-in: keep anything they did in demo mode on this device and upload it.
    ls.set(DIRTY, '1')
  }
  applying = false
  ls.set(OWNER, id)
  if (ls.get(DIRTY) === '1') void flush()
}

function startSync() {
  if (unsub) return
  unsub = subscribe(() => {
    if (applying) return
    ls.set(DIRTY, '1')
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => void flush(), 1500)
  })
  addEventListener('pagehide', () => void flush()) // keepalive lets the save finish as the tab closes
}

function stopSync() {
  unsub?.()
  unsub = null
}

export async function flush() {
  const u = getBackend().me?.user
  if (!u || u.kind !== 'student' || ls.get(DIRTY) !== '1') return
  const body = JSON.stringify({ state: getState() })
  try {
    await fetch(`${import.meta.env.VITE_API_URL ?? ''}/api/progress`, { method: 'PUT', credentials: 'include', keepalive: body.length < 60_000, headers: { 'content-type': 'application/json' }, body })
      .then((r) => { if (!r.ok) throw new ApiError(r.status, 'save failed') })
    ls.set(DIRTY, '0')
  } catch {
    /* stays dirty; retried on the next change or when back online */
  }
}

export async function joinClass(code: string, name: string, comeback?: string) {
  await api('/api/join', { method: 'POST', body: { code, name, comeback: comeback || undefined } })
  await refreshMe(true)
}

export async function devTeacherLogin() {
  await api('/api/dev/teacher', { method: 'POST', body: { name: 'Test Teacher', email: 'teacher@example.ie' } })
  await refreshMe(true)
}

export async function signOut() {
  await flush()
  await api('/api/logout', { method: 'POST', body: {} }).catch(() => null)
  ls.del(OWNER)
  ls.del(DIRTY)
  stopSync()
  setBackend({ me: { user: null }, classes: [], activeClass: null })
  resetAll()
  location.hash = 'welcome'
}

export async function seenNudge() {
  if (getBackend().me?.user?.kind === 'student') await api('/api/nudge/seen', { method: 'POST', body: {} }).catch(() => null)
}

// ---------- teacher ----------
const ACTIVE = 'aiu-active-class'
export async function loadClasses() {
  const r = await api<{ classes: ClassInfo[] }>('/api/classes').catch(() => ({ classes: [] as ClassInfo[] }))
  const saved = ls.get(ACTIVE)
  const active = r.classes.find((c) => c.id === saved)?.id ?? r.classes[0]?.id ?? null
  setBackend({ classes: r.classes, activeClass: active })
  syncTogglesFromClass()
}
export function setActiveClass(id: string) {
  ls.set(ACTIVE, id)
  setBackend({ activeClass: id })
  syncTogglesFromClass()
}
function syncTogglesFromClass() {
  const b = getBackend()
  const c = b.classes.find((x) => x.id === b.activeClass)
  if (c) setState((s) => ({ toggles: { ...s.toggles, ...(c.settings as unknown as Record<string, boolean>) } }))
}
export async function createClass(name: string) {
  const r = await api<{ class: ClassInfo }>('/api/classes', { method: 'POST', body: { name } })
  await loadClasses()
  setActiveClass(r.class.id)
  return r.class
}
export async function updateClassSettings(id: string, settings: Partial<ClassSettings>) {
  const r = await api<{ class: ClassInfo }>(`/api/classes/${id}`, { method: 'PATCH', body: { settings } })
  setBackend({ classes: getBackend().classes.map((c) => (c.id === id ? { ...c, ...r.class } : c)) })
  syncTogglesFromClass()
}
export const getRoster = (id: string) => api<{ students: RosterEntry[] }>(`/api/classes/${id}/students`).then((r) => r.students)
export const nudgeStudent = (classId: string, sid: string, text: string) => api(`/api/classes/${classId}/students/${sid}/nudge`, { method: 'POST', body: { text } })
export const removeStudent = (classId: string, sid: string) => api(`/api/classes/${classId}/students/${sid}`, { method: 'DELETE' })
export const exportStudentUrl = (classId: string, sid: string) => `/api/classes/${classId}/students/${sid}/export`
export const getAiLog = (id: string) => api<{ log: import('./client').AiLogRow[] }>(`/api/classes/${id}/ai-log`).then((r) => r.log)

// ---------- AI gateway ----------
export type LiveAnswer = { reply: string; flags: string[]; redacted: boolean; remaining: number | null; source: string }
export const askLive = (feature: string, prompt: string) => api<LiveAnswer>('/api/ai/ask', { method: 'POST', body: { feature, prompt }, timeout: 45_000 })
