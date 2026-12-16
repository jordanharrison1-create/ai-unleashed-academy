import { useEffect, useState } from 'react'
import { CountUp, Icon, Mark, NeuralField, Reveal, Tilt, VideoSlot, Wordmark } from '../components/ui'
import { VIDEOS } from '../data/content'
import { LabScene, Robot, Speech, type SceneKind } from '../components/scenes'
import { setState, useStore } from '../store'
import { signInUrl, useBackend } from '../api/client'
import { devTeacherLogin, joinClass } from '../api/sync'

const SHOWCASE: { kind: SceneKind; title: string; text: string }[] = [
  { kind: 'brain', title: 'Build a Brain', text: 'Train a real image recogniser in under a minute, on the device, then break it with bad data.' },
  { kind: 'lm', title: 'Be the Language Model', text: 'Beat a chatbot at its own game, then train your own and watch the data shape it.' },
  { kind: 'gym', title: 'Prompt Gym', text: 'Live coaching on Goal, Return Format, Warnings and Context Dump, the method from the workshop.' },
  { kind: 'hunt', title: 'Hallucination Hunt', text: 'Confident AI answers with planted errors. Find them, fix them, cite the source.' },
  { kind: 'bias', title: 'Bias Detective', text: 'A hiring robot is being unfair. Find out why, discover the proxy, then fix it.' },
  { kind: 'aor', title: 'AI or Real?', text: 'Five new rounds every day. Can you tell Joyce from a chatbot?' },
  { kind: 'build', title: 'App Studio', text: 'Describe an app, watch it get built, then fix the bugs with better prompts.' },
  { kind: 'log', title: 'AI Use Log', text: 'The exam rules on AI in plain English, and a log that writes your references.' },
]

const FIT = [
  ['Transition Year', 'A ready-made TY module with portfolio-ready project work'],
  ['Senior Cycle', 'Research, referencing and honest AI use for coursework'],
  ['Department guidance', 'A practical way to act on the national guidance on AI in schools'],
  ['Safe by design', 'No student accounts on outside AI tools. Ever.'],
]

