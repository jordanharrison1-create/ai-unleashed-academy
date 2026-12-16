import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CountUp, Icon, Mark, NeuralField, Reveal, Ring, Tilt, VideoSlot } from '../components/ui'
import { ACTIVITIES, ALIGNMENT, ALL_BADGES, COVERAGE, FRAMEWORKS, MODULES, DEMO_CLASS, DEMO_LOG, ENGAGEMENT, MISCONCEPTIONS, SCHEME, SKILLS, VIDEOS, type Student } from '../data/content'
import { LESSONS, type Lesson } from '../data/lessons'
import { getState, setState, today, useStore, type State } from '../store'
import { LogoMark } from './Business'
import { STATEMENTS } from '../components/confidence'
import { Radar, skillScores } from './StudentHome'
import { AiActivity, LiveClassBar, ManageStudents, lastSeenLabel, rosterState, useTeacherLive } from './TeacherLive'
import { getBackend } from '../api/client'
import { nudgeStudent, updateClassSettings } from '../api/sync'

const STATUS = ['Not started', 'In progress', 'Done', 'Stuck']

function liveStudent(s: State): Student {
  const has = (p: string) => Object.keys(s.done).filter((k) => k.startsWith(p)).length
  const st = (n: number, of: number) => (n >= of ? 2 : n > 0 ? 1 : 0)
  const aorN = s.aiOrReal.day === today() ? Object.keys(s.aiOrReal.answers).length : 0
  return {
    name: `${s.name || 'Demo student'} (live)`,
    xp: s.xp,
    status: [st(has('launch:'), 8), st(has('brain:'), 4), st(has('lm:'), 4), st(has('gym:'), 2), st(has('hunt:'), 3), st(aorN, 5), st(['what:day', 'what:rules', 'what:myths'].filter((k) => s.done[k]).length, 3), st(['bias:spot', 'bias:proxy', 'bias:fair'].filter((k) => s.done[k]).length, 3), st(['log:learn', 'log:decide', 'log:entry'].filter((k) => s.done[k]).length, 3), st(['future:energy', 'future:jobs', 'reflect:career'].filter((k) => s.done[k]).length, 3), st(['build:spec', 'build:app', 'build:fix'].filter((k) => s.done[k]).length, 3), st(has('biz:'), 6)],
    aor: s.aiOrReal.day === today() ? Object.values(s.aiOrReal.answers).filter(Boolean).length * 20 : 0,
    lastSeen: 'Now',
  }
}

