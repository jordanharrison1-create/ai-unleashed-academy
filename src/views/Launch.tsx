import { useEffect, useMemo, useState } from 'react'
import { Icon, Mark, PageHead, mixOrder } from '../components/ui'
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

const UPGRADE: { pillar: string; good: string; weak: string; why: string }[] = [
  { pillar: 'Goal', good: 'Make me a 10-question quiz to revise the causes of World War One.', weak: 'Help with history.', why: 'Say exactly what you want made.' },
  { pillar: 'Return Format', good: 'Multiple choice, four options each, answers at the very end.', weak: 'Make it look good.', why: 'Describe the shape of the answer.' },
  { pillar: 'Warnings', good: "Only use facts from the Junior Cycle course. Don't give me the answers next to the questions.", weak: 'Be accurate.', why: 'Name the mistakes to avoid.' },
  { pillar: 'Context Dump', good: "I'm in TY, my exam is Friday, and I keep mixing up the alliances.", weak: 'I am a student.', why: 'Give the details only you know.' },
]

function PromptUpgrade({ onDone }: { onDone: () => void }) {
  const [pick, setPick] = useState<Record<number, 'good' | 'weak'>>({})
  const flip = useMemo(() => UPGRADE.map((_, i) => i % 2 === 1), [])
  const built = UPGRADE.map((u, i) => (pick[i] ? u[pick[i]] : '')).filter(Boolean).join(' ')
  const all = Object.keys(pick).length === UPGRADE.length
  const strong = UPGRADE.every((_, i) => pick[i] === 'good')
  return (
    <div className="stack" style={{ marginTop: 8 }}>
      <div className="feedback good">Spot on. Now use it. Rebuild the weak prompt <b>"help with history"</b> by picking the stronger option for each part.</div>
      {UPGRADE.map((u, i) => {
        const opts = flip[i] ? (['weak', 'good'] as const) : (['good', 'weak'] as const)
        return (
          <div key={u.pillar}>
            <div className="label">{u.pillar} <span className="tiny" style={{ textTransform: 'none', fontStyle: 'normal', letterSpacing: 0 }}>· {u.why}</span></div>
            <div className="grid g2" style={{ gap: 8, marginTop: 6 }}>
              {opts.map((k) => (
                <button key={k} className={`choice ${pick[i] === k ? (k === 'good' ? 'right' : 'wrong') : ''}`} style={{ display: 'block', width: '100%', textAlign: 'left' }} aria-pressed={pick[i] === k} onClick={() => setPick((p) => ({ ...p, [i]: k }))}>
                  {u[k]}
                </button>
              ))}
            </div>
          </div>
        )
      })}
      <div className="card flat small" style={{ fontFamily: 'ui-monospace, monospace', minHeight: 60 }}>{built || 'Your prompt builds here…'}</div>
      {all && !strong && <div className="feedback bad">One or more parts are still vague. Swap the red ones for something more specific.</div>}
      {strong && <button className="btn-gold" onClick={onDone}>Earn Prompt Pro →</button>}
    </div>
  )
}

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
                  <button key={n} className="btn-sm" aria-pressed={sel[i] === n} style={sel[i] === n ? SEL : undefined} onClick={() => { setSel((x) => ({ ...x, [i]: n })); setChecked(false) }}>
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
        {checked && !allRight && <span className="small" style={{ color: 'var(--bad)', fontWeight: 600 }}>Some are in the wrong place. Try again.</span>}
      </div>
      {checked && allRight && <PromptUpgrade onDone={onDone} />}
    </Step>
  )
}

