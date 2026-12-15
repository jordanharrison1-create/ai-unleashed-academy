import { useEffect, useMemo, useState } from 'react'
import { Icon, Mark, PageHead } from '../components/ui'
import { FACT_STEPS, IS_IT_AI, PROMPT_PARTS, SKILLS, VIDEOS } from '../data/content'
import { award, complete, useStore } from '../store'

const STEP_IDS = ['welcome', 'isai', 'prompt', 'research', 'build', 'image', 'factcheck', 'passport']

export default function Launch() {
  const done = useStore((s) => s.done)
  const first = STEP_IDS.findIndex((id) => !done[`launch:${id}`])
  const [at, setAt] = useState(first === -1 ? 7 : first)
  const nDone = STEP_IDS.filter((id) => done[`launch:${id}`]).length

  const finish = (id: string, xp: number, badge?: [string, string]) => {
    complete(`launch:${id}`, xp, badge ? `Launch: ${badge[1]} skill` : undefined)
    if (badge) award(badge[0], badge[1])
  }
  const next = () => setAt((a) => Math.min(a + 1, 7))

  const steps = [
    <Welcome key="w" onDone={() => { finish('welcome', 20); next() }} />,
    <IsItAI key="i" onDone={() => { finish('isai', 40); next() }} />,
    <PromptParts key="p" onDone={() => { finish('prompt', 40, ['prompting', 'Prompt Pro']); next() }} />,
    <Research key="r" onDone={() => { finish('research', 40, ['research', 'Deep Diver']); next() }} />,
    <BuildApp key="b" onDone={() => { finish('build', 40, ['build', 'App Builder']); next() }} />,
    <ImageGen key="g" onDone={() => { finish('image', 40, ['image', 'Brand Maker']); next() }} />,
    <FactCheck key="f" onDone={() => { finish('factcheck', 40, ['factcheck', 'Fact Checker']); next() }} />,
    <Passport key="z" onMount={() => finish('passport', 50)} />,
  ]

  return (
    <>
      <PageHead scene="launch" video={VIDEOS.launch} num="00" kicker="Module 0 · Launch" title={<>AI <em className="goldtext">Unleashed</em></>}>
        <p style={{ maxWidth: 620 }}>The five skills from the workshop, in about 40 minutes. Finish them all to earn your Workshop Passport.</p>
        <div style={{ maxWidth: 520 }}>
          <div className="stepper" style={{ marginTop: 18 }}>
            {STEP_IDS.map((id, i) => (
              <button key={id} aria-label={`Step ${i + 1}`} className={i === at ? 'on' : done[`launch:${id}`] ? 'done' : ''} onClick={() => setAt(i)} disabled={i > nDone && !done[`launch:${id}`]} />
            ))}
          </div>
        </div>
      </PageHead>
      <section className="wrap section" key={at}>
        {steps[at]}
      </section>
    </>
  )
}

function Step({ title, kicker, children }: { title: string; kicker: string; children: React.ReactNode }) {
  return (
    <div className="card stack reveal">
      <div className="label">{kicker}</div>
      <h2>{title}</h2>
      {children}
    </div>
  )
}

function Welcome({ onDone }: { onDone: () => void }) {
  return (
    <Step kicker="Welcome" title="AI is a tool. Let's learn to use it well.">
      <div className="grid g2" style={{ alignItems: 'center' }}>
        <div>
          <p style={{ fontSize: 18 }}>
            AI is already in your phone, your feeds and your homework. Today you'll learn the five skills that separate people who
            <i> use</i> AI from people who are <em className="goldtext">good at it</em>.
          </p>
          <ol style={{ paddingLeft: 20 }}>
            {SKILLS.map((s) => (
              <li key={s.id} style={{ padding: '3px 0' }}>
                <b style={{ color: s.colour }}>{s.short}</b>
              </li>
            ))}
          </ol>
        </div>
        <div style={{ display: 'grid', placeItems: 'center' }}>
          <Mark size={260} tone="dark" className="float" />
        </div>
      </div>
      <button className="btn-gold" onClick={onDone}>Let's go →</button>
    </Step>
  )
}

