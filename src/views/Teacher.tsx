import { useEffect, useMemo, useState } from 'react'
import { Mascot } from '../components/ui'
import { ACTIVITIES, ALL_BADGES, DEMO_CLASS, DEMO_LOG, type Student } from '../data/content'
import { LESSONS, type Lesson } from '../data/lessons'
import { setState, today, useStore, type State } from '../store'
import { LogoMark } from './Business'

const STATUS = ['Not started', 'In progress', 'Done', 'Stuck']

function liveStudent(s: State): Student {
  const has = (p: string) => Object.keys(s.done).filter((k) => k.startsWith(p)).length
  const st = (n: number, of: number) => (n >= of ? 2 : n > 0 ? 1 : 0)
  const aor = s.aiOrReal.day === today() ? Object.values(s.aiOrReal.answers).filter(Boolean).length * 20 : 0
  return {
    name: `${s.name || 'Demo student'} (live)`,
    xp: s.xp,
    status: [st(has('launch:'), 8), st(has('brain:'), 3), st(has('gym:'), 2), st(s.aiOrReal.day === today() ? Object.keys(s.aiOrReal.answers).length : 0, 5), st(has('biz:'), 5)],
    aor,
    lastSeen: 'Now',
  }
}

export default function Teacher() {
  const s = useStore((x) => x)
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [nudged, setNudged] = useState<string[]>([])
  const [filter, setFilter] = useState<number | null>(null)
  const students = useMemo(() => [liveStudent(s), ...DEMO_CLASS], [s])
  const stuck = students.filter((x) => x.status.includes(3) || x.lastSeen === 'Last week')
  const doneCells = students.reduce((a, x) => a + x.status.filter((v) => v === 2).length, 0)
  const pct = Math.round((doneCells / (students.length * ACTIVITIES.length)) * 100)
  const avgAor = Math.round(students.reduce((a, x) => a + x.aor, 0) / students.length)
  const active = students.filter((x) => x.lastSeen === 'Today' || x.lastSeen === 'Now').length
  const shown = filter === null ? students : students.filter((x) => x.status.includes(filter))

  return (
    <>
      <section className="band lilac">
        <div className="wrap row" style={{ gap: 24, flexWrap: 'nowrap' }}>
          <div style={{ flex: 1 }}>
            <p className="pill purple">Demo class · code UNL-4821</p>
            <h1 style={{ marginTop: 10 }}>TY Group A</h1>
            <p className="muted" style={{ maxWidth: 620 }}>
              {students.length} students. The top row is live: open a module in the student view and watch it update here. Everyone else is sample data.
            </p>
            <div className="row">
              <button className="btn-lime" onClick={() => setLesson(LESSONS[0])}>Run a lesson now (cover mode)</button>
              <a className="btn btn-ghost" href="#welcome">Try the student view</a>
            </div>
          </div>
          <Mascot size={140} className="float hide-sm" />
        </div>
      </section>

      <section className="wrap" style={{ marginTop: 24 }}>
        <div className="grid g4">
          <Tile n={`${active}/${students.length}`} l="active today" />
          <Tile n={`${pct}%`} l="of class activities complete" accent />
          <Tile n={`${avgAor}%`} l="average AI or Real? score" />
          <Tile n={String(stuck.length)} l="need a nudge" warn />
        </div>

        <div className="card" style={{ marginTop: 20 }}>
          <div className="row spread">
            <h2 style={{ margin: 0 }}>Class progress</h2>
            <div className="row" style={{ gap: 6 }}>
              {[null, 2, 1, 3].map((f) => (
                <button key={String(f)} className={`btn-sm ${filter === f ? '' : 'btn-ghost'}`} onClick={() => setFilter(f)}>
                  {f === null ? 'Everyone' : STATUS[f]}
                </button>
              ))}
            </div>
          </div>
          <div className="scroll" style={{ marginTop: 12 }}>
            <table style={{ minWidth: 640 }}>
              <thead>
                <tr>
                  <th>Student</th>
                  {ACTIVITIES.map((a) => (
                    <th key={a.id}>{a.label}</th>
                  ))}
                  <th>XP</th>
                  <th>Last seen</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((st, i) => (
                  <tr key={st.name} style={{ background: i === 0 && filter === null ? 'color-mix(in srgb, var(--lime) 18%, transparent)' : undefined }}>
                    <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{st.name}</td>
                    {st.status.map((v, j) => (
                      <td key={j}>
                        <span className={`heat h${v}`} title={STATUS[v]}>{v === 2 ? 'Done' : v === 3 ? 'Stuck' : v === 1 ? 'Going' : ''}</span>
                      </td>
                    ))}
                    <td>{st.xp}</td>
                    <td className="small muted">{st.lastSeen}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid g2" style={{ marginTop: 20, alignItems: 'start' }}>
          <div className="card">
            <h2>Needs a nudge</h2>
            <p className="small muted">Stuck on a step, or not seen this week.</p>
            <div className="stack">
              {stuck.slice(0, 6).map((st) => {
                const j = st.status.indexOf(3)
                return (
                  <div key={st.name} className="row spread" style={{ flexWrap: 'nowrap' }}>
                    <div>
                      <b>{st.name}</b>
                      <div className="small muted">{j >= 0 ? `Stuck on ${ACTIVITIES[j].label}` : `Last seen ${st.lastSeen.toLowerCase()}`}</div>
                    </div>
                    <button className="btn-sm btn-ghost" disabled={nudged.includes(st.name)} onClick={() => setNudged([...nudged, st.name])}>
                      {nudged.includes(st.name) ? 'Nudge sent' : 'Send nudge'}
                    </button>
                  </div>
                )
              })}
            </div>
            <p className="tiny muted" style={{ marginTop: 10 }}>Nudges appear on the student's dashboard in the portal. Nothing is emailed.</p>
          </div>

          <div className="card">
            <h2>Safety controls</h2>
            <p className="small muted">Every AI feature goes through the school-safe gateway. Switch any of them off for your class.</p>
            <div className="stack">
              <Toggle k="coach" label="Prompt Gym coach" desc="AI feedback on student prompts" />
              <Toggle k="camera" label="Webcam in Build a Brain" desc="Video stays on the device and is never uploaded" />
              <Toggle k="leaderboard" label="Class leaderboard" desc="Show first names and scores for AI or Real?" />
              <Toggle k="liveAI" label="Live AI answers" desc="Arrives in the pilot. Off by default." disabled />
            </div>
          </div>
        </div>

        <h2 style={{ marginTop: 32 }}>Ready-to-teach lessons</h2>
        <p className="muted">Each one runs from a single screen with the teacher script built in. No prep, and no AI knowledge needed.</p>
        <div className="grid g3">
          {LESSONS.map((l) => (
            <div key={l.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="row spread">
                <span className="pill">{l.module}</span>
                <span className="pill lime">{l.mins} min</span>
              </div>
              <h3 className="marker" style={{ fontSize: 24, fontWeight: 400, margin: 0 }}>{l.title}</h3>
              <p className="small muted" style={{ flex: 1 }}>{l.summary}</p>
              <button onClick={() => setLesson(l)}>Run in cover mode</button>
            </div>
          ))}
        </div>

        <div className="grid g2" style={{ marginTop: 24, alignItems: 'start' }}>
          <Portfolio s={s} />
          <div className="card">
            <h2>AI activity</h2>
            <p className="small muted">Every AI interaction in your class is visible here.</p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {[...s.log.slice(0, 6).map((l) => ({ who: `${l.who} (live)`, text: l.text, when: new Date(l.t).toLocaleTimeString('en-IE', { hour: '2-digit', minute: '2-digit' }) })), ...DEMO_LOG].slice(0, 10).map((l, i) => (
                <li key={i} style={{ padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
                  <div className="row spread small">
                    <b>{l.who}</b>
                    <span className="muted">{l.when}</span>
                  </div>
                  <div className="small">{l.text}</div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      {lesson && <CoverMode lesson={lesson} close={() => setLesson(null)} />}
    </>
  )
}

function Tile({ n, l, accent, warn }: { n: string; l: string; accent?: boolean; warn?: boolean }) {
  return (
    <div className={`card ${accent ? 'lime' : ''}`} style={warn ? { background: '#2a1552', color: '#fff' } : undefined}>
      <div className="marker" style={{ fontSize: 40, lineHeight: 1 }}>{n}</div>
      <div className="small" style={{ opacity: 0.85, marginTop: 6 }}>{l}</div>
    </div>
  )
}

function Toggle({ k, label, desc, disabled }: { k: string; label: string; desc: string; disabled?: boolean }) {
  const on = useStore((s) => s.toggles[k])
  return (
    <div className="row spread" style={{ flexWrap: 'nowrap' }}>
      <div>
        <b>{label}</b>
        <div className="small muted">{desc}</div>
      </div>
      <button className={`switch ${on ? 'on' : ''}`} role="switch" aria-checked={!!on} aria-label={label} disabled={disabled} onClick={() => setState((s) => ({ toggles: { ...s.toggles, [k]: !on } }))} />
    </div>
  )
}

function Portfolio({ s }: { s: State }) {
  const [copied, setCopied] = useState(false)
  const b = s.business
  const badges = ALL_BADGES.filter((x) => s.badges.includes(x.id)).map((x) => x.name)
  const summary = `AI Unleashed Academy: TY portfolio summary
Student: ${s.name || 'Demo student'}
XP: ${s.xp} · Badges: ${badges.join(', ') || 'none yet'}
Project: ${b.name || 'Untitled business'}. Selling ${b.idea || '…'} to ${b.customer || '…'}.
Budget: €${b.budget.reduce((a, x) => a + x.amount, 0)} of €200. Price €${b.price.toFixed(2)}.
Pitch: ${[b.pitch.hook, b.pitch.problem, b.pitch.solution, b.pitch.ask].filter(Boolean).join(' ') || 'not written yet'}`
  return (
    <div className="card">
      <div className="row spread">
        <h2 style={{ margin: 0 }}>TY portfolio export</h2>
        <span className="pill">Live student</span>
      </div>
      <p className="small muted">One summary per student, built from their work. The pilot version exports a PDF with certificate.</p>
      <div className="row" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
        <div style={{ flex: 'none' }}>
          <LogoMark b={b} size={64} />
        </div>
        <pre style={{ whiteSpace: 'pre-wrap', font: '14px/1.55 Lexend, sans-serif', margin: 0, background: 'var(--panel2)', borderRadius: 12, padding: 12, flex: 1 }}>{summary}</pre>
      </div>
      <button
        className="btn-ghost"
        style={{ marginTop: 12 }}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(summary)
            setCopied(true)
          } catch {
            setCopied(false)
          }
        }}
      >
        {copied ? 'Copied' : 'Copy summary'}
      </button>
    </div>
  )
}

function CoverMode({ lesson, close }: { lesson: Lesson; close: () => void }) {
  const [i, setI] = useState(0)
  const [secs, setSecs] = useState(0)
  const [running, setRunning] = useState(true)
  const slide = lesson.slides[i]
  useEffect(() => setSecs(slide.mins * 60), [i, slide.mins])
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => setSecs((x) => Math.max(0, x - 1)), 1000)
    return () => clearInterval(t)
  }, [running])
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setI((x) => Math.min(x + 1, lesson.slides.length - 1))
      if (e.key === 'ArrowLeft') setI((x) => Math.max(x - 1, 0))
      if (e.key === 'Escape') close()
    }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [lesson, close])
  const mm = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`

  return (
    <div className="cover" role="dialog" aria-label={`Cover mode: ${lesson.title}`}>
      <div className="row spread" style={{ padding: '12px clamp(16px, 4vw, 40px)' }}>
        <div className="row">
          <span className="pill" style={{ background: 'rgba(255,255,255,.12)', color: '#fff' }}>{lesson.title}</span>
          <span className="small" style={{ color: '#c9b4ff' }}>Step {i + 1} of {lesson.slides.length}</span>
        </div>
        <div className="row">
          <button className="btn-sm" style={{ background: secs === 0 ? '#d6453d' : 'rgba(255,255,255,.12)' }} onClick={() => setRunning(!running)} aria-label="Pause or resume timer">
            <span className="marker" style={{ fontSize: 20 }}>{mm}</span> {running ? 'Pause' : 'Resume'}
          </button>
          <button className="btn-sm btn-lime" onClick={close}>Exit</button>
        </div>
      </div>
      <div className="slide" key={i}>
        <div style={{ maxWidth: 1000, textAlign: 'center', animation: 'pop .35s ease' }}>
          <h1 style={{ color: '#fff' }}>{slide.title}</h1>
          {slide.body && (
            <p style={{ fontSize: 'clamp(20px, 2.6vw, 30px)', whiteSpace: 'pre-line', color: '#e2d6ff', lineHeight: 1.5 }}>
              {slide.body.split('\n').map((line, k) => (
                <span key={k} style={{ display: 'block' }}>{k === 0 && lesson.slides.length > 1 ? <span className="hl">{line}</span> : line}</span>
              ))}
            </p>
          )}
          {slide.open && (
            <a className="btn btn-lime" href={`#${slide.open}`} onClick={close} style={{ marginTop: 12 }}>
              Students: open this in the portal
            </a>
          )}
        </div>
      </div>
      <div className="script">
        <div style={{ flex: 1, minWidth: 240 }}>
          <span className="tiny" style={{ color: 'var(--lime)', fontWeight: 700 }}>Teacher script · {slide.mins} min</span>
          <p style={{ margin: '4px 0 0', color: '#efe8ff' }}>{slide.script}</p>
        </div>
        <div className="row">
          <button className="btn-ghost" style={{ color: '#fff' }} disabled={i === 0} onClick={() => setI(i - 1)}>← Back</button>
          {i < lesson.slides.length - 1 ? <button className="btn-lime" onClick={() => setI(i + 1)}>Next →</button> : <button className="btn-lime" onClick={close}>Finish lesson</button>}
        </div>
      </div>
    </div>
  )
}
