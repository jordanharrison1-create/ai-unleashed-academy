// Tiny on-device classifier for Build a Brain.
// k-nearest-neighbours over normalised pixel features. Nothing leaves the
// browser. For the hosted pilot we can swap features for MobileNet embeddings
// (TensorFlow.js) for much stronger webcam results; the API stays the same.

export type Vec = Float32Array

export function normalise(v: Vec): Vec {
  let mean = 0
  for (const x of v) mean += x
  mean /= v.length
  let norm = 0
  const out = new Float32Array(v.length)
  for (let i = 0; i < v.length; i++) {
    out[i] = v[i] - mean
    norm += out[i] * out[i]
  }
  norm = Math.sqrt(norm) || 1
  for (let i = 0; i < out.length; i++) out[i] /= norm
  return out
}

const dot = (a: Vec, b: Vec) => {
  let s = 0
  for (let i = 0; i < a.length; i++) s += a[i] * b[i]
  return s
}

export function predict(x: Vec, classes: Vec[][], k = 5): number[] {
  const all: { c: number; sim: number }[] = []
  classes.forEach((ex, c) => ex.forEach((e) => all.push({ c, sim: dot(x, e) })))
  const probs = new Array(classes.length).fill(0)
  if (!all.length) return probs
  all.sort((a, b) => b.sim - a.sim)
  const top = all.slice(0, Math.min(k, all.length))
  let tot = 0
  for (const t of top) {
    const w = Math.exp(t.sim * 6)
    probs[t.c] += w
    tot += w
  }
  return probs.map((p) => p / tot)
}

/** Ink drawing → 20×20 feature vector, cropped to the drawing's bounding box. */
export function drawingFeatures(cv: HTMLCanvasElement, size = 20): { vec: Vec; thumb: string } | null {
  const ctx = cv.getContext('2d')!
  const { width: w, height: h } = cv
  const d = ctx.getImageData(0, 0, w, h).data
  let x0 = w, y0 = h, x1 = 0, y1 = 0
  for (let y = 0; y < h; y += 2)
    for (let x = 0; x < w; x += 2)
      if (d[(y * w + x) * 4 + 3] > 40) {
        if (x < x0) x0 = x
        if (y < y0) y0 = y
        if (x > x1) x1 = x
        if (y > y1) y1 = y
      }
  if (x1 <= x0 || y1 <= y0) return null
  const side = Math.max(x1 - x0, y1 - y0) + 24
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2
  const off = document.createElement('canvas')
  off.width = off.height = size
  const o = off.getContext('2d')!
  o.imageSmoothingQuality = 'high'
  o.drawImage(cv, cx - side / 2, cy - side / 2, side, side, 0, 0, size, size)
  const px = o.getImageData(0, 0, size, size).data
  const v = new Float32Array(size * size)
  for (let i = 0; i < v.length; i++) v[i] = px[i * 4 + 3] / 255
  const t = document.createElement('canvas')
  t.width = t.height = 56
  t.getContext('2d')!.drawImage(cv, cx - side / 2, cy - side / 2, side, side, 0, 0, 56, 56)
  return { vec: normalise(v), thumb: t.toDataURL() }
}

/** Video frame → 32×24 greyscale feature vector. */
export function frameFeatures(video: HTMLVideoElement, work: HTMLCanvasElement, thumb = false): { vec: Vec; thumb?: string } {
  const W = 32, H = 24
  work.width = W
  work.height = H
  const ctx = work.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(video, 0, 0, W, H)
  const px = ctx.getImageData(0, 0, W, H).data
  const v = new Float32Array(W * H)
  for (let i = 0; i < v.length; i++) v[i] = (px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11) / 255
  let t: string | undefined
  if (thumb) {
    const c = document.createElement('canvas')
    c.width = 56
    c.height = 42
    c.getContext('2d')!.drawImage(video, 0, 0, 56, 42)
    t = c.toDataURL('image/jpeg', 0.6)
  }
  return { vec: normalise(v), thumb: t }
}

/** 2-D PCA projection (power iteration) for the "what the brain sees" map. */
export function project2d(points: Vec[]): [number, number][] {
  const n = points.length
  if (n < 3) return points.map((_, i) => [Math.cos(i * 2), Math.sin(i * 2)])
  const d = points[0].length
  const mean = new Float32Array(d)
  for (const p of points) for (let i = 0; i < d; i++) mean[i] += p[i] / n
  const X = points.map((p) => p.map((x, i) => x - mean[i]))
  const comps: Float32Array[] = []
  for (let c = 0; c < 2; c++) {
    let v = new Float32Array(d).map((_, i) => Math.sin(i * (c + 1) * 1.7 + 0.3))
    for (let it = 0; it < 30; it++) {
      const xv = X.map((r) => dot(r, v))
      const nv = new Float32Array(d)
      X.forEach((r, j) => {
        for (let i = 0; i < d; i++) nv[i] += r[i] * xv[j]
      })
      for (const prev of comps) {
        const p = dot(nv, prev)
        for (let i = 0; i < d; i++) nv[i] -= p * prev[i]
      }
      const nn = Math.sqrt(dot(nv, nv)) || 1
      v = nv.map((x) => x / nn)
    }
    comps.push(v)
  }
  return X.map((r) => [dot(r, comps[0]), dot(r, comps[1])])
}