export default function Welcome() {
  const saved = useStore((s) => s.name)
  const [name, setName] = useState(saved)
  const b = useBackend((x) => x)
  const online = b.status === 'online'
  const cfg = b.config
  const [code, setCode] = useState(online ? '' : 'UNL-4821')
  // The demo code only makes sense without a server
  useEffect(() => { if (online) setCode((c) => (c === 'UNL-4821' ? '' : c)) }, [online])
  const [comeback, setComeback] = useState('')
  const [showComeback, setShowComeback] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(() => {
    try { const e = sessionStorage.getItem('aiu-signin-error'); sessionStorage.removeItem('aiu-signin-error'); return e ?? '' } catch { return '' }
  })

  // Demo mode: no server, so just pick a role on this device.
  const demo = (role: 'student' | 'teacher') => {
    setState(() => ({ role, name: role === 'student' ? name.trim() || 'Student' : name }))
    location.hash = role === 'teacher' ? 'teacher' : 'home'
  }
  const go = async (role: 'student' | 'teacher') => {
    if (!online) return demo(role)
    if (role === 'teacher') return document.getElementById('teacher-signin')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    if (!name.trim()) return setErr('Type your first name.')
    if (code.replace(/[^A-Z0-9]/gi, '').length < 4) return setErr('Type the class code your teacher gave you.')
    setBusy(true)
    setErr('')
    try {
      await joinClass(code, name, comeback)
      location.hash = 'home'
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const sso = (p: 'google' | 'microsoft', as: 'teacher' | 'student') => {
    if (as === 'student' && code.replace(/[^A-Z0-9]/gi, '').length < 4) return setErr('Type your class code first, then sign in.')
    location.href = signInUrl(p, as, as === 'student' ? code : undefined)
  }

  return (
    <div>
      <section className="hero grain" style={{ minHeight: 'min(100vh, 860px)', display: 'grid' }}>
        <NeuralField density={1.3} />
        <div className="wrap" style={{ display: 'grid', alignContent: 'space-between', paddingBlock: 28, width: '100%' }}>
          <div className="row spread">
            <div className="row" style={{ gap: 12 }}>
              <Mark size={52} tone="dark" />
              <Wordmark sub="Academy" />
            </div>
            <span className="pill line">Pilot · January 2027</span>
          </div>

          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', alignItems: 'center', gap: 40, paddingBlock: 40 }}>
            <div>
              <div className="label reveal">The AI Unleashed workshop, carried on all year</div>
              <h1 style={{ fontSize: 'clamp(46px, 7.4vw, 96px)', lineHeight: 0.98, marginTop: 18 }}>
                <span className="reveal" style={{ display: 'block', animationDelay: '.05s' }}>Don't just use AI.</span>
                <span className="reveal goldtext" style={{ display: 'block', fontStyle: 'italic', animationDelay: '.25s', paddingBottom: '.08em' }}>
                  Understand it.
                </span>
              </h1>
              <p className="reveal" style={{ fontSize: 19, maxWidth: 560, animationDelay: '.45s' }}>
                Train your own AI. Out-predict a chatbot. Catch a fake and expose a hallucination. Then launch a business on €200. A learning portal for Irish secondary schools.
              </p>
              <div className="row reveal" style={{ marginTop: 26, animationDelay: '.6s' }}>
                <button className="btn-gold" onClick={() => document.getElementById('start')?.scrollIntoView({ behavior: 'smooth' })} style={{ fontSize: 16, minHeight: 52, paddingInline: 28 }}>
                  Get started <Icon id="arrow" size={18} />
                </button>
                <button className="btn-ghost" onClick={() => void go('teacher')} style={{ minHeight: 52 }}>
                  I'm a teacher
                </button>
              </div>
            </div>
            <div style={{ display: 'grid', placeItems: 'center', position: 'relative' }} className="hide-sm">
              <div aria-hidden="true" style={{ position: 'absolute', width: '86%', aspectRatio: '1', borderRadius: '50%', border: '2px dashed rgba(123,63,228,.25)' }} />
              <Mark size={360} tone="dark" className="glow float reveal" style={{ maxWidth: '80%', height: 'auto', animationDelay: '.2s' }} />
              <div className="orbit" aria-hidden="true">
                {[
                  ['Prompting', '#d8f65a'],
                  ['Deep research', '#d7ecff'],
                  ['Build an app', '#ffe0d4'],
                  ['Image gen', '#ebe1ff'],
                  ['Fact-check', '#e3f8cc'],
                ].map(([t, c], i) => {
                  const a = (i / 5) * Math.PI * 2 - Math.PI / 2
                  return (
                    <span key={t} style={{ left: `${50 + Math.cos(a) * 43}%`, top: `${50 + Math.sin(a) * 43}%` }}>
                      <b style={{ background: c }}>{t}</b>
                    </span>
                  )
                })}
              </div>
              <div style={{ position: 'absolute', right: '-4%', bottom: '-8%', display: 'grid', justifyItems: 'end', gap: 10, zIndex: 2 }}>
                <Speech up right style={{ animationDelay: '1s', maxWidth: 200 }}>Hi! I'm Spark. Let's level up your AI skills.</Speech>
                <Robot size={110} style={{ marginRight: 30 }} />
              </div>
            </div>
          </div>

          <div className="marquee" aria-hidden="true" style={{ marginBottom: 22 }}>
            <div>
              {[0, 1].flatMap((k) => ['ChatGPT', 'Gemini', 'Copilot', 'Claude', 'Grok', 'Lovable', 'Menti', 'Canva', 'Perplexity', 'NotebookLM'].map((t) => <span key={k + t}>{t}</span>))}
            </div>
          </div>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', borderTop: '1px solid rgba(167,123,255,.2)', paddingTop: 22 }}>
            {[
              [11, 'Fundamentals modules'],
              [5, 'workshop skills'],
              [13, 'hands-on AI labs'],
              [0, 'student AI accounts needed'],
            ].map(([n, l]) => (
              <div key={l}>
                <div className="serif goldtext" style={{ fontSize: 44, lineHeight: 1 }}>
                  <CountUp to={n as number} />
                </div>
                <div className="small muted">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap section" style={{ paddingBottom: 0 }}>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))', gap: 36, alignItems: 'center' }}>
          <Reveal>
            <div className="label">See it in 60 seconds</div>
            <h2 style={{ marginTop: 10 }}>
              The workshop was <span className="goldtext">day one</span>.
            </h2>
            <p className="muted" style={{ fontSize: 18 }}>The Academy keeps it going all year: levels, quests and a weekly league for students, and ready-to-run lessons for teachers.</p>
            <div className="note" style={{ maxWidth: 360, marginTop: 22 }}>
              Learn AI ✓<br />Build a business ✓<br />Stay safe online ✓<br />Level up all year ✓
            </div>
          </Reveal>
          <Reveal delay={120}>
            <VideoSlot v={VIDEOS.welcome} />
          </Reveal>
        </div>
      </section>

      <section className="wrap section" id="start">
        <Reveal>
          <div className="label">Choose your way in</div>
          <h2 style={{ marginTop: 10 }}>Ready when you are</h2>
        </Reveal>
        <div className="grid g2" style={{ marginTop: 18 }}>
          <Reveal className="card stack">
            <div className="row spread">
              <h3 style={{ margin: 0 }}>Students</h3>
              <Icon id="spark" size={26} style={{ color: 'var(--gold)' }} />
            </div>
            <div>
              <label htmlFor="nm">Your first name</label>
              <input id="nm" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aoife" maxLength={24} autoComplete="off" onKeyDown={(e) => e.key === 'Enter' && void go('student')} />
            </div>
            <div>
              <label htmlFor="cc">Class code</label>
              <input id="cc" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="UNL-XXXX" autoComplete="off" onKeyDown={(e) => e.key === 'Enter' && void go('student')} />
              {online ? (
                showComeback ? (
                  <div style={{ marginTop: 10 }}>
                    <label htmlFor="cb">Comeback code</label>
                    <input id="cb" value={comeback} onChange={(e) => setComeback(e.target.value.toUpperCase())} placeholder="From your last device" autoComplete="off" />
                  </div>
                ) : (
                  <button className="tiny" style={{ marginTop: 8, minHeight: 0, padding: 0, background: 'none', boxShadow: 'none', textDecoration: 'underline', color: 'var(--ink)', fontWeight: 600 }} onClick={() => setShowComeback(true)}>
                    Joined before on another device?
                  </button>
                )
              ) : (
                <p className="tiny muted" style={{ marginTop: 8 }}>A demo code is filled in for you. In the pilot, your teacher gives you a real code, and only your first name is stored.</p>
              )}
            </div>
            {err && <div className="feedback bad" role="alert">{err}</div>}
            <button className="btn-gold" onClick={() => void go('student')} disabled={busy} style={{ fontSize: 16, minHeight: 52 }}>
              {busy ? 'Joining…' : 'Start my AI journey'} <Icon id="arrow" size={18} />
            </button>
            {online && (cfg?.google || cfg?.microsoft) && (
              <div className="stack" style={{ gap: 8 }}>
                <p className="tiny muted" style={{ margin: 0, textAlign: 'center' }}>Or, if your school uses them, type the class code and sign in with your school account</p>
                <div className="row" style={{ gap: 8, justifyContent: 'center' }}>
                  {cfg.google && <button className="btn-ghost btn-sm" onClick={() => sso('google', 'student')}><SsoMark p="google" /> School Google</button>}
                  {cfg.microsoft && <button className="btn-ghost btn-sm" onClick={() => sso('microsoft', 'student')}><SsoMark p="microsoft" /> School Microsoft</button>}
                </div>
              </div>
            )}
          </Reveal>
          <Reveal delay={120} className="card navy stack on-navy">
            <div className="row spread">
              <h3 style={{ margin: 0 }}>Teachers</h3>
              <Icon id="users" size={26} style={{ color: 'var(--gold-hi)' }} />
            </div>
            <p className="serif" style={{ fontSize: 28, lineHeight: 1.2, margin: 0 }}>
              No AI expertise needed. <em className="goldtext">No prep.</em>
            </p>
            <ul style={{ paddingLeft: 0, listStyle: 'none', margin: '0 0 8px', display: 'grid', gap: 10 }}>
              {['Set up a class in two minutes: code, dated term plan, join poster', 'Live class dashboard with skill insights and nudges', 'Cover mode: every lab is a ready lesson, script included', 'TY assessment rubric, portfolios and certificates', 'Switch any AI feature on or off for your class', 'A first-lesson checklist: ready in under an hour'].map((t) => (
                <li key={t} className="row" style={{ flexWrap: 'nowrap', alignItems: 'flex-start', color: 'var(--cream)' }}>
                  <Icon id="check" size={18} style={{ color: 'var(--gold-hi)', marginTop: 3 }} /> {t}
                </li>
              ))}
            </ul>
            {online && (cfg?.google || cfg?.microsoft || cfg?.devLogin) ? (
              <div id="teacher-signin" style={{ display: 'grid', gap: 10, marginTop: 'auto', paddingTop: 20, borderTop: '1px solid rgba(255,255,255,.14)', justifyItems: 'stretch' }}>
                <p className="tiny" style={{ margin: '0 0 2px', color: 'var(--cream)', opacity: 0.8, fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase' }}>Teacher sign-in</p>
                {cfg.google && <button className="plain" onClick={() => sso('google', 'teacher')} style={{ minHeight: 52 }}><SsoMark p="google" /> Sign in with Google</button>}
                {cfg.microsoft && <button className="plain" onClick={() => sso('microsoft', 'teacher')} style={{ minHeight: 52 }}><SsoMark p="microsoft" /> Sign in with Microsoft</button>}
                {cfg.devLogin && <button className="btn-ghost btn-sm" style={{ justifySelf: 'start' }} onClick={() => void devTeacherLogin().then(() => (location.hash = 'teacher'))}>Test sign-in (local only)</button>}
                <button className="tiny" onClick={() => demo('teacher')} style={{ justifySelf: 'start', background: 'none', boxShadow: 'none', color: 'var(--gold-hi)', textDecoration: 'underline', minHeight: 0, padding: 0 }}>Or explore the demo class first</button>
              </div>
            ) : (
              <button className="plain" onClick={() => demo('teacher')} style={{ marginTop: 'auto', minHeight: 52 }}>
                Open the teacher view <Icon id="arrow" size={18} />
              </button>
            )}
            <a href="#families" onClick={() => { try { sessionStorage.setItem('aiu-fam-tab', 'principal') } catch { /* ignore */ } }} className="small" style={{ color: 'var(--gold-hi)', fontWeight: 700, display: 'block', width: '100%', marginTop: 4 }}>
              Principal? Read the one-page brief →
            </a>
          </Reveal>
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 40 }}>
        <Reveal>
          <div className="label">Inside the labs</div>
          <h2 style={{ marginTop: 10, maxWidth: 760 }}>
            Free resources give teachers slides. <em>AI Unleashed gives students an experience.</em>
          </h2>
        </Reveal>
        <div className="grid" style={{ marginTop: 22, gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 250px), 1fr))" }}>
          {SHOWCASE.map((s, i) => (
            <Reveal key={s.title} delay={i * 90}>
              <Tilt className="card" style={{ height: '100%', padding: 0, overflow: 'hidden' }}>
                <div style={{ background: 'linear-gradient(160deg, #2c1460, #140829)', padding: '12px 12px 4px' }}>
                  <LabScene kind={s.kind} width="100%" />
                </div>
                <div style={{ padding: '0 18px 18px' }}>
                <h3 style={{ marginTop: 14 }}>{s.title}</h3>
                <p className="muted small" style={{ margin: 0 }}>{s.text}</p>
                </div>
              </Tilt>
            </Reveal>
          ))}
        </div>
        <Reveal className="card cream" style={{ marginTop: 28 }}>
          <div className="grid g4">
            {FIT.map(([h, t]) => (
              <div key={h}>
                <div className="serif" style={{ fontSize: 20 }}>{h}</div>
                <div className="small muted">{t}</div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>
      <footer className="wrap small muted" style={{ paddingBottom: 32, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <span>© AI Unleashed</span>
        <a href="/privacy">Privacy notice</a>
        <a href="#families">For parents and staff</a>
        <a href="https://www.aiunleashedireland.com">aiunleashedireland.com</a>
      </footer>
      <style>{'@keyframes spin{to{transform:rotate(360deg)}}'}</style>
    </div>
  )
}

/** Small provider marks for the sign-in buttons (brand colours, no external images). */
function SsoMark({ p }: { p: 'google' | 'microsoft' }) {
  if (p === 'microsoft')
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style={{ flex: 'none' }}>
        <rect width="7.5" height="7.5" fill="#f25022" /><rect x="8.5" width="7.5" height="7.5" fill="#7fba00" /><rect y="8.5" width="7.5" height="7.5" fill="#00a4ef" /><rect x="8.5" y="8.5" width="7.5" height="7.5" fill="#ffb900" />
      </svg>
    )
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true" style={{ flex: 'none' }}>
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.7 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z" />
      <path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.1C6.6 42.6 14.6 48 24 48z" />
    </svg>
  )
}
