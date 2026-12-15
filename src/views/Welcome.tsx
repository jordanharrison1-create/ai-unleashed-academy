import { useState } from 'react'
import { CountUp, Icon, Mark, NeuralField, Reveal, Tilt, VideoSlot, Wordmark } from '../components/ui'
import { VIDEOS } from '../data/content'
import { LabScene, Robot, Speech, type SceneKind } from '../components/scenes'
import { setState, useStore } from '../store'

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
  const [code, setCode] = useState('UNL-4821')

  const go = (role: 'student' | 'teacher') => {
    setState(() => ({ role, name: role === 'student' ? name.trim() || 'Student' : name }))
    location.hash = role === 'teacher' ? 'teacher' : 'home'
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
                <button className="btn-ghost" onClick={() => go('teacher')} style={{ minHeight: 52 }}>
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
              <input id="nm" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aoife" maxLength={24} autoComplete="off" onKeyDown={(e) => e.key === 'Enter' && go('student')} />
            </div>
            <div>
              <label htmlFor="cc">Class code</label>
              <input id="cc" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
              <p className="tiny muted" style={{ marginTop: 8 }}>A demo code is filled in for you. In the pilot, students sign in with their school Google or Microsoft account, and only a first name is stored.</p>
            </div>
            <button className="btn-gold" onClick={() => go('student')} style={{ fontSize: 16, minHeight: 52 }}>
              Start my AI journey <Icon id="arrow" size={18} />
            </button>
          </Reveal>
          <Reveal delay={120} className="card navy stack on-navy">
            <div className="row spread">
              <h3 style={{ margin: 0 }}>Teachers</h3>
              <Icon id="users" size={26} style={{ color: 'var(--gold-hi)' }} />
            </div>
            <p className="serif" style={{ fontSize: 28, lineHeight: 1.2, margin: 0 }}>
              No AI expertise needed. <em className="goldtext">No prep.</em>
            </p>
            <ul style={{ paddingLeft: 0, listStyle: 'none', margin: 0, display: 'grid', gap: 10 }}>
              {['Set up a class in two minutes: code, dated term plan, join poster', 'Live class dashboard with skill insights and nudges', 'Cover mode: every lab is a ready lesson, script included', 'TY assessment rubric, portfolios and certificates', 'Switch any AI feature on or off for your class', 'A first-lesson checklist: ready in under an hour'].map((t) => (
                <li key={t} className="row" style={{ flexWrap: 'nowrap', alignItems: 'flex-start', color: 'var(--cream)' }}>
                  <Icon id="check" size={18} style={{ color: 'var(--gold-hi)', marginTop: 3 }} /> {t}
                </li>
              ))}
            </ul>
            <button className="plain" onClick={() => go('teacher')} style={{ marginTop: 'auto', minHeight: 52 }}>
              Open the teacher view <Icon id="arrow" size={18} />
            </button>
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
      <style>{'@keyframes spin{to{transform:rotate(360deg)}}'}</style>
    </div>
  )
}
