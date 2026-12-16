import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import markLight from '../assets/mark-light.webp'
import markDark from '../assets/mark-t.webp'
import { ALL_BADGES } from '../data/content'
import { level, useStore, useToasts } from '../store'
import { LabScene, type SceneKind } from './scenes'

export const reduced = () => (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.dataset.motion === 'off'

/** The engraved brain mark from the AI Unleashed logo. `tone` picks the version for dark or light grounds. */
export function Mark({ size = 48, tone = 'light', className = '', style }: { size?: number; tone?: 'light' | 'dark'; className?: string; style?: CSSProperties }) {
  return <img src={tone === 'light' ? markLight : markDark} width={size} height={Math.round(size * 0.867)} alt="" className={className} style={{ display: 'block', ...style }} draggable={false} />
}

export function Wordmark({ sub }: { sub?: string }) {
  return (
    <span className="wordmark">
      <b>AI</b>
      <span>UNLEASHED</span>
      {sub && <small>{sub}</small>}
    </span>
  )
}

/** Living background: a gold neural network that drifts and reaches toward the pointer. */
export function NeuralField({ density = 1, className = 'field' }: { density?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current!
    const ctx = cv.getContext('2d')!
    let w = 0, h = 0, raf = 0
    const dpr = Math.min(2, devicePixelRatio || 1)
    type P = { x: number; y: number; vx: number; vy: number; r: number; ph: number }
    let pts: P[] = []
    const mouse = { x: -999, y: -999 }
    const size = () => {
      const r = cv.getBoundingClientRect()
      w = r.width
      h = r.height
      cv.width = w * dpr
      cv.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = Math.round(((w * h) / 16000) * density)
      pts = Array.from({ length: Math.min(n, 140) }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25, r: Math.random() * 1.6 + 0.6, ph: Math.random() * 6.28 }))
    }
    const move = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect()
      mouse.x = e.clientX - r.left
      mouse.y = e.clientY - r.top
    }
    const ro = new ResizeObserver(size)
    ro.observe(cv)
    addEventListener('pointermove', move)
    const still = reduced()
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h)
      for (const p of pts) {
        if (!still) {
          p.x += p.vx
          p.y += p.vy
          if (p.x < 0 || p.x > w) p.vx *= -1
          if (p.y < 0 || p.y > h) p.vy *= -1
          const dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.hypot(dx, dy)
          if (d < 160) {
            p.x += dx * 0.004
            p.y += dy * 0.004
          }
        }
      }
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i], b = pts[j]
          const d = Math.hypot(a.x - b.x, a.y - b.y)
          if (d < 130) {
            ctx.strokeStyle = `rgba(167,123,255,${(1 - d / 130) * 0.28})`
            ctx.lineWidth = 0.7
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
        const md = Math.hypot(mouse.x - pts[i].x, mouse.y - pts[i].y)
        if (md < 170) {
          ctx.strokeStyle = `rgba(167,123,255,${(1 - md / 170) * 0.55})`
          ctx.beginPath()
          ctx.moveTo(pts[i].x, pts[i].y)
          ctx.lineTo(mouse.x, mouse.y)
          ctx.stroke()
        }
      }
      for (const p of pts) {
        const pulse = 0.55 + 0.45 * Math.sin(t / 900 + p.ph)
        ctx.fillStyle = `rgba(167,123,255,${0.35 + pulse * 0.55})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * (0.8 + pulse * 0.5), 0, 6.283)
        ctx.fill()
      }
      // signals travelling along links
      if (!still) {
        const k = Math.floor(t / 60) % Math.max(1, pts.length)
        const a = pts[k], b = pts[(k * 7 + 3) % pts.length]
        if (a && b && Math.hypot(a.x - b.x, a.y - b.y) < 130) {
          const f = (t % 600) / 600
          ctx.fillStyle = 'rgba(216,246,90,.95)'
          ctx.beginPath()
          ctx.arc(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, 2.2, 0, 6.283)
          ctx.fill()
        }
      }
      if (!still) raf = requestAnimationFrame(draw)
    }
    size()
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      removeEventListener('pointermove', move)
    }
  }, [density])
  return <canvas ref={ref} className={className} aria-hidden="true" />
}

/** Fades and lifts children in as they scroll into view. */
export function Reveal({ children, delay = 0, as: Tag = 'div', className = '', style }: { children: ReactNode; delay?: number; as?: 'div' | 'section' | 'li'; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLElement>(null)
  const [on, setOn] = useState(reduced())
  useEffect(() => {
    if (on) return
    const el = ref.current!
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setOn(true), io.disconnect()), { rootMargin: '0px 0px -40px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [on])
  const st: CSSProperties = { ...style, opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(26px)', transition: `opacity .8s cubic-bezier(.2,.8,.2,1) ${delay}ms, transform .8s cubic-bezier(.2,.8,.2,1) ${delay}ms` }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <Tag ref={ref as any} className={className} style={st}>{children}</Tag>
}

/** Number that counts up when it appears. */
export function CountUp({ to, prefix = '', suffix = '', dur = 1200 }: { to: number; prefix?: string; suffix?: string; dur?: number }) {
  const [v, setV] = useState(reduced() ? to : 0)
  const from = useRef(0)
  useEffect(() => {
    if (reduced()) return setV(to)
    const start = performance.now(), f0 = from.current
    let raf = 0
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / dur)
      const e = 1 - Math.pow(1 - k, 3)
      setV(Math.round(f0 + (to - f0) * e))
      if (k < 1) raf = requestAnimationFrame(tick)
      else from.current = to
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [to, dur])
  return <>{prefix}{v.toLocaleString('en-IE')}{suffix}</>
}

/** Card that tilts toward the pointer with a soft gold sheen. */
export function Tilt({ children, className = '', style, href, max = 7 }: { children: ReactNode; className?: string; style?: CSSProperties; href?: string; max?: number }) {
  const ref = useRef<HTMLAnchorElement & HTMLDivElement>(null)
  const move = (e: React.PointerEvent) => {
    if (reduced() || e.pointerType !== 'mouse') return
    const el = ref.current!
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
    el.style.transform = `perspective(900px) rotateX(${-y * max}deg) rotateY(${x * max}deg) translateY(-4px)`
    el.style.setProperty('--sx', `${(x + 0.5) * 100}%`)
    el.style.setProperty('--sy', `${(y + 0.5) * 100}%`)
    el.style.setProperty('--so', '1')
  }
  const leave = () => {
    if (ref.current) {
      ref.current.style.transform = ''
      ref.current.style.setProperty('--so', '0')
    }
  }
  const st: CSSProperties = { transition: 'transform .35s cubic-bezier(.2,.8,.2,1), box-shadow .35s', transformStyle: 'preserve-3d', position: 'relative', overflow: 'hidden', textDecoration: 'none', display: 'block', ...style }
  const sheen = <span aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 'var(--so, 0)' as unknown as number, transition: 'opacity .3s', background: 'radial-gradient(400px circle at var(--sx, 50%) var(--sy, 0%), rgba(167,123,255,.18), transparent 45%)' }} />
  return href ? (
    <a ref={ref} href={href} className={className} style={st} onPointerMove={move} onPointerLeave={leave}>
      {children}
      {sheen}
    </a>
  ) : (
    <div ref={ref} className={className} style={st} onPointerMove={move} onPointerLeave={leave}>
      {children}
      {sheen}
    </div>
  )
}

/** Streams text in like a live AI answer. */
export function Typewriter({ text, speed = 14, className = '', style }: { text: string; speed?: number; className?: string; style?: CSSProperties }) {
  const [n, setN] = useState(reduced() ? text.length : 0)
  useEffect(() => {
    if (reduced()) return setN(text.length)
    setN(0)
    let i = 0
    const t = setInterval(() => {
      i += Math.max(1, Math.round(text.length / 260))
      setN(Math.min(i, text.length))
      if (i >= text.length) clearInterval(t)
    }, speed)
    return () => clearInterval(t)
  }, [text, speed])
  return (
    <span className={className} style={style}>
      {text.slice(0, n)}
      {n < text.length && <span style={{ display: 'inline-block', width: 8, height: '1em', background: 'var(--gold)', verticalAlign: '-2px', marginLeft: 2, animation: 'floaty 1s steps(2) infinite' }} />}
    </span>
  )
}

const ICONS: Record<string, string> = {
  prompting: 'M4 6.5A2.5 2.5 0 016.5 4h11A2.5 2.5 0 0120 6.5v7a2.5 2.5 0 01-2.5 2.5H10l-4.5 4v-4A2.5 2.5 0 014 13.5zM8 9h8M8 12h5',
  research: 'M10.5 4a6.5 6.5 0 104.1 11.5L20 21M10.5 7.5v6M7.5 10.5h6',
  build: 'M4 5.5A1.5 1.5 0 015.5 4h13A1.5 1.5 0 0120 5.5v13a1.5 1.5 0 01-1.5 1.5h-13A1.5 1.5 0 014 18.5zM4 9h16M9 13l-2 2 2 2M15 13l2 2-2 2',
  image: 'M4 18l5-6 4 4 3-3 4 5M4 5.5A1.5 1.5 0 015.5 4h13A1.5 1.5 0 0120 5.5v13a1.5 1.5 0 01-1.5 1.5h-13A1.5 1.5 0 014 18.5zM15.5 9a1.5 1.5 0 100-.01',
  factcheck: 'M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6zM8.5 12l2.5 2.5 4.5-5',
  brain: 'M9 4.5A2.5 2.5 0 006.5 7 3 3 0 004 10c0 1 .5 2 1.2 2.5A3 3 0 007 17.5 2.5 2.5 0 0012 19V5.5A2.5 2.5 0 009 4.5zM15 4.5A2.5 2.5 0 0117.5 7 3 3 0 0120 10c0 1-.5 2-1.2 2.5A3 3 0 0117 17.5 2.5 2.5 0 0112 19',
  spotter: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9a3 3 0 100 6 3 3 0 000-6z',
  founder: 'M12 3l2.6 5.5 6 .7-4.4 4.1 1.2 6L12 16.4 6.6 19.3l1.2-6L3.4 9.2l6-.7z',
  oracle: 'M5 19h14M7 19V9a5 5 0 0110 0v10M10 13h4',
  hunter: 'M11 4a7 7 0 104.9 12L20 20M8 11h6M11 8v6',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  boss: 'M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z',
  play: 'M8 5v14l11-7z',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  check: 'M5 12.5l4.5 4.5L19 7',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3',
  clock: 'M12 7v5l3 2M12 21a9 9 0 110-18 9 9 0 010 18z',
  users: 'M16 19v-1.5A3.5 3.5 0 0012.5 14h-5A3.5 3.5 0 004 17.5V19M10 10.5a3 3 0 100-6 3 3 0 000 6zM20 19v-1.5a3.5 3.5 0 00-2.5-3.35M15.5 4.6a3 3 0 010 5.8',
  shield: 'M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6z',
  spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6',
}

export function Icon({ id, size = 22, stroke = 1.6, style }: { id: string; size?: number; stroke?: number; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none', ...style }}>
      <path d={ICONS[id] ?? ICONS.spark} />
    </svg>
  )
}

export function Medals({ ids, size }: { ids?: string[]; size?: number }) {
  const earned = useStore((s) => s.badges)
  const list = ALL_BADGES.filter((b) => !ids || ids.includes(b.id))
  return (
    <div className="grid" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${size ?? 96}px, 1fr))`, gap: 18 }}>
      {list.map((b) => {
        const on = earned.includes(b.id)
        return (
          <div key={b.id} className={`medal ${on ? '' : 'off'}`} title={on ? `${b.name}: earned` : `${b.name}: ${b.short}`}>
            <div className="disc">{on ? <Icon id={b.id} size={28} /> : <Icon id="lock" size={20} />}</div>
            <span>{b.name}</span>
          </div>
        )
      })}
    </div>
  )
}