function Quiz({ q, opts, correct, why, onDone, cta }: { q: string; opts: string[]; correct: number; why: string; onDone: () => void; cta: string }) {
  const [pick, setPick] = useState<number | null>(null)
  return (
    <>
      <p style={{ fontWeight: 600, fontSize: 18 }}>{q}</p>
      <div className="stack">
        {mixOrder(opts.length, q).map((i) => [i, opts[i]] as const).map(([i, o]) => (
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

const SEL: React.CSSProperties = { background: '#d8f65a', color: '#15121f', boxShadow: 'inset 0 0 0 2px #15121f' }

const SOURCES: { name: string; what: string; best: 'trust' | 'check' | 'skip'; why: string }[] = [
  { name: 'SEAI, Energy in Ireland report', what: 'Government energy agency, yearly statistics with methods explained', best: 'trust', why: 'A public body that publishes its data and how it was collected. Still note the year.' },
  { name: 'A heat pump company blog', what: '"Ireland is smashing its green targets! Book a free survey today."', best: 'check', why: 'It may quote real numbers, but it is selling something. Follow its links back to the original source.' },
  { name: 'A Reddit thread', what: 'Anonymous users arguing about wind farms, 400 upvotes', best: 'skip', why: 'Upvotes measure popularity, not accuracy. Useful for ideas, never as a source.' },
  { name: 'Wikipedia: Wind power in Ireland', what: 'Well-linked summary with 120 references at the bottom', best: 'check', why: 'Great starting map. Do not cite it, cite the references it points to.' },
  { name: 'EirGrid system data', what: 'The grid operator\'s published figures on wind share of electricity', best: 'trust', why: 'The organisation that actually runs the grid, publishing its own measurements.' },
  { name: 'A chatbot answer with no links', what: '"Ireland got 52.7% of its electricity from wind in 2023."', best: 'skip', why: 'Might be right, might be invented. No source means nothing to check, so you cannot use it as is.' },
]
const BIN_LABEL = { trust: 'Trust', check: 'Check further', skip: 'Skip' } as const

function Research({ onDone }: { onDone: () => void }) {
  const [bins, setBins] = useState<Record<number, 'trust' | 'check' | 'skip'>>({})
  const [checked, setChecked] = useState(false)
  const score = SOURCES.filter((s, i) => bins[i] === s.best).length
  const all = Object.keys(bins).length === SOURCES.length
  return (
    <Step kicker="Skill 2 · Deep research" title="Research like a detective">
      <p>Deep research tools can read dozens of websites for you in minutes. They are brilliant at finding sources and terrible at knowing which ones to trust. That part is your job.</p>
      <div className="card lav" style={{ padding: 18 }}>
        <div className="label">Your research question</div>
        <p className="serif" style={{ fontSize: 'clamp(18px, 2.4vw, 22px)', margin: '6px 0 0' }}>How much of Ireland's electricity comes from wind?</p>
        <p className="small" style={{ margin: '6px 0 0' }}>A deep research tool came back with these six sources. Sort each one.</p>
      </div>
      <div className="stack">
        {SOURCES.map((s, i) => {
          const ok = checked && bins[i] === s.best
          const bad = checked && bins[i] !== s.best
          return (
            <div key={i} className="card flat" style={{ borderColor: ok ? 'var(--good)' : bad ? 'var(--bad)' : undefined }}>
              <b>{s.name}</b>
              <p className="small" style={{ margin: '4px 0 8px' }}>{s.what}</p>
              <div className="row" style={{ gap: 6 }}>
                {(['trust', 'check', 'skip'] as const).map((b) => (
                  <button key={b} className="btn-sm" style={bins[i] === b ? SEL : undefined} aria-pressed={bins[i] === b} onClick={() => { setBins((x) => ({ ...x, [i]: b })); setChecked(false) }}>
                    {BIN_LABEL[b]}
                  </button>
                ))}
              </div>
              {checked && <p className="small" style={{ margin: '8px 0 0' }}><b>{ok ? 'Yes. ' : `Best answer: ${BIN_LABEL[s.best]}. `}</b>{s.why}</p>}
            </div>
          )
        })}
      </div>
      <div className="row">
        <button onClick={() => setChecked(true)} disabled={!all}>Check my sort</button>
        {checked && <span className="serif" style={{ fontSize: 22 }}>{score} / {SOURCES.length}</span>}
      </div>
      {checked && (
        <>
          <div className={`feedback ${score >= 4 ? 'good' : 'bad'}`}>
            {score >= 4 ? 'Strong detective work. ' : 'Tricky, right? '}
            The rule: trust people who <b>measured it themselves</b> and show their method, check anyone who is <b>summarising or selling</b>, and skip anything you <b>can't trace back</b>.
          </div>
          <Quiz
            q="So what's the best way to use a deep research tool for a CBA?"
            opts={[
              'Copy its summary straight into my project',
              'Let it find sources, then open the best ones and take the facts from them directly',
              'Only use the first source it lists',
              'Ask it to rate its own sources and believe the ratings',
            ]}
            correct={1}
            why="Exactly. AI does the searching, you do the judging, and your facts come from the original sources like SEAI or EirGrid."
            onDone={onDone}
            cta="Earn Deep Diver →"
          />
        </>
      )}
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

const BRAND = {
  subject: [
    { id: 'dumbbell', label: 'A dumbbell' },
    { id: 'bolt', label: 'A lightning bolt' },
    { id: 'peak', label: 'A mountain peak' },
  ],
  style: [
    { id: 'flat', label: 'Flat, minimal' },
    { id: 'neon', label: 'Neon glow' },
    { id: 'sketch', label: 'Hand-drawn' },
  ],
  colours: [
    { id: 'purple', label: 'Purple and lime', bg: '#7b3fe4', fg: '#d8f65a' },
    { id: 'navy', label: 'Navy and gold', bg: '#1d2a4a', fg: '#f2c14e' },
    { id: 'black', label: 'Black and orange', bg: '#15121f', fg: '#ff8a3d' },
  ],
} as const

function LogoPreview({ subject, style, colour, noText }: { subject?: string; style?: string; colour?: string; noText: boolean }) {
  const c = BRAND.colours.find((x) => x.id === colour) ?? { bg: '#e9e4f5', fg: '#8a7fa8' }
  const sw = style === 'sketch' ? 4 : 0
  const filter = style === 'neon' ? 'url(#glow)' : undefined
  const shape =
    subject === 'dumbbell' ? (
      <g fill={c.fg} stroke={style === 'sketch' ? c.fg : 'none'} strokeWidth={sw} fillOpacity={style === 'sketch' ? 0.15 : 1} strokeLinejoin="round">
        <rect x="26" y="44" width="14" height="42" rx="5" /><rect x="100" y="44" width="14" height="42" rx="5" /><rect x="40" y="60" width="60" height="10" rx="4" />
      </g>
    ) : subject === 'bolt' ? (
      <path d="M78 22 44 76h24l-8 42 36-56H72z" fill={c.fg} stroke={style === 'sketch' ? c.fg : 'none'} strokeWidth={sw} fillOpacity={style === 'sketch' ? 0.15 : 1} strokeLinejoin="round" />
    ) : subject === 'peak' ? (
      <path d="M20 104 58 40l18 28 12-16 32 52z" fill={c.fg} stroke={style === 'sketch' ? c.fg : 'none'} strokeWidth={sw} fillOpacity={style === 'sketch' ? 0.15 : 1} strokeLinejoin="round" />
    ) : (
      <text x="70" y="80" textAnchor="middle" fontSize="40" fill={c.fg}>?</text>
    )
  return (
    <svg width="180" height="180" viewBox="0 0 140 140" role="img" aria-label="Logo preview" style={{ borderRadius: 28, boxShadow: '0 10px 30px rgba(40,20,90,.25)', transition: 'all .3s' }}>
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      <rect width="140" height="140" rx="28" fill={c.bg} />
      <g filter={filter} key={`${subject}${style}${colour}`} style={{ animation: 'rise .45s ease both' }}>{shape}</g>
      {!noText && subject && <text x="70" y="128" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff" letterSpacing="1">LIFT LAAB</text>}
    </svg>
  )
}

function ImageGen({ onDone }: { onDone: () => void }) {
  const [quizDone, setQuizDone] = useState(false)
  const [pick, setPick] = useState<{ subject?: string; style?: string; colour?: string }>({})
  const [noText, setNoText] = useState(false)
  const lab = (k: 'subject' | 'style' | 'colours', id?: string) => (BRAND[k] as readonly { id: string; label: string }[]).find((x) => x.id === id)?.label.toLowerCase()
  const ready = pick.subject && pick.style && pick.colour
  const prompt = `A ${lab('style', pick.style) ?? '[style]'} logo of ${lab('subject', pick.subject) ?? '[subject]'} for a student gym brand called Lift Lab. Colours: ${lab('colours', pick.colour) ?? '[colours]'}. Simple shapes, plain background.${noText ? ' Do not put any text or letters in the image.' : ''}`
  return (
    <Step kicker="Skill 4 · Image generation" title="From sketch to brand">
      <p>Image generators draw exactly what you describe, so vague words get vague pictures. In the workshop, a pencil sketch became the Lift Lab brand.</p>
      {!quizDone ? (
        <Quiz
          q="Which prompt gives the best logo?"
          opts={['"Make a cool gym logo"', '"A flat, minimal logo of a dumbbell for a student gym brand called Lift Lab. Purple and lime. Simple shapes, no text in the image, white background."', '"Logo, gym, nice, modern, 4k, amazing"']}
          correct={1}
          why="Yes. Style, subject, name, colours, and a warning (no text, since image AI often misspells words). That's all four parts of a prompt again."
          onDone={() => setQuizDone(true)}
          cta="Now design your own →"
        />
      ) : (
        <div className="grid g2" style={{ alignItems: 'start' }}>
          <div className="stack">
            {(['subject', 'style', 'colours'] as const).map((k) => {
              const key = k === 'colours' ? 'colour' : k
              return (
                <div key={k}>
                  <div className="label">{k === 'colours' ? 'Colours' : k[0].toUpperCase() + k.slice(1)}</div>
                  <div className="row" style={{ gap: 6, marginTop: 6 }}>
                    {BRAND[k].map((o) => (
                      <button key={o.id} className="btn-sm" aria-pressed={pick[key] === o.id} style={pick[key] === o.id ? SEL : undefined} onClick={() => setPick((p) => ({ ...p, [key]: o.id }))}>
                        {o.label}
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
            <label className="row" style={{ gap: 10, cursor: 'pointer', fontWeight: 600 }}>
              <input type="checkbox" checked={noText} onChange={(e) => setNoText(e.target.checked)} style={{ width: 22, height: 22, minHeight: 0, accentColor: '#7b3fe4' }} />
              Add a warning: no text in the image
            </label>
            <div className="card flat small" style={{ fontFamily: 'ui-monospace, monospace' }}>{prompt}</div>
          </div>
          <div className="stack" style={{ display: 'grid', justifyItems: 'center', textAlign: 'center' }}>
            <LogoPreview subject={pick.subject} style={pick.style} colour={pick.colour} noText={noText} />
            {ready && !noText && <div className="feedback bad" style={{ textAlign: 'left' }}>See "LIFT LAAB"? Image AI often misspells words. Add the warning and put the name on later in Canva or Slides.</div>}
            {ready && noText && (
              <>
                <div className="feedback good" style={{ textAlign: 'left' }}>Clean logo, no spelling mistakes. Real designers add the brand name afterwards, where they control the font.</div>
                <button className="btn-gold" onClick={onDone}>Earn Brand Maker →</button>
              </>
            )}
          </div>
        </div>
      )}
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
