import { VIDEOS } from '../data/content'
import { useEffect, useMemo, useRef, useState } from 'react'
import { PageHead, Reflect, Reveal } from '../components/ui'
import { drawingFeatures, frameFeatures, predict, project2d, type Vec } from '../ai/knn'
import { award, complete, saveReflection, useStore } from '../store'

type Cls = { name: string; colour: string; ex: Vec[]; thumbs: string[] }
const COLOURS = ['#7b3fe4', '#2f7fd8', '#2f8f6b', '#b0533f']
const DRAW_DEFAULT = ['Smiley', 'Star']
const CAM_DEFAULT = ['Thumbs up', 'Peace sign', 'Nothing']

const mk = (names: string[]): Cls[] => names.map((n, i) => ({ name: n, colour: COLOURS[i], ex: [], thumbs: [] }))

export default function BuildABrain() {
  const [mode, setMode] = useState<'draw' | 'camera'>('draw')
  const [classes, setClasses] = useState<Cls[]>(() => mk(DRAW_DEFAULT))
  const [probs, setProbs] = useState<number[]>([])
  const [current, setCurrent] = useState<Vec | null>(null)
  const [tests, setTests] = useState(0)
  const [sabotaged, setSabotaged] = useState(false)
  const done = useStore((s) => s.done)
  const cameraAllowed = useStore((s) => s.toggles.camera)

  const ready = classes.filter((c) => c.ex.length >= 1).length >= 2
  const teachDone = classes.filter((c) => c.ex.length >= 5).length >= 2

  useEffect(() => {
    if (teachDone && complete('brain:teach', 50, 'Build a Brain: trained a model')) {/* toast shown */}
  }, [teachDone])
  useEffect(() => {
    if (tests >= 3) complete('brain:test', 50, 'Build a Brain: tested the model')
  }, [tests])

  const switchMode = (m: 'draw' | 'camera') => {
    setMode(m)
    setClasses(mk(m === 'draw' ? DRAW_DEFAULT : CAM_DEFAULT))
    setProbs([])
    setCurrent(null)
    setSabotaged(false)
  }

  const runPredict = (v: Vec | null, count = false) => {
    setCurrent(v)
    if (!v || !ready) return setProbs([])
    setProbs(predict(v, classes.map((c) => c.ex)))
    if (count) setTests((t) => t + 1)
  }

  const addExample = (i: number, v: Vec, thumb: string) =>
    setClasses((cs) => cs.map((c, j) => (j === i ? { ...c, ex: [...c.ex, v], thumbs: [...c.thumbs, thumb] } : c)))

  const sabotage = () => {
    // Garbage in: copy class 1's examples into class 2 with the wrong label
    setClasses((cs) => cs.map((c, j) => (j === 1 ? { ...c, ex: [...c.ex, ...cs[0].ex], thumbs: [...c.thumbs, ...cs[0].thumbs.map(() => 'BAD')] } : c)))
    setSabotaged(true)
  }
  const clean = () => {
    setClasses((cs) =>
      cs.map((c) => {
        const keep = c.thumbs.map((t) => t !== 'BAD')
        return { ...c, ex: c.ex.filter((_, k) => keep[k]), thumbs: c.thumbs.filter((t) => t !== 'BAD') }
      }),
    )
    setSabotaged(false)
    complete('brain:trick', 75, 'Build a Brain: fixed garbage data')
    award('brain', 'Brain Builder')
  }

  const best = probs.length ? probs.indexOf(Math.max(...probs)) : -1

  return (
    <>
      <PageHead scene="brain" video={VIDEOS.brain} num="02" kicker="Module 2 · How machines learn" title={<>Build a <em className="goldtext">Brain</em></>}>
        <p style={{ maxWidth: 620 }}>
          Every AI learns from examples. Teach this one to tell things apart, test it, then try to break it. It runs entirely on
          this device, so nothing you draw or film leaves the classroom.
        </p>
        <div className="row" role="tablist" style={{ marginTop: 20 }}>
          <button className={mode === 'draw' ? 'btn-gold' : 'btn-ghost'} onClick={() => switchMode('draw')} role="tab" aria-selected={mode === 'draw'}>
            Draw mode
          </button>
          <button className={mode === 'camera' ? 'btn-gold' : 'btn-ghost'} onClick={() => switchMode('camera')} role="tab" aria-selected={mode === 'camera'} disabled={!cameraAllowed}>
            Webcam mode
          </button>
          {!cameraAllowed && <span className="small muted">Your teacher has switched the camera off.</span>}
        </div>
      </PageHead>

      <Reveal as="section" className="wrap section" style={{ paddingBottom: 0 }}>
        <Missions teach={!!done['brain:teach']} test={!!done['brain:test']} trick={!!done['brain:trick']} ready={ready} sabotaged={sabotaged} onSabotage={sabotage} onClean={clean} />

        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))', marginTop: 16, alignItems: 'start' }}>
          <div className="card">
            {mode === 'draw' ? (
              <DrawPad classes={classes} onAdd={addExample} onChange={(v, end) => runPredict(v, end)} />
            ) : (
              <CamPad classes={classes} onAdd={addExample} onFrame={(v) => runPredict(v)} onTest={() => setTests((t) => t + 1)} />
            )}
          </div>

          <div className="stack">
            <div className="card">
              <div className="row spread">
                <h3 style={{ margin: 0 }}>The brain thinks…</h3>
                {best >= 0 && <span className="pill" style={{ background: classes[best].colour, color: '#fff' }}>{classes[best].name}</span>}
              </div>
              {!ready && <p className="muted small" style={{ marginTop: 12 }}>Give at least two classes an example and the brain starts guessing.</p>}
              <div style={{ display: 'grid', gap: 10, marginTop: 14 }}>
                {classes.map((c, i) => (
                  <div key={i}>
                    <div className="row spread small" style={{ fontWeight: 600 }}>
                      <span>{c.name}</span>
                      <span>{probs[i] !== undefined ? Math.round(probs[i] * 100) : 0}%</span>
                    </div>
                    <div className="bar" style={{ height: 18 }}>
                      <i style={{ width: `${(probs[i] ?? 0) * 100}%`, background: c.colour }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <BrainMap classes={classes} current={current} />
            <ClassEditor classes={classes} setClasses={setClasses} />
          </div>
        </div>

        <div className="card navy on-navy grain" style={{ marginTop: 28 }}>
          <div className="label">The big idea</div>
          <h2 style={{ marginTop: 8 }}>Garbage in, <em className="goldtext">garbage out</em></h2>
          <p style={{ maxWidth: 760, fontSize: 18 }}>
            Your brain didn't learn what a "star" <i>is</i>. It learned patterns from the examples you gave it, and nothing else.
            Feed it messy or wrong examples and it gets confidently wrong. Real AI works the same way, just with millions of
            examples. That's why who collects the data, and who is missing from it, matters so much.
          </p>
        </div>
        <div style={{ marginTop: 28 }}>
          <Reflect id="brain" prompt="Your brain only learned from your examples. Where could that cause real harm if the examples were unfair?" onSave={(t) => saveReflection('brain', t)} />
        </div>
      </Reveal>
    </>
  )
}

function Missions(p: { teach: boolean; test: boolean; trick: boolean; ready: boolean; sabotaged: boolean; onSabotage: () => void; onClean: () => void }) {
  const items = [
    { done: p.teach, title: '1. Teach it', text: 'Give two classes at least 5 examples each.' },
    { done: p.test, title: '2. Test it', text: 'Make 3 new drawings (or poses) and see if it gets them right.' },
    { done: p.trick, title: '3. Break it', text: 'Feed it garbage data, watch it fail, then clean it up.' },
  ]
  return (
    <div className="grid g3">
      {items.map((m, i) => (
        <div key={i} className="card flat" style={{ background: m.done ? 'var(--goldgrad)' : undefined, color: m.done ? '#15121f' : undefined, border: m.done ? 0 : undefined }}>
          <div className="row spread">
            <h3 style={{ margin: 0 }}>{m.title}</h3>
            <span className="pill" style={{ background: m.done ? '#1d0e3c' : undefined, color: m.done ? 'var(--cream)' : undefined }}>{m.done ? 'Done' : i === 2 ? '+75 XP' : '+50 XP'}</span>
          </div>
          <p className="small" style={{ margin: '6px 0 0' }}>{m.text}</p>
          {i === 2 && (
            <div className="row" style={{ marginTop: 10 }}>
              {!p.sabotaged ? (
                <button className="btn-sm" onClick={p.onSabotage} disabled={!p.ready || !p.test}>
                  Feed it garbage
                </button>
              ) : (
                <button className="btn-sm btn-gold" onClick={p.onClean}>
                  Clean the data
                </button>
              )}
              {p.sabotaged && <span className="small" style={{ fontWeight: 600, color: 'var(--bad)' }}>Your first class's examples were copied into the second class with the wrong label. Draw again and watch it get confused!</span>}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

function DrawPad({ classes, onAdd, onChange }: { classes: Cls[]; onAdd: (i: number, v: Vec, t: string) => void; onChange: (v: Vec | null, end: boolean) => void }) {
  const cv = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const last = useRef<[number, number] | null>(null)
  const [empty, setEmpty] = useState(true)
  const [flash, setFlash] = useState<number | null>(null)

  useEffect(() => {
    const c = cv.current!
    c.width = 560
    c.height = 560
  }, [])

  const pos = (e: React.PointerEvent): [number, number] => {
    const r = cv.current!.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * 560, ((e.clientY - r.top) / r.height) * 560]
  }
  const down = (e: React.PointerEvent) => {
    cv.current!.setPointerCapture(e.pointerId)
    drawing.current = true
    last.current = pos(e)
    line(pos(e))
  }
  const line = (p: [number, number]) => {
    const ctx = cv.current!.getContext('2d')!
    ctx.strokeStyle = getComputedStyle(document.body).color || '#1d0e3c'
    ctx.lineWidth = 26
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(...(last.current ?? p))
    ctx.lineTo(...p)
    ctx.stroke()
    last.current = p
    setEmpty(false)
  }
  const up = () => {
    if (!drawing.current) return
    drawing.current = false
    last.current = null
    onChange(drawingFeatures(cv.current!)?.vec ?? null, true)
  }
  const clear = () => {
    cv.current!.getContext('2d')!.clearRect(0, 0, 560, 560)
    setEmpty(true)
    onChange(null, false)
  }
  const add = (i: number) => {
    const f = drawingFeatures(cv.current!)
    if (!f) return
    onAdd(i, f.vec, f.thumb)
    setFlash(i)
    setTimeout(() => setFlash(null), 400)
    clear()
  }

  return (
    <div className="stack">
      <div className="row spread">
        <h3 style={{ margin: 0 }}>Draw here</h3>
        <button className="btn-ghost btn-sm" onClick={clear}>Clear</button>
      </div>
      <div style={{ position: 'relative' }}>
        <canvas
          ref={cv}
          onPointerDown={down}
          onPointerMove={(e) => drawing.current && line(pos(e))}
          onPointerUp={up}
          onPointerCancel={up}
          style={{ width: '100%', aspectRatio: '1', borderRadius: 16, background: 'var(--paper2)', border: '1.5px dashed var(--gold)', backgroundImage: 'radial-gradient(circle, rgba(123,63,228,.18) 1px, transparent 1.2px)', backgroundSize: '22px 22px', touchAction: 'none', cursor: 'crosshair', display: 'block' }}
          aria-label="Drawing canvas"
        />
        {empty && (
          <p className="muted" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', pointerEvents: 'none', textAlign: 'center', padding: 20 }}>
            Draw a {classes.map((c) => c.name.toLowerCase()).join(' or a ')}
          </p>
        )}
      </div>
      <p className="small muted" style={{ margin: 0 }}>Then save it as an example of:</p>
      <div className="grid" style={{ gridTemplateColumns: `repeat(${classes.length}, minmax(0, 1fr))`, gap: 8 }}>
        {classes.map((c, i) => (
          <button key={i} onClick={() => add(i)} disabled={empty} className={flash === i ? 'wiggle' : ''} style={{ background: c.colour }}>
            + {c.name} <span style={{ opacity: 0.8 }}>({c.ex.length})</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function CamPad({ classes, onAdd, onFrame, onTest }: { classes: Cls[]; onAdd: (i: number, v: Vec, t: string) => void; onFrame: (v: Vec) => void; onTest: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const work = useRef<HTMLCanvasElement>(document.createElement('canvas'))
  const [err, setErr] = useState('')
  const [on, setOn] = useState(false)
  const rec = useRef<number | null>(null)
  const ready = classes.filter((c) => c.ex.length).length >= 2
  const frameRef = useRef(onFrame)
  frameRef.current = onFrame

  const start = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240, facingMode: 'user' } })
      video.current!.srcObject = s
      await video.current!.play()
      setOn(true)
    } catch {
      setErr("The camera isn't available here. In this preview the browser blocks it, but it works when the portal is hosted for schools. Try Draw mode for now.")
    }
  }
  useEffect(() => () => {
    const s = video.current?.srcObject as MediaStream | null
    s?.getTracks().forEach((t) => t.stop())
  }, [])

  // live prediction loop
  useEffect(() => {
    if (!on || !ready) return
    let raf = 0, lastT = 0, n = 0
    const loop = (t: number) => {
      if (t - lastT > 120 && video.current) {
        lastT = t
        frameRef.current(frameFeatures(video.current, work.current).vec)
        if (++n % 25 === 0) onTest()
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [on, ready, onTest])

  const startRec = (i: number) => {
    if (!video.current) return
    const grab = () => {
      const f = frameFeatures(video.current!, work.current, true)
      onAdd(i, f.vec, f.thumb!)
    }
    grab()
    rec.current = window.setInterval(grab, 150)
  }
  const stopRec = () => {
    if (rec.current) clearInterval(rec.current)
    rec.current = null
  }

  return (
    <div className="stack">
      <h3 style={{ margin: 0 }}>Webcam</h3>
      <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', background: 'var(--navy)', aspectRatio: '4 / 3', display: 'grid', placeItems: 'center' }}>
        <video ref={video} muted playsInline style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)', display: on ? 'block' : 'none' }} />
        {!on && (
          <div style={{ textAlign: 'center', color: '#fff', padding: 20 }}>
            {err ? <p>{err}</p> : <button className="btn-gold" onClick={start}>Turn on camera</button>}
            <p className="small" style={{ color: 'var(--soft)', marginTop: 10 }}>Video is processed on this device only and never uploaded.</p>
          </div>
        )}
      </div>
      <p className="small muted" style={{ margin: 0 }}>Hold a button to record examples (about 7 per second):</p>
      <div className="grid" style={{ gridTemplateColumns: `repeat(${classes.length}, minmax(0, 1fr))`, gap: 8 }}>
        {classes.map((c, i) => (
          <button key={i} disabled={!on} style={{ background: c.colour, touchAction: 'none' }} onPointerDown={() => startRec(i)} onPointerUp={stopRec} onPointerLeave={stopRec}>
            Hold: {c.name} ({c.ex.length})
          </button>
        ))}
      </div>
    </div>
  )
}

function BrainMap({ classes, current }: { classes: Cls[]; current: Vec | null }) {
  const pts = useMemo(() => {
    const all: { v: Vec; c: number; bad: boolean }[] = []
    classes.forEach((cl, c) => cl.ex.forEach((v, k) => all.push({ v, c, bad: cl.thumbs[k] === 'BAD' })))
    if (current) all.push({ v: current, c: -1, bad: false })
    if (all.length < 2) return []
    const xy = project2d(all.map((a) => a.v))
    const xs = xy.map((p) => p[0]), ys = xy.map((p) => p[1])
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
    return all.map((a, i) => ({ ...a, x: 8 + ((xy[i][0] - x0) / (x1 - x0 || 1)) * 84, y: 8 + ((xy[i][1] - y0) / (y1 - y0 || 1)) * 84 }))
  }, [classes, current])

  return (
    <div className="card">
      <h3>What the brain sees</h3>
      <p className="small muted">Each dot is one example, squashed onto a map. Similar examples land close together. The ring is your newest drawing.</p>
      <svg viewBox="0 0 100 100" style={{ width: '100%', maxHeight: 260, background: 'var(--paper2)', borderRadius: 12 }} role="img" aria-label="Map of training examples">
        {pts.map((p, i) =>
          p.c === -1 ? (
            <circle key={i} cx={p.x} cy={p.y} r="4" fill="none" stroke="var(--ink)" strokeWidth="1.5">
              <animate attributeName="r" values="3;5;3" dur="1.4s" repeatCount="indefinite" />
            </circle>
          ) : (
            <circle key={i} cx={p.x} cy={p.y} r="2.2" fill={classes[p.c].colour} stroke={p.bad ? '#d6453d' : 'none'} strokeWidth="1.2" opacity="0.85" />
          ),
        )}
        {!pts.length && (
          <text x="50" y="52" textAnchor="middle" fontSize="5" fill="currentColor" opacity=".6">
            Add examples to see the map
          </text>
        )}
      </svg>
      <div className="row small" style={{ marginTop: 8 }}>
        {classes.map((c, i) => (
          <span key={i} className="row" style={{ gap: 6 }}>
            <i style={{ width: 10, height: 10, borderRadius: 99, background: c.colour, display: 'inline-block' }} /> {c.name}
          </span>
        ))}
      </div>
    </div>
  )
}

function ClassEditor({ classes, setClasses }: { classes: Cls[]; setClasses: (f: (c: Cls[]) => Cls[]) => void }) {
  return (
    <div className="card">
      <h3>Your classes</h3>
      <div className="stack">
        {classes.map((c, i) => (
          <div key={i}>
            <div className="row" style={{ flexWrap: 'nowrap' }}>
              <i style={{ width: 14, height: 14, borderRadius: 99, background: c.colour, flex: 'none' }} />
              <input aria-label={`Name of class ${i + 1}`} value={c.name} maxLength={18} onChange={(e) => setClasses((cs) => cs.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
              <button className="btn-ghost btn-sm" onClick={() => setClasses((cs) => cs.map((x, j) => (j === i ? { ...x, ex: [], thumbs: [] } : x)))} disabled={!c.ex.length}>
                Reset
              </button>
            </div>
            {c.thumbs.length > 0 && (
              <div className="row" style={{ gap: 4, marginTop: 6 }}>
                {c.thumbs.slice(-14).map((t, k) =>
                  t === 'BAD' ? (
                    <span key={k} title="Mislabelled example" style={{ width: 28, height: 28, borderRadius: 6, background: '#d6453d', color: '#fff', fontSize: 11, display: 'grid', placeItems: 'center', fontWeight: 700 }}>?!</span>
                  ) : (
                    <img key={k} src={t} alt="" width={28} height={28} style={{ borderRadius: 6, background: 'var(--paper2)', objectFit: 'cover' }} />
                  ),
                )}
              </div>
            )}
          </div>
        ))}
        {classes.length < 4 && (
          <button className="btn-ghost btn-sm" onClick={() => setClasses((cs) => [...cs, { name: `Class ${cs.length + 1}`, colour: COLOURS[cs.length], ex: [], thumbs: [] }])}>
            + Add a class
          </button>
        )}
      </div>
    </div>
  )
}