export function XPChip() {
  const xp = useStore((s) => s.xp)
  const { lvl, into, need } = level(xp)
  return (
    <div className="xpchip" title={`${into} of ${need} XP to level ${lvl + 1}`}>
      <span className="lv">{lvl}</span>
      <span>
        <CountUp to={xp} /> XP
      </span>
      <span className="bar" style={{ width: 56, height: 5, background: 'rgba(123,63,228,.22)' }}>
        <i style={{ width: `${(into / need) * 100}%` }} />
      </span>
    </div>
  )
}

export function Toasts() {
  const t = useToasts()
  return (
    <div className="toasts" aria-live="polite">
      {t.map((x) => (
        <div key={x.id} className="toast">
          <span className="t-ic">
            <Icon id={x.kind === 'badge' ? 'founder' : 'bolt'} size={17} stroke={2} />
          </span>
          {x.text}
        </div>
      ))}
    </div>
  )
}

/** Animated progress ring */
export function Ring({ value, size = 120, stroke = 10, children, track = 'var(--line)' }: { value: number; size?: number; stroke?: number; children?: ReactNode; track?: string }) {
  const r = (size - stroke) / 2, C = 2 * Math.PI * r
  const [v, setV] = useState(0)
  useEffect(() => {
    const t = setTimeout(() => setV(value), 60)
    return () => clearTimeout(t)
  }, [value])
  return (
    <div style={{ position: 'relative', width: size, height: size, flex: 'none' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id="gg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ecff9b" />
            <stop offset=".5" stopColor="#7b3fe4" />
            <stop offset="1" stopColor="#5a22c9" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#gg)" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${C * Math.max(0.001, v)} ${C}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dasharray 1.2s cubic-bezier(.2,.8,.2,1)' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}>{children}</div>
    </div>
  )
}

/** Navy hero used at the top of every module. */
export function PageHead({ num, kicker, title, children, aside, video, scene }: { num?: string; kicker: string; title: ReactNode; children?: ReactNode; aside?: ReactNode; video?: VideoInfo; scene?: SceneKind }) {
  const [watch, setWatch] = useState(false)
  const role = useStore((s) => s.role)
  const back = role === 'teacher' ? ['#teacher', 'Class dashboard'] : role ? ['#home', 'Dashboard'] : ['#welcome', 'Home']
  return (
    <section className="hero grain">
      <NeuralField density={0.7} />
      <div className="wrap ph-grid" style={{ paddingBlock: 'clamp(36px, 6vw, 76px)', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: 32, alignItems: 'center' }}>
        <div className="reveal">
          <a href={back[0]} className="small" style={{ textDecoration: 'none', color: 'var(--soft)', display: 'flex', width: 'fit-content', gap: 6, alignItems: 'center' }}>
            <Icon id="arrow" size={16} style={{ transform: 'scaleX(-1)' }} /> {back[1]}
          </a>
          <div style={{ marginTop: 18 }}>
            <span className="label">{kicker}</span>
          </div>
          <h1 style={{ marginTop: 10, maxWidth: 820 }}>{title}</h1>
          {children}
          {video && (
            <div style={{ marginTop: 18 }}>
              <button type="button" className="btn-ghost btn-sm" onClick={() => setWatch(!watch)} aria-expanded={watch}>
                <Icon id="play" size={16} /> {watch ? 'Hide video' : `Watch: ${video.title} · ${video.mins}`}
              </button>
              {watch && <VideoSlot v={video} style={{ marginTop: 14, maxWidth: 560 }} />}
            </div>
          )}
        </div>
        <div className={scene ? 'ph-aside' : 'hide-sm'} style={{ textAlign: 'right', position: 'relative' }}>
          {aside ??
            (scene ? (
              <>
                <LabScene kind={scene} width={380} className="reveal" style={{ marginLeft: 'auto', maxWidth: '100%', height: 'auto', animationDelay: '.15s' }} />
                {num && (
                  <span className="numeral goldtext ph-num" aria-hidden="true">
                    {num}
                  </span>
                )}
              </>
            ) : num ? (
              <div className="numeral goldtext">{num}</div>
            ) : (
              <Mark size={170} tone="dark" className="glow float" />
            ))}
        </div>
      </div>
    </section>
  )
}

/** Four-stage lesson flow strip used on modules: Learn, Do, Reflect, Check */
export function LessonFlow({ stages, at, onPick }: { stages: { id: string; label: string; done: boolean }[]; at: number; onPick: (i: number) => void }) {
  return (
    <div className="row" style={{ gap: 8, marginTop: 22 }} role="tablist">
      {stages.map((s, i) => (
        <button key={s.id} role="tab" aria-selected={i === at} onClick={() => onPick(i)} className="btn-sm" style={{ background: i === at ? 'var(--cream)' : 'rgba(123,63,228,.16)', color: i === at ? 'var(--navy)' : 'var(--cream)', boxShadow: s.done && i !== at ? 'inset 0 0 0 1px rgba(167,123,255,.6)' : undefined }}>
          <span style={{ width: 20, height: 20, borderRadius: 99, display: 'grid', placeItems: 'center', fontSize: 11, background: s.done ? 'var(--goldgrad)' : 'rgba(123,63,228,.22)', color: s.done ? '#15121f' : 'inherit' }}>{s.done ? <Icon id="check" size={13} stroke={2.6} /> : i + 1}</span>
          {s.label}
        </button>
      ))}
    </div>
  )
}

/** Reflection box: saves to the student's portfolio. */
export function Reflect({ id, prompt, onSave }: { id: string; prompt: string; onSave: (text: string) => void }) {
  const saved = useStore((s) => s.reflections?.[id] ?? '')
  const [t, setT] = useState(saved)
  const words = t.trim().split(/\s+/).filter(Boolean).length
  return (
    <div className="card stack reveal">
      <div className="label">Reflect · goes into your TY portfolio</div>
      <h2 style={{ margin: 0 }}>{prompt}</h2>
      <div className="row" style={{ gap: 6 }} aria-label="Sentence starters">
        <span className="tiny muted">Stuck? Start with:</span>
        {['I used to think… Now I think…', 'The most surprising thing was…', 'This matters in real life because…', 'Next time I would…'].map((st) => (
          <button key={st} className="chip" onClick={() => setT((x) => (x.trim() ? `${x.trim()} ` : '') + st.replace(/….*$/, ' '))}>{st}</button>
        ))}
      </div>
      <textarea value={t} onChange={(e) => setT(e.target.value)} placeholder="Write a few honest sentences. There's no wrong answer." aria-label={prompt} />
      <div className="row spread">
        <span className="small muted">{words} words{words < 25 ? ' · aim for 25 or more' : ''}</span>
        <button className="btn-gold" disabled={words < 8} onClick={() => onSave(t.trim())}>
          {saved ? 'Update reflection' : 'Save to portfolio'}
        </button>
      </div>
    </div>
  )
}

export type VideoInfo = { title: string; mins: string; brief: string; src?: string }

/** A video slot. With `src` it plays the video; without, it shows a branded placeholder describing what will be filmed. */
export function VideoSlot({ v, style }: { v: VideoInfo; style?: CSSProperties }) {
  const [open, setOpen] = useState(false)
  if (v.src)
    return (
      <div className="vslot" style={style}>
        <video src={v.src} controls preload="metadata" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      </div>
    )
  return (
    <button type="button" className="vslot" style={style} onClick={() => setOpen(!open)} aria-label={`Video: ${v.title}`}>
      <span className="vplay">
        <Icon id="play" size={30} />
      </span>
      <span className="vmeta">
        <span className="pill gold">Video · {v.mins}</span>
        <b>{v.title}</b>
        <span className="tiny" style={{ opacity: 0.8 }}>{open ? v.brief : 'Being filmed for the pilot. Tap to see what it covers.'}</span>
      </span>
    </button>
  )
}

/** An image slot: a sketchy placeholder frame that says what picture goes here. */
export function ImageSlot({ title, brief, ratio = '4 / 3', style }: { title: string; brief: string; ratio?: string; style?: CSSProperties }) {
  return (
    <div className="islot" style={{ aspectRatio: ratio, ...style }}>
      <Icon id="image" size={30} />
      <b>{title}</b>
      <span className="tiny muted">{brief}</span>
    </div>
  )
}

/** Stable shuffled display order for quiz options, so the right answer isn't always in the same slot. */
export function mixOrder(n: number, key: string): number[] {
  let h = 2166136261
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619)
  const idx = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0
    const j = h % (i + 1)
    ;[idx[i], idx[j]] = [idx[j], idx[i]]
  }
  return idx
}