export default function Teacher() {
  const s = useStore((x) => x)
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const live = useTeacherLive()
  const realClass = live.cls && live.roster ? live.roster : null
  const [nudged, setNudgedRaw] = useState<string[]>([])
  const setNudged = (f: string[] | ((n: string[]) => string[])) => setNudgedRaw((prev) => {
    const next = typeof f === 'function' ? f(prev) : f
    const added = next.filter((n) => !prev.includes(n))
    if (realClass && live.cls) {
      // Real class: the nudge goes to the student's dashboard through the server
      for (const n of added) {
        const st = students.find((x) => x.name === n)
        if (!st?.id) continue
        const j = st.status.findIndex((v) => v !== 2)
        void nudgeStudent(live.cls.id, st.id, j >= 0 ? `Keep going with ${ACTIVITIES[j].label}. You've got this.` : 'Brilliant work. Try the final boss next.')
      }
      return next
    }
    const liveName = added.find((n) => n.includes('(live)'))
    if (liveName) {
      const st = liveStudent(getState())
      const j = st.status.findIndex((v) => v !== 2)
      setState(() => ({ nudge: { text: j >= 0 ? `Keep going with ${ACTIVITIES[j].label}. You've got this.` : 'Brilliant work. Try the final boss next.', t: Date.now() } }))
    }
    return next
  })
  const [filter, setFilter] = useState<number | null>(null)
  const [open, setOpen] = useState<Student | null>(null)
  const students = useMemo(
    () => (realClass ? realClass.map((r) => ({ ...liveStudent(rosterState(r)), name: r.name, id: r.id, lastSeen: lastSeenLabel(r.lastSeen) })) : [liveStudent(s), ...DEMO_CLASS]),
    [s, realClass],
  )
  const noStudents = students.length === 0
  // Daily active students over the last 20 school days, from each student's saved activity days
  const engagement = useMemo(() => {
    if (!realClass) return ENGAGEMENT
    const days: string[] = []
    const d = new Date()
    while (days.length < 20) {
      if (d.getDay() !== 0 && d.getDay() !== 6) days.unshift(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)
      d.setDate(d.getDate() - 1)
    }
    return days.map((day) => realClass.filter((r) => ((r.state?.streakDays as string[] | undefined) ?? []).includes(day)).length)
  }, [realClass])
  const lastWeek = engagement.slice(-10, -5).reduce((a, b) => a + b, 0)
  const trend = lastWeek ? Math.round((engagement.slice(-5).reduce((a, b) => a + b, 0) / lastWeek - 1) * 100) : null
  // Portfolio and rubric look at one student at a time in a real class
  const [focusId, setFocusId] = useState<string | null>(null)
  const focus = realClass ? realClass.find((r) => r.id === focusId) ?? realClass[0] : null
  const focusState = focus ? rosterState(focus) : s
  const activity = realClass
    ? realClass
        .flatMap((r) => ((r.state?.log as State['log'] | undefined) ?? []).map((l) => ({ who: r.name, text: l.text, t: l.t })))
        .sort((a, b) => b.t - a.t)
        .slice(0, 9)
        .map((l) => ({ who: l.who, text: l.text, when: new Date(l.t).toLocaleString('en-IE', { weekday: 'short', hour: '2-digit', minute: '2-digit' }), live: true }))
    : [...s.log.slice(0, 6).map((l) => ({ who: `${l.who} (live)`, text: l.text, when: new Date(l.t).toLocaleTimeString('en-IE', { hour: '2-digit', minute: '2-digit' }), live: true })), ...DEMO_LOG.map((l) => ({ ...l, live: false }))].slice(0, 9)
  const stuck = students.filter((x) => x.status.includes(3) || x.lastSeen === 'Last week')
  const doneCells = students.reduce((a, x) => a + x.status.filter((v) => v === 2).length, 0)
  const pct = noStudents ? 0 : Math.round((doneCells / (students.length * ACTIVITIES.length)) * 100)
  const avgAor = noStudents ? 0 : Math.round(students.reduce((a, x) => a + x.aor, 0) / students.length)
  const active = students.filter((x) => x.lastSeen === 'Today' || x.lastSeen === 'Now').length
  const shown = filter === null ? students : students.filter((x) => x.status.includes(filter))
  // class skill profile: sample class average blended with the live student
  const classSkills = useMemo(() => {
    if (realClass) {
      const all = realClass.map((r) => skillScores(rosterState(r)))
      return Object.fromEntries(SKILLS.map((k) => [k.id, all.length ? all.reduce((a, x) => a + x[k.id], 0) / all.length : 0]))
    }
    const live = skillScores(s)
    const base: Record<string, number> = { prompting: 0.68, research: 0.52, build: 0.61, image: 0.47, factcheck: 0.41 }
    return Object.fromEntries(SKILLS.map((k) => [k.id, (base[k.id] * 24 + live[k.id]) / 25]))
  }, [s, realClass])

  return (
    <>
      <LiveClassBar />
      <section className="hero grain">
        <NeuralField density={0.8} />
        <div className="wrap" style={{ paddingBlock: 'clamp(36px, 6vw, 70px)' }}>
          <div className="row spread" style={{ alignItems: 'flex-end' }}>
            <div className="reveal">
              {live.cls ? (
                <>
                  <div className="label">Your class · join code <span style={{ letterSpacing: '.08em' }}>{live.cls.code}</span></div>
                  <h1 style={{ margin: '12px 0 8px' }}>{live.cls.name}</h1>
                  <p style={{ maxWidth: 600, margin: 0 }}>{noStudents ? `No students yet. Put ${live.cls.code} on the board, or print the join poster from Class setup.` : `${students.length} student${students.length === 1 ? '' : 's'}. Progress updates live as they work.`}</p>
                </>
              ) : (
                <>
                  <div className="label">Demo class · code UNL-4821 · Tuesday double</div>
                  <h1 style={{ margin: '12px 0 8px' }}>
                    TY Group <em className="goldtext">A</em>
                  </h1>
                  <p style={{ maxWidth: 600, margin: 0 }}>{students.length} students. The highlighted row is live: play any lab in the student view and watch it update here. Everyone else is sample data.</p>
                </>
              )}
            </div>
            <div className="row reveal" style={{ animationDelay: '.15s' }}>
              <button className="btn-gold" onClick={() => setLesson(LESSONS[0])} style={{ minHeight: 52 }}>
                <Icon id="play" size={18} /> Run a lesson now
              </button>
              <a className="btn btn-ghost" href="#welcome" style={{ minHeight: 52 }}>Student view</a>
              <a className="btn btn-ghost" href="#class-setup" style={{ minHeight: 52 }}>Set up a class</a>
              <a className="btn btn-ghost" href="#families" style={{ minHeight: 52 }}>Parent &amp; staff packs</a>
            </div>
          </div>
          <div className="grid g4" style={{ marginTop: 34 }}>
            {[
              [active, `/${students.length}`, 'active today', 'users'],
              [pct, '%', 'of lab work complete', 'check'],
              [avgAor, '%', 'average AI or Real? score', 'spotter'],
              [stuck.length, '', 'students need a nudge', 'bolt'],
            ].map(([n, suf, l, ic], i) => (
              <div key={l as string} className="reveal" style={{ animationDelay: `${0.1 + i * 0.08}s`, borderRadius: 20, padding: '20px 22px', background: 'linear-gradient(160deg, rgba(123,63,228,.18), rgba(123,63,228,.12))', boxShadow: 'inset 0 0 0 1px rgba(167,123,255,.22)' }}>
                <div className="row spread">
                  <div className="serif" style={{ fontSize: 46, lineHeight: 1 }}>
                    <CountUp to={n as number} />
                    <span className="goldtext" style={{ fontSize: 26 }}>{suf}</span>
                  </div>
                  <Icon id={ic as string} size={22} style={{ color: 'var(--gold-hi)' }} />
                </div>
                <div className="small muted" style={{ marginTop: 6 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <TeacherStart openLesson={() => setLesson(LESSONS[0])} />
      <section className="wrap section" style={{ paddingBottom: 0 }}>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))' }}>
          <Reveal className="card">
            <div className="label">Class skill profile</div>
            <h3 style={{ marginTop: 8 }}>{skillHeadline(classSkills)}</h3>
            <Radar scores={classSkills} size={300} />
          </Reveal>
          <Reveal delay={100} className="card">
            <div className="label">Engagement · last 4 weeks</div>
            <h3 style={{ marginTop: 8 }}>
              <CountUp to={engagement.slice(-5).reduce((a, b) => a + b, 0)} /> sessions this week{trend !== null && <>, <em>{trend >= 0 ? 'up' : 'down'} {Math.abs(trend)}%</em></>}
            </h3>
            <Spark data={engagement} />
            <p className="tiny muted" style={{ margin: '8px 0 0' }}>Daily active students. Gaps are weekends.{realClass ? '' : ' Sample data.'}</p>
          </Reveal>
          <Reveal delay={200} className="card navy on-navy">
            <div className="label">Misconceptions to address</div>
            <div className="stack" style={{ marginTop: 14 }}>
              {MISCONCEPTIONS.map((m) => (
                <a key={m.text} href={`#${m.route}`} className="row" style={{ flexWrap: 'nowrap', alignItems: 'flex-start', textDecoration: 'none', gap: 14 }}>
                  <span className="serif goldtext" style={{ fontSize: 34, lineHeight: 1, width: 64, flex: 'none' }}>{m.pct}%</span>
                  <span>
                    <span style={{ display: 'block' }}>{m.text}</span>
                    <span className="tiny muted">Try: {m.fix}</span>
                  </span>
                </a>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="wrap section" style={{ paddingBottom: 0 }}>
        <Reveal className="card">
          <div className="row spread">
            <div>
              <div className="label">Class progress</div>
              <h2 style={{ margin: '6px 0 0' }}>Who's where</h2>
            </div>
            <div className="row" style={{ gap: 6 }}>
              {[null, 2, 1, 3].map((f) => (
                <button key={String(f)} className={`chip ${filter === f ? 'on' : ''}`} onClick={() => setFilter(f)}>
                  {f === null ? 'Everyone' : STATUS[f]}
                </button>
              ))}
            </div>
          </div>
          <div className="scroll" style={{ marginTop: 16 }}>
            <table className="progress-table" style={{ minWidth: 1180 }}>
              <thead>
                <tr>
                  <th className="sticky-col">Student</th>
                  {ACTIVITIES.map((a) => (
                    <th key={a.id}>{a.label}</th>
                  ))}
                  <th>XP</th>
                  <th>Last seen</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((st, i) => (
                  <tr key={st.name} style={{ background: st.lastSeen === 'Now' ? 'color-mix(in srgb, var(--gold) 12%, transparent)' : undefined, animation: `rise .5s ${Math.min(i, 12) * 30}ms both` }}>
                    <td className="sticky-col" style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                      <button className="linkish" onClick={() => setOpen(st)} aria-label={`Open ${st.name}'s progress`}>{st.name}</button>
                    </td>
                    {st.status.map((v, j) => (
                      <td key={j}>
                        <span className={`heat h${v}`} title={STATUS[v]}>{v === 2 ? 'Done' : v === 3 ? 'Stuck' : v === 1 ? 'Going' : ''}</span>
                      </td>
                    ))}
                    <td className="serif" style={{ fontSize: 17 }}>{st.xp}</td>
                    <td className="small muted" style={{ whiteSpace: 'nowrap' }}>{st.lastSeen}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </section>

      <section className="wrap section" style={{ paddingBottom: 0 }}>
        <div className="grid g2" style={{ alignItems: 'start' }}>
          <Reveal className="card">
            <div className="label">Needs a nudge</div>
            <p className="small muted" style={{ marginTop: 6 }}>Stuck on a step, or not seen this week.</p>
            <div style={{ display: 'grid', gap: 12 }}>
              {stuck.slice(0, 6).map((st) => {
                const j = st.status.indexOf(3)
                const sent = nudged.includes(st.name)
                return (
                  <div key={st.name} className="row spread" style={{ flexWrap: 'nowrap', paddingBottom: 12, borderBottom: '1px solid var(--line)' }}>
                    <div className="row" style={{ flexWrap: 'nowrap' }}>
                      <span style={{ width: 38, height: 38, borderRadius: '50%', background: 'var(--navy)', color: 'var(--gold-hi)', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 14, flex: 'none' }}>{st.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>
                      <div>
                        <b>{st.name}</b>
                        <div className="small muted">{j >= 0 ? `Stuck on ${ACTIVITIES[j].label}` : `Last seen ${st.lastSeen.toLowerCase()}`}</div>
                      </div>
                    </div>
                    <button className={`btn-sm ${sent ? 'btn-ghost' : ''}`} disabled={sent} onClick={() => setNudged([...nudged, st.name])}>
                      {sent ? <><Icon id="check" size={16} /> Sent</> : 'Nudge'}
                    </button>
                  </div>
                )
              })}
            </div>
            <p className="tiny muted" style={{ marginTop: 10, marginBottom: 0 }}>Nudges appear on the student's dashboard. Nothing is emailed.</p>
          </Reveal>
          <Reveal delay={100} className="card">
            <div className="row spread">
              <div className="label">Safety controls</div>
              <Icon id="shield" size={24} style={{ color: 'var(--gold)' }} />
            </div>
            <p className="small muted" style={{ marginTop: 6 }}>Every AI feature goes through the school-safe gateway. Switch any of them off for your class, instantly.</p>
            <div style={{ display: 'grid', gap: 16 }}>
              <Toggle k="coach" label="Prompt Gym coach" desc="AI feedback on student prompts" />
              <Toggle k="camera" label="Webcam in Build a Brain" desc="Video stays on the device and is never uploaded" />
              <Toggle k="leaderboard" label="Class leaderboard" desc="Show first names and scores for AI or Real?" />
              <Toggle k="gemini" label="Open in school Gemini" desc="Students take a prompt to your school's Gemini, then paste the answer back to judge it. Only if your school allows students to use it." />
              <Toggle k="copilot" label="Open in school Copilot" desc="The same with your school's Microsoft Copilot Chat (students 13+). Only if your school allows students to use it." />
              <Toggle
                k="chatgpt"
                label="Open in ChatGPT"
                desc="The same hand-off to ChatGPT. Off by default."
                warn="ChatGPT runs on students' own personal accounts, not a school one, so you can't see or manage them. OpenAI's terms require users to be 13 or over, with a parent or guardian's permission under 18. Check your school's AI policy and parents' consent before relying on it. Gemini or Copilot on school accounts is the safer choice where your school has them."
              />
              <Toggle k="liveAI" label="Live AI answers" desc={live.signedIn && live.config?.ai ? 'Real AI answers in Prompt Gym, through the school-safe gateway. Off by default.' : 'Turns on once the school-safe gateway is connected. Off by default.'} disabled={!(live.signedIn && live.config?.ai)} />
            </div>
          </Reveal>
        </div>
      </section>

      {live.cls && realClass && (
        <section className="wrap section grid g2" style={{ paddingBottom: 0, alignItems: 'start' }}>
          <ManageStudents classId={live.cls.id} roster={realClass} reload={live.reload} />
          <AiActivity classId={live.cls.id} />
        </section>
      )}

      <section className="wrap section" style={{ paddingBottom: 0 }}>
        <Reveal>
          <div className="label">Ready-to-teach lessons</div>
          <h2 style={{ marginTop: 8 }}>Run any lesson from one screen</h2>
          <p className="muted" style={{ maxWidth: 680 }}>Each lesson has slides, timings and a teacher script built in, so a cover teacher can run it with ten minutes' notice and no AI knowledge.</p>
          <div style={{ maxWidth: 560, marginBlock: 8 }}>
            <VideoSlot v={VIDEOS.teacher} />
          </div>
        </Reveal>
        <div className="grid g3" style={{ marginTop: 16 }}>
          {LESSONS.map((l, i) => (
            <Reveal key={l.id} delay={(i % 3) * 90}>
              <Tilt className={`card ${i === 0 ? 'navy on-navy' : ''}`} style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="row spread">
                  <span className={`pill ${i === 0 ? 'line' : ''}`}>{l.module}</span>
                  <span className="serif" style={{ fontSize: 22 }}>{l.mins}<span className="tiny muted"> min</span></span>
                </div>
                <h3 style={{ margin: '6px 0 0', fontSize: 25 }}>{l.title}</h3>
                <p className="small muted" style={{ flex: 1, margin: 0 }}>{l.summary}</p>
                <div className="row spread">
                  <span className="tiny muted">{l.slides.length} steps</span>
                  <button className={i === 0 ? 'btn-gold btn-sm' : 'btn-sm'} onClick={() => setLesson(l)}>
                    <Icon id="play" size={16} /> Cover mode
                  </button>
                </div>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="wrap section" style={{ paddingBottom: 0 }}>
        <Reveal className="card">
          <div className="row spread">
            <div>
              <div className="label">Scheme of work</div>
              <h2 style={{ margin: '6px 0 0' }}>A 12-week TY module, ready to go</h2>
            </div>
            <div className="row tiny" style={{ gap: 14 }}>
              <span className="row" style={{ gap: 6 }}><i style={{ width: 12, height: 12, borderRadius: 4, background: 'var(--navy)' }} />Core</span>
              <span className="row" style={{ gap: 6 }}><i style={{ width: 12, height: 12, borderRadius: 4, background: 'var(--goldgrad)' }} />Lab</span>
              <span className="row" style={{ gap: 6 }}><i style={{ width: 12, height: 12, borderRadius: 4, background: '#2f7fd8' }} />Project</span>
            </div>
          </div>
          <div className="scroll" style={{ marginTop: 18 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, minmax(84px, 1fr))', gap: 8, minWidth: 1060 }}>
              {SCHEME.map((w, i) => (
                <div key={w.wk} style={{ animation: `rise .6s ${i * 60}ms both`, minWidth: 0 }}>
                  <div className="tiny muted" style={{ fontWeight: 700 }}>Week {w.wk}</div>
                  <div style={{ marginTop: 6, borderRadius: 14, padding: '10px 10px', minHeight: 96, background: w.kind === 'lab' ? 'var(--goldgrad)' : w.kind === 'project' ? '#2f7fd8' : 'var(--navy)', color: w.kind === 'lab' ? '#15121f' : 'var(--cream)' }}>
                    <div className="serif" style={{ fontSize: 15, opacity: 0.8 }}>{w.mod}</div>
                    <div style={{ fontWeight: 700, fontSize: 13, lineHeight: 1.25, hyphens: 'manual' }}>{w.title}</div>
                  </div>
                </div>
              ))}
              <div style={{ gridColumn: '6 / 12', marginTop: 2, borderRadius: 14, padding: '10px 14px', background: '#2f7fd8', color: 'var(--cream)', animation: 'rise .6s .7s both' }}>
                <span className="serif" style={{ fontSize: 15, opacity: 0.85 }}>P1 </span>
                <b style={{ fontSize: 14 }}>€200 business project</b>
                <span className="tiny" style={{ opacity: 0.85 }}> · the second lesson each week, weeks 6 to 11, pitched at the Expo</span>
              </div>
            </div>
          </div>
          <div className="grid g4" style={{ marginTop: 22 }}>
            {ALIGNMENT.map((a) => (
              <div key={a.h} style={{ borderTop: '1px solid var(--gold)', paddingTop: 10 }}>
                <b className="small">{a.h}</b>
                <div className="tiny muted">{a.t}</div>
              </div>
            ))}
          </div>
          <Coverage />
        </Reveal>
      </section>

      <section className="wrap section">
        <div className="grid g2" style={{ alignItems: 'start' }}>
          <div className="stack" style={{ gap: 12 }}>
            {realClass && realClass.length > 0 && (
              <label className="row card flat" style={{ gap: 10, padding: 12 }}>
                <b className="small">Portfolio and rubric for</b>
                <select value={focus?.id ?? ''} onChange={(e) => setFocusId(e.target.value)}>
                  {realClass.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </label>
            )}
            <Portfolio s={focusState} />
          </div>
          <Reveal delay={100} className="card">
            <div className="label">AI activity</div>
            <p className="small muted" style={{ marginTop: 6 }}>Every AI interaction in your class, visible to you.</p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {activity.length === 0 && <li className="small muted" style={{ padding: '10px 0' }}>Nothing yet. Activity appears here as students work.</li>}
              {activity.map((l, i) => (
                <li key={i} style={{ padding: '10px 0', borderBottom: '1px solid var(--line)', display: 'grid', gridTemplateColumns: 'auto minmax(0,1fr) auto', gap: 12, alignItems: 'start' }}>
                  <span style={{ width: 8, height: 8, borderRadius: 99, background: l.live ? 'var(--gold)' : 'var(--line)', marginTop: 8 }} />
                  <div>
                    <b className="small">{l.who}</b>
                    <div className="small">{l.text}</div>
                  </div>
                  <span className="tiny muted">{l.when}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
        <div className="stack" style={{ marginTop: 24, gap: 24 }}>
          <ExitTickets s={s} real={realClass ? realClass.map(rosterState) : null} />
          <Rubric s={focusState} />
          <Impact s={s} />
        </div>
      </section>
      {open && createPortal(<StudentPanel st={open} all={students} nudged={nudged.includes(open.name)} onNudge={() => setNudged((n) => [...n, open.name])} close={() => setOpen(null)} openLesson={(l) => { setOpen(null); setLesson(l) }} />, document.body)}
      {lesson && createPortal(<CoverMode lesson={lesson} close={() => setLesson(null)} />, document.body)}
    </>
  )
}

function Spark({ data }: { data: number[] }) {
  const ref = useRef<SVGPathElement>(null)
  const W = 320, H = 120, max = Math.max(...data)
  const pts = data.map((v, i) => [(i / (data.length - 1)) * W, H - 8 - (v / max) * (H - 20)])
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')
  useEffect(() => {
    const p = ref.current
    if (!p) return
    const len = p.getTotalLength()
    p.style.strokeDasharray = `${len}`
    p.style.strokeDashoffset = `${len}`
    requestAnimationFrame(() => {
      p.style.transition = 'stroke-dashoffset 1.6s cubic-bezier(.2,.8,.2,1)'
      p.style.strokeDashoffset = '0'
    })
  }, [])
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block', marginTop: 10 }} role="img" aria-label="Daily active students over four weeks, rising">
      <defs>
        <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7b3fe4" stopOpacity=".35" />
          <stop offset="1" stopColor="#7b3fe4" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L${W},${H} L0,${H} Z`} fill="url(#sg)" />
      <path ref={ref} d={d} fill="none" stroke="#7b3fe4" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="4.5" fill="#7b3fe4">
        <animate attributeName="r" values="4;7;4" dur="2s" repeatCount="indefinite" />
      </circle>
    </svg>
  )
}

function Toggle({ k, label, desc, disabled, warn }: { k: string; label: string; desc: string; disabled?: boolean; warn?: string }) {
  const on = useStore((s) => s.toggles[k])
  return (
    <div>
    <div className="row spread" style={{ flexWrap: 'nowrap' }}>
      <div>
        <b>{label}</b>
        <div className="small muted">{desc}</div>
      </div>
      <button
        className={`switch ${on ? 'on' : ''}`}
        role="switch"
        aria-checked={!!on}
        aria-label={label}
        disabled={disabled}
        onClick={() => {
          const b = getBackend()
          // Signed-in teacher: the switch changes the class on the server, so it reaches every student
          if (b.status === 'online' && b.me?.user?.kind === 'teacher' && b.activeClass) void updateClassSettings(b.activeClass, { [k]: !on })
          else setState((s) => ({ toggles: { ...s.toggles, [k]: !on } }))
        }}
      />
    </div>
    {on && warn && <p className="small" role="note" style={{ margin: '8px 0 0', padding: '10px 12px', borderRadius: 12, background: '#fff3c4' }}>{warn}</p>}
    </div>
  )
}

function Portfolio({ s }: { s: State }) {
  const [copied, setCopied] = useState(false)
  const b = s.business
  const badges = ALL_BADGES.filter((x) => s.badges.includes(x.id)).map((x) => x.name)
  const refl = Object.entries(s.reflections ?? {})
  const summary = `AI Unleashed Academy: TY portfolio summary
Student: ${s.name || 'Demo student'} · ${s.xp} XP
Medals: ${badges.join(', ') || 'none yet'}
Project: ${b.name || 'Untitled business'}. Selling ${b.idea || '…'} to ${b.customer || '…'}. Budget €${b.budget.reduce((a, x) => a + x.amount, 0)} of €200, price €${b.price.toFixed(2)}.
Pitch: ${[b.pitch.hook, b.pitch.problem, b.pitch.solution, b.pitch.ask].filter(Boolean).join(' ') || 'not written yet'}
Reflections: ${refl.length ? refl.map(([k, v]) => `[${k}] ${v}`).join(' | ') : 'none yet'}`
  return (
    <Reveal className="card">
      <div className="row spread">
        <div className="label">TY portfolio</div>
        <span className="pill">Live student</span>
      </div>
      <div className="row" style={{ flexWrap: 'nowrap', marginTop: 14, gap: 16 }}>
        <div style={{ flex: 'none', borderRadius: 18, overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
          <LogoMark b={b} size={72} />
        </div>
        <div>
          <h3 style={{ margin: 0 }}>{s.name || 'Demo student'}</h3>
          <div className="small muted">{badges.length} medals · {refl.length} reflections · {b.name || 'project not started'}</div>
        </div>
        <Ring value={Math.min(1, (badges.length + refl.length) / 14)} size={58} stroke={5}>
          <span className="tiny" style={{ fontWeight: 800 }}>{Math.round(Math.min(1, (badges.length + refl.length) / 14) * 100)}%</span>
        </Ring>
      </div>
      <pre style={{ whiteSpace: 'pre-wrap', font: '13.5px/1.6 Manrope, sans-serif', margin: '16px 0 0', background: 'var(--paper2)', borderRadius: 14, padding: 14, maxHeight: 220, overflow: 'auto' }}>{summary}</pre>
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
      <p className="tiny muted" style={{ margin: '8px 0 0' }}>Students print their own portfolio and certificate from the <a href="#portfolio">Portfolio page</a>.</p>
    </Reveal>
  )
}

const LEVELS = ['Emerging', 'Developing', 'Secure', 'Excelling']
const CRITERIA: { id: string; name: string; what: string; evidence: (s: State) => number }[] = [
  { id: 'understand', name: 'Understands AI', what: 'Explains how AI learns from data and predicts, and where it fails.', evidence: (s) => ['what:myths', 'what:rules', 'brain:teach', 'lm:play', 'lm:temp'].filter((k) => s.done[k]).length / 5 },
  { id: 'use', name: 'Uses AI well', what: 'Writes clear prompts, builds with AI and checks the output.', evidence: (s) => (Object.keys(s.done).filter((k) => k.startsWith('gym:')).length / 3 + (s.done['build:fix'] ? 1 : 0) + (s.done['biz:site'] ? 1 : 0)) / 3 },
  { id: 'critical', name: 'Thinks critically and ethically', what: 'Spots errors, fakes and bias, and uses AI honestly.', evidence: (s) => ['hunt:found', 'hunt:cite', 'bias:fair', 'log:decide', 'log:entry'].filter((k) => s.done[k]).length / 5 },
  { id: 'reflect', name: 'Reflects and creates', what: 'Reflects in depth and carries a project from idea to pitch.', evidence: (s) => (Object.keys(s.reflections ?? {}).length / 6 + Object.keys(s.done).filter((k) => k.startsWith('biz:')).length / 6) / 2 },
]

/** TY assessment rubric: the portal suggests a level from evidence, the teacher decides. */
function Rubric({ s }: { s: State }) {
  const [pick, setPick] = useState<Record<string, number>>({})
  const [note, setNote] = useState('')
  const suggest = (v: number) => (v >= 0.85 ? 3 : v >= 0.5 ? 2 : v > 0.1 ? 1 : 0)
  return (
    <Reveal className="card">
      <div className="row spread">
        <div>
          <div className="label">TY assessment rubric</div>
          <h3 style={{ margin: '8px 0 0' }}>{s.name || 'Demo student'} (live)</h3>
        </div>
        <span className="small muted" style={{ maxWidth: 360 }}>The portal suggests a level from the evidence (outlined). You make the call.</span>
      </div>
      <div className="scroll" style={{ marginTop: 14 }}>
        <table style={{ minWidth: 760 }}>
          <thead>
            <tr>
              <th>Criterion</th>
              {LEVELS.map((l) => <th key={l}>{l}</th>)}
            </tr>
          </thead>
          <tbody>
            {CRITERIA.map((c) => {
              const sug = suggest(c.evidence(s))
              const chosen = pick[c.id] ?? sug
              return (
                <tr key={c.id}>
                  <td style={{ maxWidth: 260 }}>
                    <b>{c.name}</b>
                    <div className="tiny muted">{c.what}</div>
                  </td>
                  {LEVELS.map((l, i) => (
                    <td key={l}>
                      <button className="btn-sm" aria-pressed={chosen === i} aria-label={`${c.name}: ${l}${i === sug ? ' (suggested)' : ''}`} onClick={() => setPick({ ...pick, [c.id]: i })}
                        style={{ width: '100%', background: chosen === i ? '#d8f65a' : 'transparent', color: '#15121f', boxShadow: i === sug ? 'inset 0 0 0 2px #7b3fe4' : 'inset 0 0 0 1px var(--line)' }}>
                        {chosen === i ? '✓' : '·'}
                      </button>
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <label htmlFor="rub-note" style={{ marginTop: 12, display: 'block' }}>Comment for the student's TY report</label>
      <textarea id="rub-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Excellent work spotting bias; next step is to reference sources more carefully." />
    </Reveal>
  )
}

/** Pilot impact: class confidence before and after, from the two student check-ins. */
function Impact({ s }: { s: State }) {
  const BEFORE = [2.1, 1.8, 1.9, 2.2, 2.4]
  const AFTER = [4.0, 3.9, 3.7, 3.8, 4.2]
  const n = 24
  const mix = (base: number[], live?: number[]) => base.map((b, i) => (live ? (b * n + live[i]) / (n + 1) : b))
  const before = mix(BEFORE, s.confidence?.start)
  const after = mix(AFTER, s.confidence?.end)
  const gain = Math.round(((after.reduce((a, b) => a + b, 0) - before.reduce((a, b) => a + b, 0)) / before.reduce((a, b) => a + b, 0)) * 100)
  return (
    <Reveal className="card">
      <div className="row spread">
        <div className="label">Pilot impact</div>
        <span className="pill">Sample class + live student</span>
      </div>
      <h3 style={{ margin: '10px 0 2px' }}>Student confidence: <span className="goldtext">+{gain}%</span></h3>
      <p className="small muted" style={{ margin: '0 0 12px' }}>Average self-rating (1 to 5) at the start check-in and the final check-in. Ready to share with your principal and parents.</p>
      <div style={{ display: 'grid', gap: 12 }}>
        {STATEMENTS.map((st, i) => (
          <div key={i}>
            <div className="small" style={{ fontWeight: 600 }}>{st}</div>
            <div style={{ display: 'grid', gap: 3, marginTop: 4 }}>
              <div className="bar" style={{ height: 10 }} title={`Before ${before[i].toFixed(1)}`}><i style={{ width: `${(before[i] / 5) * 100}%`, background: '#cbbfe8' }} /></div>
              <div className="bar" style={{ height: 10 }} title={`After ${after[i].toFixed(1)}`}><i style={{ width: `${(after[i] / 5) * 100}%`, background: '#7b3fe4' }} /></div>
            </div>
            <div className="tiny muted">{before[i].toFixed(1)} → <b>{after[i].toFixed(1)}</b></div>
          </div>
        ))}
      </div>
      <div className="row tiny" style={{ gap: 14, marginTop: 10 }}>
        <span className="row" style={{ gap: 6 }}><i style={{ width: 12, height: 12, borderRadius: 3, background: '#cbbfe8', display: 'inline-block' }} /> Start of course</span>
        <span className="row" style={{ gap: 6 }}><i style={{ width: 12, height: 12, borderRadius: 3, background: '#7b3fe4', display: 'inline-block' }} /> End of course</span>
      </div>
    </Reveal>
  )
}

function CoverMode({ lesson, close }: { lesson: Lesson; close: () => void }) {
  const [i, setI] = useState(0)
  const [secs, setSecs] = useState(lesson.slides[0].mins * 60)
  const [running, setRunning] = useState(true)
  const slide = lesson.slides[i]
  const total = slide.mins * 60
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
  const lines = slide.body.split('\n').filter(Boolean)

  return (
    <div className="cover grain" role="dialog" aria-label={`Cover mode: ${lesson.title}`}>
      <NeuralField density={0.6} />
      <div className="row spread" style={{ padding: '14px clamp(16px, 4vw, 44px)', position: 'relative' }}>
        <div className="row">
          <Mark size={40} />
          <div>
            <div className="small" style={{ fontWeight: 700 }}>{lesson.title}</div>
            <div className="tiny muted">{lesson.module}</div>
          </div>
        </div>
        <div className="row">
          <button className="btn-ghost btn-sm" onClick={() => setRunning(!running)} aria-label="Pause or resume timer" style={{ color: secs === 0 ? '#ff9b8a' : 'var(--cream)' }}>
            <Ring value={secs / total} size={30} stroke={3} track="rgba(123,63,228,.25)" />
            <span className="serif" style={{ fontSize: 20 }}>{mm}</span>
            <span className="tiny">{running ? 'Pause' : 'Resume'}</span>
          </button>
          <button className="btn-gold btn-sm" onClick={close}>Exit</button>
        </div>
      </div>
      <div className="slide" key={i}>
        <div style={{ maxWidth: 1040, textAlign: 'center' }}>
          <div className="label reveal" style={{ justifyContent: 'center' }}>Step {i + 1} of {lesson.slides.length}</div>
          <h1 className="reveal" style={{ marginTop: 16, animationDelay: '.08s' }}>{slide.title}</h1>
          {lines.map((line, k) => (
            <p key={k} className="reveal serif" style={{ fontSize: 'clamp(20px, 2.6vw, 32px)', margin: '6px 0', color: k === 0 ? 'var(--gold-hi)' : 'var(--cream)', animationDelay: `${0.25 + k * 0.15}s` }}>
              {line}
            </p>
          ))}
          {slide.open && (
            <a className="btn btn-gold reveal" href={`#${slide.open}`} onClick={close} style={{ marginTop: 22, animationDelay: '.6s' }}>
              Open it in the portal <Icon id="arrow" size={18} />
            </a>
          )}
        </div>
      </div>
      <div className="script" style={{ position: 'relative' }}>
        <div className="stepper" style={{ position: 'absolute', top: -3, left: 0, right: 0, gap: 3 }}>
          {lesson.slides.map((_, k) => (
            <button key={k} aria-label={`Go to step ${k + 1}`} className={k === i ? 'on' : k < i ? 'done' : ''} onClick={() => setI(k)} style={{ borderRadius: 0, height: 3 }} />
          ))}
        </div>
        <div style={{ flex: 1, minWidth: 240 }}>
          <span className="label">Teacher script · {slide.mins} min</span>
          <p style={{ margin: '6px 0 0', color: '#e6ecf1', fontSize: 17 }}>{slide.script}</p>
        </div>
        <div className="row on-navy">
          <button className="btn-ghost" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
          {i < lesson.slides.length - 1 ? (
            <button className="btn-gold" onClick={() => setI(i + 1)}>
              Next <Icon id="arrow" size={18} />
            </button>
          ) : (
            <button className="btn-gold" onClick={close}>Finish lesson</button>
          )}
        </div>
      </div>
    </div>
  )
}

function Coverage() {
  const cols = [...FRAMEWORKS.U.map((t) => ({ t, g: 'UNESCO' })), ...FRAMEWORKS.E.map((t) => ({ t, g: 'EU-OECD' })), { t: 'Media and AI literacy', g: 'PISA 2029' }]
  const has = (n: number, c: number) => {
    const v = COVERAGE[n]
    if (!v) return false
    return c < 4 ? v.u.includes(c) : c < 8 ? v.e.includes(c - 4) : v.pisa
  }
  const totals = cols.map((_, c) => MODULES.filter((m) => has(m.n, c)).length)
  return (
    <div style={{ marginTop: 28 }}>
      <div className="row spread">
        <h3 style={{ margin: 0 }}>Framework coverage, module by module</h3>
        <span className="tiny muted">Every column covered by at least two modules</span>
      </div>
      <div className="scroll" style={{ marginTop: 12 }}>
        <table style={{ minWidth: 860 }}>
          <thead>
            <tr>
              <th>Module</th>
              {cols.map((c) => (
                <th key={c.t} style={{ fontSize: 11.5, lineHeight: 1.25, verticalAlign: 'bottom' }}>
                  <span className="pill" style={{ fontSize: 10, padding: '2px 7px', marginBottom: 4, background: c.g === 'UNESCO' ? 'var(--lav)' : c.g === 'EU-OECD' ? 'var(--sky)' : 'var(--peach)' }}>{c.g}</span>
                  <br />
                  {c.t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MODULES.map((m) => (
              <tr key={m.n}>
                <td style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                  {m.n}. {m.title}
                </td>
                {cols.map((c, ci) => (
                  <td key={c.t} style={{ textAlign: 'center' }}>
                    {has(m.n, ci) ? <span style={{ display: 'inline-block', width: 16, height: 16, borderRadius: 5, background: ci < 4 ? 'var(--purple)' : ci < 8 ? '#2f7fd8' : '#e0603f' }} aria-label="covered" /> : <span style={{ color: 'var(--line)' }}>·</span>}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td style={{ fontWeight: 800 }}>Modules covering it</td>
              {totals.map((t, i) => (
                <td key={i} style={{ textAlign: 'center', fontWeight: 800 }}>{t}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="tiny muted" style={{ marginTop: 8 }}>Mapped against the UNESCO AI competency framework for students, the EU-OECD AI Literacy Framework (2026) and the draft PISA 2029 Media and AI Literacy domain. It also supports the Department of Education's Guidance on AI in Schools (2025).</p>
    </div>
  )
}

function StudentPanel({ st, all, nudged, onNudge, close, openLesson }: { st: Student; all: Student[]; nudged: boolean; onNudge: () => void; close: () => void; openLesson: (l: Lesson) => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [close])
  const done = st.status.filter((v) => v === 2).length
  const stuckAt = st.status.indexOf(3)
  const nextAt = st.status.findIndex((v) => v !== 2)
  const buddy = stuckAt >= 0 ? all.find((x) => x !== st && x.status[stuckAt] === 2 && !x.name.includes('(live)')) : undefined
  const first = st.name.split(' ')[0]
  const end = (t: string) => (/[?.!]$/.test(t) ? t : `${t}.`)
  const advice =
    stuckAt >= 0
      ? `${first} is stuck on ${end(ACTIVITIES[stuckAt].label)}${buddy ? ` Pair them with ${buddy.name}, who has finished it.` : ''} Or run its cover lesson with a small group.`
      : st.lastSeen === 'Last week'
        ? `${first} hasn't logged in this week. A quick nudge, or five minutes at the start of class, usually gets them going again.`
        : nextAt === -1
          ? `${first} has finished every lab. Ask them to help a classmate, or stretch them with the €200 project pitch.`
          : `${first} is on track. Next up: ${end(ACTIVITIES[nextAt].label)}`
  const colour = ['var(--line)', '#cdb9f7', '#d8f65a', '#ff6b6b']
  return (
    <div className="panel-back" onClick={close} role="presentation">
      <aside className="card student-panel" role="dialog" aria-modal="true" aria-label={`${st.name}'s progress`} onClick={(e) => e.stopPropagation()}>
        <div className="row spread" style={{ alignItems: 'flex-start' }}>
          <div>
            <div className="label">Student</div>
            <h2 style={{ margin: '8px 0 2px' }}>{st.name}</h2>
            <p className="small muted" style={{ margin: 0 }}>Last seen {st.lastSeen.toLowerCase()} · {st.xp} XP · AI or Real? {st.aor}%</p>
          </div>
          <button className="btn-sm btn-ghost" onClick={close} autoFocus aria-label="Close">✕</button>
        </div>
        <div className="row" style={{ gap: 18, margin: '18px 0', flexWrap: 'nowrap' }}>
          <Ring value={done / ACTIVITIES.length} size={92} stroke={9}>
            <b className="serif" style={{ fontSize: 22 }}>{done}/{ACTIVITIES.length}</b>
          </Ring>
          <div className={`feedback ${stuckAt >= 0 || st.lastSeen === 'Last week' ? 'bad' : 'good'}`} style={{ margin: 0 }}>
            <b>Suggested next step. </b>{advice}
          </div>
        </div>
        <div style={{ display: 'grid', gap: 6 }}>
          {ACTIVITIES.map((a, j) => (
            <div key={a.id} className="row spread" style={{ flexWrap: 'nowrap', padding: '6px 0', borderBottom: '1px solid var(--line)' }}>
              <span className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>
                <i style={{ width: 12, height: 12, borderRadius: 4, background: colour[st.status[j]], boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.15)' }} />
                {a.label}
              </span>
              <span className="small muted">{STATUS[st.status[j]]}</span>
            </div>
          ))}
        </div>
        <div className="row" style={{ marginTop: 18 }}>
          {(() => {
            const at = stuckAt >= 0 ? stuckAt : nextAt
            const l = at >= 0 ? LESSONS.find((x) => x.id === ACTIVITIES[at].id) : undefined
            return l ? <button className="btn-sm" onClick={() => openLesson(l)}>▶ {l.title} cover lesson</button> : null
          })()}
          <button className="btn-gold btn-sm" onClick={onNudge} disabled={nudged}>{nudged ? 'Nudge sent ✓' : `Nudge ${first}`}</button>
          <span className="tiny muted">Nudges appear on the student's dashboard. Nothing is emailed.</span>
        </div>
      </aside>
    </div>
  )
}

const START_STEPS: { id: string; t: string; d: string; href?: string; cta: string }[] = [
  { id: 'setup', t: 'Set up your class', d: 'Get a class code, a dated term plan and a join poster.', href: '#class-setup', cta: 'Set up' },
  { id: 'try', t: 'Play the Launch module as a student', d: 'Forty minutes. The best way to know what your class will feel.', href: '#launch', cta: 'Try it' },
  { id: 'cover', t: 'Preview a cover lesson', d: 'See the slides, timings and script for lesson one.', cta: 'Preview' },
  { id: 'parents', t: 'Send the parent letter', d: 'Print or share the one-page parent and guardian pack.', href: '#families', cta: 'Open' },
  { id: 'principal', t: 'Share the brief with your principal', d: 'One page on safety, time and evidence of impact.', href: '#families', cta: 'Open' },
]

function TeacherStart({ openLesson }: { openLesson: () => void }) {
  const [done, setDone] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('aiu-teacher-start') || '[]') } catch { return [] }
  })
  const [hidden, setHidden] = useState(false)
  const mark = (id: string) => setDone((d) => {
    const n = d.includes(id) ? d : [...d, id]
    try { localStorage.setItem('aiu-teacher-start', JSON.stringify(n)) } catch { /* ignore */ }
    return n
  })
  const n = done.length
  if (hidden) return null
  return (
    <section className="wrap section" style={{ paddingBottom: 0 }}>
      <Reveal className="card lime">
        <div className="row spread" style={{ alignItems: 'center' }}>
          <div className="row" style={{ gap: 16, flexWrap: 'nowrap' }}>
            <Ring value={n / START_STEPS.length} size={68} stroke={7} track="rgba(21,18,31,.15)">
              <b className="serif" style={{ fontSize: 17 }}>{n}/{START_STEPS.length}</b>
            </Ring>
            <div>
              <div className="label">Before your first lesson</div>
              <h2 style={{ margin: '6px 0 0' }}>{n === START_STEPS.length ? "You're ready. Enjoy it." : 'Ready in under an hour'}</h2>
            </div>
          </div>
          <button className="btn-sm btn-ghost" onClick={() => setHidden(true)}>Hide</button>
        </div>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 10, marginTop: 16 }}>
          {START_STEPS.map((st, i) => {
            const ok = done.includes(st.id)
            const act = () => { mark(st.id); if (st.id === 'cover') openLesson(); if (st.id === 'principal' || st.id === 'parents') { try { sessionStorage.setItem('aiu-fam-tab', st.id === 'principal' ? 'principal' : 'parents') } catch { /* ignore */ } } }
            return (
              <div key={st.id} style={{ background: ok ? 'rgba(255,255,255,.55)' : '#fff', borderRadius: 16, padding: 14, display: 'grid', gap: 6, alignContent: 'start', boxShadow: ok ? 'none' : '0 2px 0 rgba(21,18,31,.12)' }}>
                <div className="row" style={{ gap: 8, flexWrap: 'nowrap' }}>
                  <span style={{ width: 24, height: 24, flex: 'none', borderRadius: 99, display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 800, background: ok ? '#15121f' : 'rgba(21,18,31,.1)', color: ok ? '#d8f65a' : '#15121f' }}>{ok ? '✓' : i + 1}</span>
                  <b className="small" style={{ textDecoration: ok ? 'line-through' : undefined, opacity: ok ? 0.7 : 1 }}>{st.t}</b>
                </div>
                <span className="tiny muted">{st.d}</span>
                {st.href ? (
                  <a className="btn btn-sm" href={st.href} onClick={act} style={{ justifySelf: 'start' }}>{st.cta} <Icon id="arrow" size={14} /></a>
                ) : (
                  <button className="btn-sm" onClick={act} style={{ justifySelf: 'start' }}>{st.cta}</button>
                )}
              </div>
            )
          })}
        </div>
      </Reveal>
    </section>
  )
}

const TICKET_LABS: Record<string, string> = { brain: 'Build a Brain', lm: 'Language Model', gym: 'Prompt Gym', hunt: 'Hallucination Hunt', bias: 'Bias Detective', what: 'AI Uncovered', future: 'Future Me', build: 'App Studio', log: 'AI Use Log' }
const SAMPLE_TICKETS: { who: string; lab: string; text: string; flag?: boolean }[] = [
  { who: 'Cian O.', lab: 'brain', text: 'It only learns what the examples have in common. When I fed it rubbish labels it got really confident and really wrong.' },
  { who: 'Saoirse K.', lab: 'brain', text: 'AI learns from loads of examples and guesses.' },
  { who: 'Niamh D.', lab: 'lm', text: 'I thought it looked things up. It actually just picks the next likely word, which is why it can sound right and be wrong.' },
  { who: 'Oisín B.', lab: 'lm', text: 'Still not sure how it knows facts then?', flag: true },
  { who: 'Róisín C.', lab: 'hunt', text: 'The Viking date was almost right, which is what made it so easy to miss. Almost right is still wrong.' },
  { who: 'Eoin H.', lab: 'bias', text: 'The robot never saw gender, but the club question gave it away anyway. That was a proxy.' },
  { who: 'Darragh F.', lab: 'hunt', text: 'idk', flag: true },
  { who: 'Ava P.', lab: 'gym', text: 'Warnings made the biggest difference. Telling it what NOT to do fixed half my answer.' },
]

function ExitTickets({ s, real }: { s: State; real: State[] | null }) {
  const [lab, setLab] = useState<string | null>(null)
  const tickets = (st: State, who: string) => Object.entries(st.reflections ?? {}).filter(([k]) => k in TICKET_LABS).map(([k, t]) => ({ who, lab: k, text: t, flag: t.trim().split(/\s+/).length < 4 }))
  const all = real ? real.flatMap((st) => tickets(st, st.name)) : [...tickets(s, `${s.name || 'Demo student'} (live)`), ...SAMPLE_TICKETS]
  const shown = lab ? all.filter((x) => x.lab === lab) : all
  const labs = Array.from(new Set(all.map((x) => x.lab)))
  const flagged = all.filter((x) => x.flag).length
  return (
    <Reveal className="card">
      <div className="row spread" style={{ alignItems: 'flex-end' }}>
        <div>
          <div className="label">Exit tickets</div>
          <h2 style={{ margin: '8px 0 0' }}>What your class wrote</h2>
          <p className="small muted" style={{ margin: '6px 0 0' }}>Every lab ends with a one-line reflection. {flagged ? `${flagged} look thin or confused and are worth a quick word.` : ''}</p>
        </div>
        <div className="row" style={{ gap: 6 }}>
          <button className={`chip ${lab === null ? 'on' : ''}`} onClick={() => setLab(null)}>All</button>
          {labs.map((l) => <button key={l} className={`chip ${lab === l ? 'on' : ''}`} onClick={() => setLab(l)}>{TICKET_LABS[l]}</button>)}
        </div>
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 250px), 1fr))', gap: 12, marginTop: 16 }}>
        {shown.map((x, i) => (
          <div key={i} className="note" style={{ fontSize: 19, transform: `rotate(${i % 2 ? 0.7 : -0.7}deg)`, outline: x.flag ? '2px dashed #ff6b6b' : undefined, outlineOffset: 2 }}>
            <b style={{ fontFamily: 'var(--sans)', fontSize: 12, textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--purple)' }}>{x.who} · {TICKET_LABS[x.lab]}</b>
            <br />{x.text}
            {x.flag && <div className="tiny" style={{ fontFamily: 'var(--sans)', color: '#c23b3b', fontWeight: 700, marginTop: 4 }}>Check in with them</div>}
          </div>
        ))}
      </div>
    </Reveal>
  )
}

function skillHeadline(sc: Record<string, number>) {
  const ranked = SKILLS.map((k) => ({ k, v: sc[k.id] ?? 0 })).sort((a, b) => b.v - a.v)
  if (!ranked.length || ranked[0].v === 0) return <>No skills data yet. <em>It fills in as students play.</em></>
  const top = ranked[0].k.short.toLowerCase()
  const low = ranked[ranked.length - 1].k.short
  return <>Strongest at {top}. <em>{low} needs work.</em></>
}
