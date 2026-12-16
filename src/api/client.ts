import { useSyncExternalStore } from 'react'

// One place that talks to the Academy server (server/). If there is no server, as in the
// single-file preview, everything stays in "demo" mode and the portal works offline.

export type ServerConfig = { google: boolean; microsoft: boolean; ai: boolean; devLogin: boolean }
export type ClassSettings = { coach: boolean; camera: boolean; leaderboard: boolean; liveAI: boolean; gemini: boolean; copilot: boolean; chatgpt: boolean }
export type Me =
  | { user: null }
  | { user: { kind: 'teacher'; id: string; name: string; email: string | null } }
  | { user: { kind: 'student'; id: string; name: string; classId: string }; class: { name: string; settings: ClassSettings }; comeback: string; nudge: { text: string; t: number } | null }
export type ClassInfo = { id: string; name: string; code: string; settings: ClassSettings; retainUntil: string; students?: number }
export type RosterEntry = { id: string; name: string; comeback: string; signIn: string; lastSeen: number | null; progressAt: number | null; state: Record<string, unknown> | null }
export type AiLogRow = { id: number; feature: string; prompt: string; reply: string; flags: string[]; created_at: number; name: string | null }

export type Backend = {
  status: 'checking' | 'demo' | 'online'
  config: ServerConfig | null
  me: Me | null
  classes: ClassInfo[]
  activeClass: string | null
}

let backend: Backend = { status: 'checking', config: null, me: null, classes: [], activeClass: null }
const subs = new Set<() => void>()
export function setBackend(p: Partial<Backend>) {
  backend = { ...backend, ...p }
  subs.forEach((f) => f())
}
export const getBackend = () => backend
export function useBackend<T>(sel: (b: Backend) => T): T {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb)
      return () => subs.delete(cb)
    },
    () => sel(backend),
  )
}

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

const BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? ''

export async function api<T>(path: string, init: { method?: string; body?: unknown; timeout?: number } = {}): Promise<T> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), init.timeout ?? 20_000)
  try {
    const r = await fetch(BASE + path, {
      method: init.method ?? 'GET',
      credentials: 'include',
      headers: init.body !== undefined ? { 'content-type': 'application/json' } : undefined,
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      signal: ctrl.signal,
    })
    const ct = r.headers.get('content-type') ?? ''
    const data = ct.includes('application/json') ? await r.json() : null
    if (!r.ok || data === null) throw new ApiError(r.status, (data as { error?: string } | null)?.error ?? 'The Academy server could not be reached')
    return data as T
  } catch (e) {
    if (e instanceof ApiError) throw e
    throw new ApiError(0, 'You seem to be offline. Your progress is safe on this device.')
  } finally {
    clearTimeout(timer)
  }
}

/** Is there a server behind this page? The preview has none, so this quietly falls back to demo mode. */
export async function detect(): Promise<boolean> {
  // The single-file preview build never has a server
  if (import.meta.env.MODE === 'preview' || (typeof location !== 'undefined' && location.protocol === 'file:')) return false
  try {
    const h = await api<{ ok: boolean }>('/api/health', { timeout: 2500 })
    return !!h.ok
  } catch {
    return false
  }
}

export const signInUrl = (provider: 'google' | 'microsoft', as: 'teacher' | 'student', code?: string) =>
  `${BASE}/auth/${provider}/start?as=${as}${code ? `&code=${encodeURIComponent(code)}` : ''}`

export const isOnline = () => backend.status === 'online'
export const signedInKind = (b: Backend = backend) => (b.status === 'online' && b.me?.user ? b.me.user.kind : null)