function IsItAI({ onDone }: { onDone: () => void }) {
  const [ans, setAns] = useState<Record<number, boolean>>({})
  const [i, setI] = useState(0)
  const item = IS_IT_AI[i]
  const answered = i in ans
  const right = answered && ans[i] === item.ai
  const score = Object.entries(ans).filter(([k, v]) => IS_IT_AI[+k].ai === v).length
  const all = Object.keys(ans).length === IS_IT_AI.length
  return (
    <Step kicker="Warm-up · Module 1" title="Is it AI?">
      <p>AI learns patterns from data and makes predictions. If it just follows fixed rules, it isn't AI. Sort these {IS_IT_AI.length}.</p>
      <div className="card flat" style={{ textAlign: 'center', padding: 28 }}>
        <p className="small muted">{i + 1} of {IS_IT_AI.length}</p>
        <p className="serif" style={{ fontSize: 'clamp(22px, 3vw, 30px)' }}>{item.item}</p>
        <div className="row" style={{ justifyContent: 'center' }}>
          <button onClick={() => !answered && setAns({ ...ans, [i]: true })} disabled={answered} style={{ minWidth: 140 }}>
            AI
          </button>
          <button className="btn-ghost" onClick={() => !answered && setAns({ ...ans, [i]: false })} disabled={answered} style={{ minWidth: 140 }}>
            Not AI
          </button>
        </div>
      </div>
      {answered && (
        <div className={`feedback ${right ? 'good' : 'bad'}`}>
          <b>{right ? 'Yes! ' : 'Not quite. '}</b>
          {item.why}
        </div>
      )}
      <div className="row">
        {answered && i < IS_IT_AI.length - 1 && <button onClick={() => setI(i + 1)}>Next →</button>}
        {all && (
          <>
            <span className="serif" style={{ fontSize: 22 }}>{score} / {IS_IT_AI.length}</span>
            <button className="btn-gold" onClick={onDone}>Continue →</button>
          </>
        )}
      </div>
    </Step>
  )
}

const PILLAR_NAMES = ['Goal', 'Return Format', 'Warnings', 'Context Dump'] as const

