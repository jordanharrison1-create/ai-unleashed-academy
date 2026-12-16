import type { IncomingMessage, ServerResponse } from 'node:http'

export class HttpError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export function json(res: ServerResponse, status: number, body: unknown, headers: Record<string, string> = {}) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers })
  res.end(JSON.stringify(body))
}

export function redirect(res: ServerResponse, to: string, headers: Record<string, string | string[]> = {}) {
  res.writeHead(302, { location: to, 'cache-control': 'no-store', ...headers })
  res.end()
}

/** Reads a JSON body. Mutating API calls must send JSON, which also blocks cross-site form posts (CSRF). */
export async function readJson<T = Record<string, unknown>>(req: IncomingMessage, limit = 256_000): Promise<T> {
  if (!(req.headers['content-type'] ?? '').includes('application/json')) throw new HttpError(415, 'Send JSON')
  let size = 0
  const chunks: Buffer[] = []
  for await (const c of req) {
    size += (c as Buffer).length
    if (size > limit) throw new HttpError(413, 'Too large')
    chunks.push(c as Buffer)
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') as T
  } catch {
    throw new HttpError(400, 'Bad JSON')
  }
}

export function cookies(req: IncomingMessage): Record<string, string> {
  const out: Record<string, string> = {}
  for (const part of (req.headers.cookie ?? '').split(';')) {
    const i = part.indexOf('=')
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim())
  }
  return out
}

export function setCookie(name: string, value: string, opts: { maxAge?: number; secure: boolean }) {
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax${opts.secure ? '; Secure' : ''}${opts.maxAge !== undefined ? `; Max-Age=${opts.maxAge}` : ''}`
}

/** A tiny fixed-window rate limiter, per key (IP or student). Enough for a pilot on one server. */
export function limiter(max: number, windowMs: number) {
  const hits = new Map<string, { n: number; t: number }>()
  return (key: string) => {
    const now = Date.now()
    const h = hits.get(key)
    if (!h || now - h.t > windowMs) {
      hits.set(key, { n: 1, t: now })
      if (hits.size > 10_000) hits.clear()
      return true
    }
    h.n++
    return h.n <= max
  }
}

export const clientIp = (req: IncomingMessage) => String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim() || req.socket.remoteAddress || '?'
