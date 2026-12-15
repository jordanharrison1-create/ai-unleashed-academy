import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { DEMO_CLASS } from '../data/content'
import { complete, level, setState, streak, today, useStore, xpToday, type State } from '../store'
import { CountUp, Icon, reduced } from './ui'
import { Robot } from './scenes'

/** Rank titles, one per level. Shown on the dashboard, the XP chip and the level-up screen. */
export const RANKS = ['Curious Mind', 'AI Explorer', 'Pattern Spotter', 'Prompt Apprentice', 'Data Detective', 'AI Builder', 'Truth Seeker', 'Neural Ninja', 'Model Master', 'AI Unleashed']
export const rank = (lvl: number) => RANKS[Math.min(lvl - 1, RANKS.length - 1)]

export function FlameIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2c1 3.5 5 5.5 5 10.5A5 5 0 0 1 12 18a5 5 0 0 1-5-5.5c0-2 1-3.4 2-4.5.2 1.6 1 2.6 2 3 0-3.2.4-6.3 1-9Z" fill="#ff6a2a" />
      <path d="M12 11c.6 1.7 2.5 2.7 2.5 5a2.5 2.5 0 0 1-5 0c0-1.3.7-2 1.3-2.6.1.9.6 1.3 1.1 1.5-.1-1.5 0-2.8.1-3.9Z" fill="#ffd34d" />
    </svg>
  )
}

/** Daily streak counter for the top bar. */
export function Flame() {
  const days = useStore((s) => s.streakDays)
  const n = streak(days)
  return (
    <span className="flame" title={n ? `${n} school-day streak. Weekends don't count, and one missed school day a week is covered by a free streak freeze.` : 'Earn XP on a school day to start a streak'} style={n ? undefined : { filter: 'grayscale(1)', opacity: 0.6 }}>
      <FlameIcon /> {n}
    </span>
  )
}

// ---------------- daily quests ----------------
export type Quest = { id: string; title: string; detail: string; xp: number; icon: string; now: number; goal: number }

export function questsFor(s: State): Quest[] {
  const day = today()
  const aor = s.aiOrReal.day === day ? Object.keys(s.aiOrReal.answers).length : 0
  const xp = xpToday(s)
  const wd = new Date().getDay()
  const rotating: Quest[] = [
    { id: 'reflect', title: 'Think it through', detail: 'Save a reflection in any lab', xp: 40, icon: 'factcheck', now: Object.keys(s.done).some((k) => k.startsWith('reflect:')) ? 1 : 0, goal: 1 },
    { id: 'brain', title: 'Teach a machine', detail: 'Train your brain in Build a Brain', xp: 40, icon: 'brain', now: s.done['brain:teach'] ? 1 : 0, goal: 1 },
    { id: 'gym', title: 'Gym session', detail: 'Score a prompt in the Prompt Gym', xp: 40, icon: 'prompting', now: Object.keys(s.done).some((k) => k.startsWith('gym:')) ? 1 : 0, goal: 1 },
  ]
  return [
    { id: 'warm', title: 'Warm up', detail: 'Earn any XP today', xp: 20, icon: 'bolt', now: Math.min(1, xp), goal: 1 },
    { id: 'duel', title: 'Daily duel', detail: "Finish today's five AI or Real? rounds", xp: 40, icon: 'spotter', now: Math.min(aor, 5), goal: 5 },
    rotating[wd % rotating.length],
    { id: 'grind', title: 'Power hour', detail: 'Earn 200 XP today', xp: 60, icon: 'spark', now: Math.min(xp, 200), goal: 200 },
  ]
}

