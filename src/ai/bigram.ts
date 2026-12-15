// A genuinely trainable (tiny) language model: word bigrams with temperature.
// Same core idea as a chatbot: predict the next word from what came before.

export type Bigram = { next: Map<string, Map<string, number>>; vocab: number; words: number }

export function tokenize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9áéíóú'\s.]/g, ' ')
    .replace(/\./g, ' . ')
    .split(/\s+/)
    .filter(Boolean)
}

export function train(text: string): Bigram {
  const t = tokenize(text)
  const next = new Map<string, Map<string, number>>()
  for (let i = 0; i < t.length - 1; i++) {
    const m = next.get(t[i]) ?? new Map()
    m.set(t[i + 1], (m.get(t[i + 1]) ?? 0) + 1)
    next.set(t[i], m)
  }
  return { next, vocab: new Set(t).size, words: t.length }
}

export function candidates(m: Bigram, word: string, temp: number, top = 4) {
  const opts = m.next.get(word)
  if (!opts) return []
  const arr = [...opts].map(([w, c]) => ({ w, s: Math.pow(c, 1 / Math.max(0.05, temp)) }))
  const tot = arr.reduce((a, b) => a + b.s, 0)
  return arr
    .map((x) => ({ w: x.w, p: x.s / tot }))
    .sort((a, b) => b.p - a.p)
    .slice(0, top)
}

export function generate(m: Bigram, seed: string, temp: number, maxWords = 28) {
  const out: { w: string; cands: { w: string; p: number }[] }[] = []
  let cur = tokenize(seed).pop() ?? 'the'
  for (let i = 0; i < maxWords; i++) {
    const all = candidates(m, cur, temp, 99)
    if (!all.length) break
    let r = Math.random(), pick = all[all.length - 1].w
    for (const c of all) {
      r -= c.p
      if (r <= 0) {
        pick = c.w
        break
      }
    }
    out.push({ w: pick, cands: all.slice(0, 4) })
    cur = pick
    if (pick === '.' && i > 8) break
  }
  return out
}