function PromptParts({ onDone }: { onDone: () => void }) {
  const order = useMemo(() => [2, 0, 3, 1], [])
  const [sel, setSel] = useState<Record<number, string>>({})
  const [checked, setChecked] = useState(false)
  const allRight = PROMPT_PARTS.every((p, i) => sel[i] === p.pillar)
  return (
    <Step kicker="Skill 1 · Prompting" title="Take a prompt apart">
      <p>A strong prompt has four parts: Goal, Return Format, Warnings and Context Dump. Match each piece of this prompt to its part.</p>
      <div className="stack">
        {order.map((i) => {
          const p = PROMPT_PARTS[i]
          const ok = checked && sel[i] === p.pillar
          const bad = checked && sel[i] !== p.pillar
          return (
            <div key={i} className="card flat" style={{ borderColor: ok ? 'var(--good)' : bad ? 'var(--bad)' : undefined }}>
              <p style={{ fontWeight: 500 }}>"{p.text}"</p>
              <div className="row" style={{ gap: 6 }}>
                {PILLAR_NAMES.map((n) => (
                  <button key={n} className={`btn-sm ${sel[i] === n ? '' : 'btn-ghost'}`} onClick={() => { setSel({ ...sel, [i]: n }); setChecked(false) }}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
      <div className="row">
        <button onClick={() => setChecked(true)} disabled={Object.keys(sel).length < 4}>Check</button>
        {checked && (allRight ? <button className="btn-gold" onClick={onDone}>Earn Prompt Pro →</button> : <span className="small" style={{ color: 'var(--bad)', fontWeight: 600 }}>Some are in the wrong place. Try again.</span>)}
      </div>
    </Step>
  )
}

function Quiz({ q, opts, correct, why, onDone, cta }: { q: string; opts: string[]; correct: number; why: string; onDone: () => void; cta: string }) {
  const [pick, setPick] = useState<number | null>(null)
  return (
    <>
      <p style={{ fontWeight: 600, fontSize: 18 }}>{q}</p>
      <div className="stack">
        {opts.map((o, i) => (
          <button key={i} className={`choice ${pick === null ? '' : i === correct ? 'right' : pick === i ? 'wrong' : ''}`} onClick={() => setPick(i)} disabled={pick === correct}>
            {o}
          </button>
        ))}
      </div>
      {pick !== null && <div className={`feedback ${pick === correct ? 'good' : 'bad'}`}>{pick === correct ? why : 'Not that one. Have another go.'}</div>}
      {pick === correct && <button className="btn-gold" onClick={onDone}>{cta}</button>}
    </>
  )
}

function Research({ onDone }: { onDone: () => void }) {
  return (
    <Step kicker="Skill 2 · Deep research" title="Research like a detective">
      <p>Deep research tools can read dozens of websites for you in minutes. They are brilliant at finding sources and terrible at knowing which ones to trust. That part is your job.</p>
      <Quiz
        q="You need three reliable facts about wind energy in Ireland for a CBA. What's the best approach?"
        opts={[
          'Ask a chatbot and copy the first answer',
          'Use a deep research tool, then open the sources it found and check them yourself',
          'Pick the website that ranks first on Google',
          'Ask a friend what they wrote',
        ]}
        correct={1}
        why="Exactly. Let AI do the searching, then you check where every fact came from, like SEAI or EirGrid reports."
        onDone={onDone}
        cta="Earn Deep Diver →"
      />
    </Step>
  )
}

const APP_FEATURES = ['Countdown to the trip', 'Packing checklist', 'Who owes money', 'Photo wall', 'Weather in Galway', 'Bus seat plan']

function BuildApp({ onDone }: { onDone: () => void }) {
  const [feat, setFeat] = useState<string[]>([])
  const toggle = (f: string) => setFeat((x) => (x.includes(f) ? x.filter((y) => y !== f) : x.length < 3 ? [...x, f] : x))
  const prompt = `Build a simple mobile web app for our TY trip to Galway. It needs: ${feat.join(', ').toLowerCase() || '…'}. Use purple and lime colours, big buttons, and no login.`
  return (
    <Step kicker="Skill 3 · Build with AI" title="Describe an app, get an app">
      <p>Tools like Lovable turn a clear description into a working app. The skill is describing it well. Pick 3 features for a TY trip app.</p>
      <div className="grid g2" style={{ alignItems: 'start' }}>
        <div className="stack">
          <div className="row" style={{ gap: 6 }}>
            {APP_FEATURES.map((f) => (
              <button key={f} className={`btn-sm ${feat.includes(f) ? '' : 'btn-ghost'}`} onClick={() => toggle(f)}>
                {f}
              </button>
            ))}
          </div>
          <div className="card flat small" style={{ fontFamily: 'ui-monospace, monospace' }}>{prompt}</div>
          {feat.length === 3 && <button className="btn-gold" onClick={onDone}>Earn App Builder →</button>}
        </div>
        <div style={{ justifySelf: 'center', width: 230, borderRadius: 32, border: '8px solid #1d0e3c', background: '#f4efff', padding: 14, minHeight: 400, color: '#1d0e3c' }} aria-label="App preview">
          <div className="row spread" style={{ marginBottom: 10 }}>
            <b className="serif" style={{ fontSize: 16 }}>TY Galway</b>
            <Mark size={26} tone="dark" />
          </div>
          {feat.length === 0 && <p className="small" style={{ opacity: 0.6 }}>Your app appears here as you pick features.</p>}
          {feat.map((f) => (
            <div key={f} style={{ background: f === feat[0] ? '#7b3fe4' : '#fff', color: f === feat[0] ? '#fff' : '#1d0e3c', borderRadius: 14, padding: 12, marginBottom: 8, animation: 'rise .45s ease both', boxShadow: '0 2px 0 #e3d9ca' }}>
              <b className="small">{f}</b>
              <MiniWidget f={f} />
            </div>
          ))}
        </div>
      </div>
    </Step>
  )
}

function MiniWidget({ f }: { f: string }) {
  if (f.startsWith('Countdown')) return <div className="serif" style={{ fontSize: 26 }}>23 days</div>
  if (f.startsWith('Packing')) return <div className="tiny">✓ Rain jacket<br />✓ Charger<br />○ Euro for chips</div>
  if (f.startsWith('Who')) return <div className="tiny">Cian owes €12 · Aoife owes €5</div>
  if (f.startsWith('Photo')) return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 4, marginTop: 4 }}>{[0, 1, 2].map((i) => <i key={i} style={{ height: 34, borderRadius: 6, background: ['#cdb9f7', '#d8f65a', '#ffb86b'][i] }} />)}</div>
  if (f.startsWith('Weather')) return <div className="tiny">14° · showers, obviously</div>
  return <div className="tiny">Row 1: Ms Byrne · Row 2: Fionn, Eoin…</div>
}

function ImageGen({ onDone }: { onDone: () => void }) {
  return (
    <Step kicker="Skill 4 · Image generation" title="From sketch to brand">
      <p>Image generators draw exactly what you describe, so vague words get vague pictures. In the workshop, a pencil sketch became the Lift Lab brand. Which prompt will get a usable logo?</p>
      <div className="row" style={{ justifyContent: 'center', margin: '6px 0' }}>
        <svg width="110" height="110" viewBox="0 0 110 110" aria-label="Rough pencil sketch of a dumbbell logo">
          <rect width="110" height="110" rx="12" fill="#fff" />
          <path d="M22 55h66M22 40v30M30 36v38M88 40v30M80 36v38" stroke="#555" strokeWidth="3" strokeLinecap="round" fill="none" strokeDasharray="1 0" />
          <text x="55" y="96" textAnchor="middle" fontSize="11" fill="#555" fontFamily="cursive">lift lab?</text>
        </svg>
        <span style={{ fontSize: 28 }}>→</span>
        <svg width="110" height="110" viewBox="0 0 110 110" aria-label="Finished logo">
          <rect width="110" height="110" rx="24" fill="#7b3fe4" />
          <rect x="20" y="38" width="10" height="34" rx="4" fill="#d8f65a" />
          <rect x="80" y="38" width="10" height="34" rx="4" fill="#d8f65a" />
          <rect x="30" y="52" width="50" height="6" rx="3" fill="#fff" />
          <text x="55" y="94" textAnchor="middle" fontSize="13" fill="#fff" fontFamily="Fraunces, serif">LIFT LAB</text>
        </svg>
      </div>
      <Quiz
        q="Which prompt gives the best logo?"
        opts={['"Make a cool gym logo"', '"A flat, minimal logo of a dumbbell for a student gym brand called Lift Lab. Navy and gold. Simple shapes, no text in the image, white background."', '"Logo, gym, nice, modern, 4k, amazing"']}
        correct={1}
        why="Yes. Style, subject, name, colours, and a warning (no text, since image AI often misspells words). That's all four parts of a prompt again."
        onDone={onDone}
        cta="Earn Brand Maker →"
      />
    </Step>
  )
}

function FactCheck({ onDone }: { onDone: () => void }) {
  const shuffled = useMemo(() => ['Judge', 'Find', 'Reference', 'Check', 'Cite'], [])
  const [seq, setSeq] = useState<string[]>([])
  const [ref, setRef] = useState({ author: 'Sustainable Energy Authority of Ireland', year: '2024', title: 'Energy in Ireland 2024', url: 'www.seai.ie' })
  const ok = seq.join() === FACT_STEPS.join()
  const wrong = seq.length > 0 && !FACT_STEPS.slice(0, seq.length).every((s, i) => s === seq[i])
  const harvard = `${ref.author} (${ref.year}) ${ref.title}. Available at: ${ref.url} (Accessed: ${new Date().toLocaleDateString('en-IE', { day: 'numeric', month: 'long', year: 'numeric' })}).`
  return (
    <Step kicker="Skill 5 · Fact-check and reference" title="Find, Check, Judge, Cite, Reference">
      <p>AI can sound sure and still be wrong. Put the five fact-checking steps in order by tapping them.</p>
      <div className="row">
        {shuffled.map((s) => (
          <button key={s} className="btn-ghost" disabled={seq.includes(s)} onClick={() => setSeq([...seq, s])}>
            {s}
          </button>
        ))}
        <button className="btn-sm btn-ghost" onClick={() => setSeq([])}>Reset</button>
      </div>
      <div className="row">
        {FACT_STEPS.map((_, i) => (
          <span key={i} className="pill" style={{ minWidth: 92, justifyContent: 'center', fontSize: 15, padding: '8px 12px', background: seq[i] ? (wrong ? 'var(--bad)' : 'var(--gold)') : undefined, color: seq[i] ? (wrong ? '#fff' : '#15121f') : undefined }}>
            {i + 1}. {seq[i] ?? '…'}
          </span>
        ))}
      </div>
      {wrong && <div className="feedback bad">Not quite. You can't judge a source before you've found and checked it. Reset and try again.</div>}
      {ok && (
        <>
          <div className="feedback good">Perfect order. Now build a Harvard reference, the way the SEC expects in coursework.</div>
          <div className="grid g4">
            {(['author', 'year', 'title', 'url'] as const).map((k) => (
              <div key={k}>
                <label htmlFor={`ref-${k}`}>{k === 'url' ? 'Website' : k[0].toUpperCase() + k.slice(1)}</label>
                <input id={`ref-${k}`} value={ref[k]} onChange={(e) => setRef({ ...ref, [k]: e.target.value })} />
              </div>
            ))}
          </div>
          <div className="card flat" style={{ fontSize: 15 }}>{harvard}</div>
          <button className="btn-gold" onClick={onDone}>Earn Fact Checker →</button>
        </>
      )}
    </Step>
  )
}

function Passport({ onMount }: { onMount: () => void }) {
  const name = useStore((s) => s.name)
  const badges = useStore((s) => s.badges)
  useEffect(() => {
    const t = setTimeout(onMount, 300)
    return () => clearTimeout(t)
  }, []) // eslint-disable-line
  const date = new Date().toLocaleDateString('en-IE', { day: 'numeric', month: 'long', year: 'numeric' })
  return (
    <div className="card navy on-navy grain reveal" style={{ textAlign: 'center', padding: 'clamp(28px, 6vw, 72px)', position: 'relative', overflow: 'hidden', border: '1px solid rgba(167,123,255,.35)' }}>
      <div aria-hidden="true" style={{ position: 'absolute', inset: 14, border: '1px solid rgba(167,123,255,.25)', borderRadius: 14, pointerEvents: 'none' }} />
      <div className="row" style={{ justifyContent: 'center' }}>
        <Mark size={150} className="glow float" />
      </div>
      <div className="label" style={{ justifyContent: 'center', marginTop: 14 }}>Workshop Passport</div>
      <h1 style={{ margin: '12px 0 6px' }}>
        <em className="goldtext">{name || 'Student'}</em>
      </h1>
      <p className="muted">has completed the AI Unleashed Launch module · {date}</p>
      <div className="row" style={{ justifyContent: 'center', gap: 26, margin: '30px 0' }}>
        {SKILLS.map((s, i) => (
          <div key={s.id} className={`medal ${badges.includes(s.id) ? '' : 'off'}`} style={{ color: 'var(--cream)', animationDelay: `${i * 120}ms` }}>
            <div className="disc">
              <Icon id={s.id} size={28} />
            </div>
            <span>{s.name}</span>
          </div>
        ))}
      </div>
      <hr className="rule" style={{ maxWidth: 420, margin: '0 auto 22px' }} />
      <a className="btn btn-gold" href="#build-a-brain">
        Next: train your own AI <Icon id="arrow" size={18} />
      </a>
    </div>
  )
}