export function DailyQuests() {
  const s = useStore((x) => x)
  const qs = questsFor(s)
  const day = today()
  const doneCount = qs.filter((q) => q.now >= q.goal).length
  const chest = s.done[`quest:${day}:chest`]
  return (
    <div className="card">
      <div className="row spread">
        <div>
          <div className="label">Daily quests</div>
          <h2 style={{ marginTop: 8, marginBottom: 0 }}>
            {doneCount} of {qs.length} done
          </h2>
        </div>
        <span className="tiny muted">Resets at midnight</span>
      </div>
      <div className="stack" style={{ marginTop: 16 }}>
        {qs.map((q) => {
          const ok = q.now >= q.goal
          return (
            <div key={q.id} className={`quest ${ok ? 'done' : ''}`}>
              <span className="qi">
                <Icon id={ok ? 'check' : q.icon} size={20} stroke={ok ? 2.6 : 2} />
              </span>
              <div>
                <div style={{ fontWeight: 800 }}>{q.title}</div>
                <div className="tiny muted">{q.detail}</div>
                {q.goal > 1 && (
                  <div className="bar" style={{ height: 6, marginTop: 6 }}>
                    <i style={{ width: `${(q.now / q.goal) * 100}%` }} />
                  </div>
                )}
              </div>
              <span className="xpbadge">+{q.xp} XP</span>
            </div>
          )
        })}
      </div>
      <div className={`quest ${chest ? 'done' : ''}`} style={{ marginTop: 16, background: chest ? undefined : 'var(--navy)', color: chest ? undefined : '#fff', borderColor: 'transparent' }}>
        <span className="qi" style={{ background: chest ? undefined : 'var(--lime)', color: chest ? undefined : 'var(--ink)' }}>
          <Icon id={chest ? 'check' : 'founder'} size={20} />
        </span>
        <div>
          <div style={{ fontWeight: 800 }}>{chest ? 'Loot chest opened' : 'Loot chest'}</div>
          <div className="tiny" style={{ opacity: 0.75 }}>Finish all four quests for a bonus</div>
        </div>
        <span className="xpbadge">+100 XP</span>
      </div>
    </div>
  )
}

/** Weekly league built from the sample class, with you slotted in by this week's XP. */
export function League() {
  const xp = useStore((s) => s.xp)
  const name = useStore((s) => s.name)
  const on = useStore((s) => s.toggles.leaderboard)
  if (!on) return null
  const rows = DEMO_CLASS.slice(0, 11).map((c, i) => ({ name: c.name, xp: Math.round(c.aor * 4.2 + ((i * 37) % 90)), me: false }))
  rows.push({ name: name || 'You', xp, me: true })
  rows.sort((a, b) => b.xp - a.xp)
  const at = rows.findIndex((r) => r.me)
  const from = Math.max(0, Math.min(at - 2, rows.length - 6))
  const tier = at < 3 ? 'Diamond' : at < 6 ? 'Gold' : 'Silver'
  return (
    <div className="card">
      <div className="row spread">
        <div>
          <div className="label">TY League · this week</div>
          <h2 style={{ marginTop: 8, marginBottom: 0 }}>
            You're <span className="goldtext">#{at + 1}</span>
          </h2>
        </div>
        <span className="pill navy">{tier} tier</span>
      </div>
      <ol className="league" style={{ listStyle: 'none', margin: '16px 0 0', padding: 0, display: 'grid', gap: 4 }}>
        {rows.slice(from, from + 6).map((r) => {
          const i = rows.indexOf(r)
          return (
            <li key={r.name + i} className={r.me ? 'me' : ''}>
              <span className="pos">{i + 1}</span>
              <span>
                {r.name}
                {r.me ? ' (you)' : ''}
              </span>
              <span className="small" style={{ fontWeight: 800 }}>
                {r.me ? <CountUp to={r.xp} /> : r.xp} XP
              </span>
            </li>
          )
        })}
      </ol>
      <p className="tiny muted" style={{ margin: '12px 0 0' }}>
        Top 3 move up a tier on Monday. Sample classmates for the demo. Teachers can switch the league to nicknames or turn it off.
      </p>
    </div>
  )
}

// ---------------- level up + quest rewards ----------------
function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (reduced()) return
    const cv = ref.current!
    const ctx = cv.getContext('2d')!
    const w = (cv.width = innerWidth), h = (cv.height = innerHeight)
    const cols = ['#d8f65a', '#7b3fe4', '#a77bff', '#8fd0ff', '#ffb59e', '#ffffff']
    const ps = Array.from({ length: 160 }, () => ({ x: w / 2, y: h / 2, vx: (Math.random() - 0.5) * 18, vy: -Math.random() * 16 - 4, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4, s: Math.random() * 8 + 5, c: cols[(Math.random() * cols.length) | 0] }))
    let raf = 0, t = 0
    const tick = () => {
      t++
      ctx.clearRect(0, 0, w, h)
      for (const p of ps) {
        p.vy += 0.35
        p.vx *= 0.99
        p.x += p.vx
        p.y += p.vy
        p.r += p.vr
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.r)
        ctx.fillStyle = p.c
        ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2)
        ctx.restore()
      }
      if (t < 240) raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [])
  return <canvas ref={ref} className="confetti" />
}

