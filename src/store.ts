import { useSyncExternalStore } from 'react'

// State lives in the browser (localStorage) so every lab works offline and in previews.
// When the portal runs with its server (server/), src/api/sync.ts mirrors a signed-in
// student's state to the school's account, so it follows them across devices.

export type Role = 'student' | 'teacher'

export type BusinessState = {
  idea: string
  customer: string
  budget: { id: string; label: string; amount: number }[]
  price: number
  unitCost: number
  name: string
  tagline: string
  palette: number
  shape: number
  pitch: { hook: string; problem: string; solution: string; ask: string }
  survey?: { a: string[]; notes: string[] }
}

export type State = {
  role: Role | null
  name: string
  xp: number
  badges: string[]
  done: Record<string, boolean>
  streakDays: string[]
  aiOrReal: { day: string; answers: Record<string, boolean> }
  business: BusinessState
  toggles: Record<string, boolean>
  log: { t: number; who: string; text: string }[]
  reflections: Record<string, string>
  xpDay: { day: string; xp: number }
  seenLvl: number
  aiLog: AiLogEntry[]
  settings: Settings
  freezeWeek: string
  spark: { colour: string; gear: string }
  confidence?: { start?: number[]; end?: number[] }
  nudge?: { text: string; t: number } | null
}

export type AiLogEntry = { id: number; date: string; tool: string; purpose: string; task: string; prompt: string; output: string; changes: string }
export type Settings = { size: number; font: 'default' | 'lexend'; contrast: boolean; motion: boolean }

const KEY = 'aiu-academy-v2'

export const defaultBusiness: BusinessState = {
  idea: '',
  customer: '',
  budget: [
    { id: 'stock', label: 'Materials and stock', amount: 90 },
    { id: 'brand', label: 'Printing, stickers and packaging', amount: 40 },
    { id: 'promo', label: 'Promotion (posters, a stall)', amount: 30 },
    { id: 'spare', label: 'Emergency fund', amount: 20 },
  ],
  price: 6,
  unitCost: 2.5,
  name: '',
  tagline: '',
  palette: 0,
  shape: 0,
  pitch: { hook: '', problem: '', solution: '', ask: '' },
}

const initial: State = {
  role: null,
  name: '',
  xp: 0,
  badges: [],
  done: {},
  streakDays: [],
  aiOrReal: { day: '', answers: {} },
  business: defaultBusiness,
  toggles: { coach: true, camera: true, liveAI: false, leaderboard: true, gemini: true, copilot: true, chatgpt: false },
  log: [],
  reflections: {},
  xpDay: { day: '', xp: 0 },
  seenLvl: 0,
  aiLog: [],
  settings: { size: 100, font: 'default', contrast: false, motion: true },
  spark: { colour: 'lilac', gear: 'none' },
  freezeWeek: '',
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...initial, ...JSON.parse(raw) }
  } catch {
    /* storage can be unavailable in sandboxed previews */
  }
  return initial
}

let state: State = load()
const subs = new Set<() => void>()

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* ignore */
  }
}

export function setState(fn: (s: State) => Partial<State>) {
  state = { ...state, ...fn(state) }
  save()
  subs.forEach((f) => f())
}

export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb)
      return () => subs.delete(cb)
    },
    () => sel(state),
  )
}

export const getState = () => state

/** Listen to every state change (used by the backend sync). */
export function subscribe(fn: () => void) {
  subs.add(fn)
  return () => subs.delete(fn)
}

/** A full state from a partial one (e.g. a student's saved progress on the teacher's roster). */
export const withDefaults = (p: Partial<State> | null | undefined): State => ({ ...initial, ...(p ?? {}) })

/** Replace the whole state, e.g. with progress loaded from the school's server. */
export function replaceState(next: Partial<State>) {
  state = { ...initial, ...next }
  save()
  subs.forEach((f) => f())
}

export function today() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// ---- toasts (XP pops, badge unlocks) ----
export type Toast = { id: number; kind: 'xp' | 'badge'; text: string }
let toasts: Toast[] = []
const toastSubs = new Set<() => void>()
export function useToasts() {
  return useSyncExternalStore(
    (cb) => {
      toastSubs.add(cb)
      return () => toastSubs.delete(cb)
    },
    () => toasts,
  )
}
function pushToast(t: Omit<Toast, 'id'>) {
  const id = Date.now() + Math.random()
  toasts = [...toasts, { ...t, id }]
  toastSubs.forEach((f) => f())
  setTimeout(() => {
    toasts = toasts.filter((x) => x.id !== id)
    toastSubs.forEach((f) => f())
  }, 3200)
}

export function logActivity(text: string) {
  setState((s) => ({ log: [{ t: Date.now(), who: s.name || 'You', text }, ...s.log].slice(0, 60) }))
}

/** Mark a step complete once and award XP for it. Returns true the first time. */
export function complete(stepId: string, xp: number, note?: string) {
  if (state.done[stepId]) return false
  const day = today()
  setState((s) => ({
    done: { ...s.done, [stepId]: true },
    xp: s.xp + xp,
    xpDay: stepId.startsWith('quest:') ? s.xpDay : { day, xp: (s.xpDay?.day === day ? s.xpDay.xp : 0) + xp },
    streakDays: s.streakDays.includes(day) ? s.streakDays : [...s.streakDays, day],
  }))
  pushToast({ kind: 'xp', text: `+${xp} XP${note ? ` · ${note}` : ''}` })
  if (note) logActivity(note)
  return true
}

export function award(badgeId: string, label: string) {
  if (state.badges.includes(badgeId)) return
  setState((s) => ({ badges: [...s.badges, badgeId] }))
  pushToast({ kind: 'badge', text: `Badge unlocked: ${label}` })
  logActivity(`Earned the ${label} badge`)
}

export function level(xp: number) {
  const lvl = Math.floor(xp / 250) + 1
  return { lvl, into: xp % 250, need: 250 }
}

export function resetAll() {
  state = initial
  save()
  subs.forEach((f) => f())
}

export function saveReflection(id: string, text: string, xp = 30) {
  setState((s) => ({ reflections: { ...s.reflections, [id]: text } }))
  complete(`reflect:${id}`, xp, 'Saved a reflection to the TY portfolio')
}

/**
 * School-day streak: counts consecutive school days (Mon to Fri) with XP. Weekends never break it,
 * and one missed school day per week is covered by a free streak freeze. Today doesn't count against you until it's over.
 */
export function streak(days: string[]) {
  const set = new Set(days)
  const key = (x: Date) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
  const week = (x: Date) => {
    const t = new Date(x)
    t.setDate(t.getDate() - ((t.getDay() + 6) % 7))
    return key(t)
  }
  const d = new Date()
  const frozen = new Set<string>()
  let n = 0
  let first = true
  for (let guard = 0; guard < 400; guard++) {
    const wd = d.getDay()
    if (wd !== 0 && wd !== 6) {
      if (set.has(key(d))) n++
      else if (first) {
        /* today not done yet: no penalty */
      } else if (n > 0 && !frozen.has(week(d))) frozen.add(week(d))
      else break
    }
    first = false
    d.setDate(d.getDate() - 1)
  }
  return n
}

export function xpToday(s: State) {
  return s.xpDay?.day === today() ? s.xpDay.xp : 0
}