/** Watches XP: pays out finished quests and celebrates each new level. Mounted once in the shell. */
export function GameLayer() {
  const s = useStore((x) => x)
  const { lvl } = level(s.xp)
  const [show, setShow] = useState<number | null>(null)

  useEffect(() => {
    if (s.role !== 'student') return
    const day = today()
    const qs = questsFor(s)
    qs.forEach((q) => {
      if (q.now >= q.goal) complete(`quest:${day}:${q.id}`, q.xp, `Quest complete: ${q.title}`)
    })
    if (qs.every((q) => q.now >= q.goal)) complete(`quest:${day}:chest`, 100, 'Opened the daily loot chest')
  }, [s.xp, s.aiOrReal, s.done, s.role])

  useEffect(() => {
    if (!s.seenLvl) {
      setState(() => ({ seenLvl: lvl }))
      return
    }
    if (lvl > s.seenLvl && s.role === 'student') setShow(lvl)
  }, [lvl, s.seenLvl, s.role])

  if (show == null) return null
  const close = () => {
    setState(() => ({ seenLvl: show }))
    setShow(null)
  }
  return createPortal(
    <div className="levelup" role="dialog" aria-label={`Level ${show} reached`} onClick={close}>
      <Confetti />
      <div className="box" onClick={(e) => e.stopPropagation()}>
        <Robot size={110} mood="wow" style={{ margin: '-90px auto 6px' }} />
        <div className="label" style={{ background: 'var(--lime)', margin: '0 auto' }}>Level up!</div>
        <div className="big" style={{ marginTop: 14 }}>{show}</div>
        <h2 style={{ marginTop: 10, color: '#fff' }}>{rank(show)}</h2>
        <p style={{ color: 'var(--soft)' }}>New rank unlocked. {show < RANKS.length ? `Next up: ${rank(show + 1)}.` : "You've reached the top rank."}</p>
        <button className="btn-gold" onClick={close} autoFocus>
          Keep going <Icon id="arrow" size={16} />
        </button>
      </div>
    </div>,
    document.body,
  )
}

/** Co-op goal: the whole class pushes toward one weekly target. Competition plus collaboration beats competition alone. */
export function ClassQuest() {
  const xp = useStore((s) => s.xp)
  const name = useStore((s) => s.name)
  const others = DEMO_CLASS.slice(0, 23).reduce((a, c, i) => a + Math.round(c.aor * 2.1 + ((i * 53) % 120)), 0)
  const goal = 6000
  const total = others + xp
  const pct = Math.min(1, total / goal)
  const mine = Math.min(1, xp / goal)
  const won = total >= goal
  return (
    <div className="card navy on-navy" style={{ overflow: 'hidden', position: 'relative' }}>
      <div className="row spread" style={{ alignItems: 'flex-start' }}>
        <div>
          <div className="label">Class quest · this week</div>
          <h2 style={{ marginTop: 10, marginBottom: 6, color: '#fff' }}>{won ? 'Unlocked: Deepfake Lab preview!' : 'Unlock the Deepfake Lab preview'}</h2>
          <p className="muted small" style={{ margin: 0 }}>Everyone's XP counts. Reach {goal.toLocaleString('en-IE')} XP together before Friday.</p>
        </div>
        <Icon id={won ? 'check' : 'users'} size={34} style={{ color: 'var(--lime)' }} />
      </div>
      <div style={{ position: 'relative', height: 22, borderRadius: 99, background: 'rgba(255,255,255,.12)', marginTop: 18, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, width: `${pct * 100}%`, background: 'linear-gradient(90deg, #a77bff, #7b3fe4)', borderRadius: 99, transition: 'width 1s cubic-bezier(.2,.8,.2,1)' }} />
        <div title="Your contribution" style={{ position: 'absolute', top: 0, bottom: 0, left: `${(pct - mine) * 100}%`, width: `${Math.max(mine * 100, 0.8)}%`, background: 'var(--lime)', borderRadius: 99, transition: 'all 1s' }} />
      </div>
      <div className="row spread small" style={{ marginTop: 10 }}>
        <span>
          <b style={{ color: 'var(--lime)' }}>{name || 'You'}: {xp.toLocaleString('en-IE')} XP</b> <span className="muted">· class {total.toLocaleString('en-IE')} XP</span>
        </span>
        <span className="muted">{Math.round(pct * 100)}%</span>
      </div>
    </div>
  )
}
