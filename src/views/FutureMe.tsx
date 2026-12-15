import { useState } from 'react'
import { Icon, LessonFlow, PageHead, Reflect, Reveal } from '../components/ui'
import { Robot, Speech } from '../components/scenes'
import { complete, saveReflection, useStore } from '../store'

/** Module 8: AI, the planet and your future. An energy calculator, a "who does this task?" sorter, and a career card for a job that doesn't exist yet. */

// Rough per-use estimates in watt-hours from 2025 studies (Google's Gemini report, Epoch AI, Hugging Face / MIT Technology Review). They vary a lot by model.
const USES = [
  { id: 'text', label: 'Chatbot questions', wh: 0.3, max: 100, unit: 'questions', note: 'About 0.24 to 0.3 Wh each for a typical text prompt' },
  { id: 'img', label: 'AI images', wh: 3, max: 50, unit: 'images', note: 'Roughly 1 to 3 Wh each, depending on the model' },
  { id: 'vid', label: '5-second AI videos', wh: 900, max: 10, unit: 'clips', note: 'Hundreds of Wh each in early tests. By far the hungriest' },
  { id: 'stream', label: 'Hours of streaming video', wh: 80, max: 8, unit: 'hours', note: 'About 80 Wh an hour including your screen' },
] as const
const KETTLE = 100 // Wh to boil a full kettle, roughly
const PHONE = 15 // Wh for a full phone charge, roughly

const JOBS: { job: string; icon: string; tasks: { t: string; ai: boolean; why: string }[] }[] = [
  {
    job: 'Nurse',
    icon: 'users',
    tasks: [
      { t: 'Comforting a frightened patient before surgery', ai: false, why: 'Care, trust and empathy are human strengths.' },
      { t: 'Flagging which patients’ readings look worrying overnight', ai: true, why: 'Spotting patterns in monitor data is exactly what AI is good at. A nurse still decides.' },
      { t: 'Writing up shift notes from a voice recording', ai: true, why: 'Transcribing and summarising saves time, as long as the nurse checks it.' },
      { t: 'Deciding whether to call the doctor at 3am', ai: false, why: 'A judgement call with a life at stake. Humans stay responsible.' },
    ],
  },
  {
    job: 'Mechanic',
    icon: 'build',
    tasks: [
      { t: 'Reading the car’s fault codes and suggesting likely causes', ai: true, why: 'AI can match codes against millions of past repairs.' },
      { t: 'Explaining the repair and the bill to a worried customer', ai: false, why: 'Honesty and reassurance build trust and repeat customers.' },
      { t: 'Ordering parts before stock runs out', ai: true, why: 'Predicting demand from past orders is a classic AI job.' },
      { t: 'Fixing a seized bolt in a tight space', ai: false, why: 'Skilled hands-on work is hard for robots and AI.' },
    ],
  },
  {
    job: 'Graphic designer',
    icon: 'image',
    tasks: [
      { t: 'Making 20 quick rough logo ideas to react to', ai: true, why: 'Fast drafts are a great use of image AI.' },
      { t: 'Understanding what a local café owner really wants', ai: false, why: 'Listening, asking questions and reading people is human work.' },
      { t: 'Resizing one design for Instagram, TikTok and a poster', ai: true, why: 'Repetitive formatting is easy to automate.' },
      { t: 'Choosing the final design and standing over it', ai: false, why: 'Taste, judgement and responsibility stay with the designer.' },
    ],
  },
]

const PASSIONS = ['Sport', 'Music', 'Health', 'Climate', 'Fashion', 'Gaming', 'Farming', 'Film']
const AISKILLS = ['Prompting', 'Data', 'Fact-checking', 'Building apps', 'Ethics']
const ROLE: Record<string, string> = { Prompting: 'Creative Director', Data: 'Data Coach', 'Fact-checking': 'Truth Analyst', 'Building apps': 'App Maker', Ethics: 'Fairness Lead' }
const DOES: Record<string, string> = {
  Prompting: 'directs AI tools to produce first drafts, then shapes them with human taste',
  Data: 'reads patterns in data to make better calls than gut feeling alone',
  'Fact-checking': 'checks what AI tools claim before anyone acts on it',
  'Building apps': 'builds small apps with AI to fix real problems',
  Ethics: 'makes sure the AI used is fair, safe and honest',
}

export default function FutureMe() {
  const done = useStore((s) => s.done)
  const [at, setAt] = useState(0)
  const stages = [
    { id: 'energy', label: 'Energy check', done: !!done['future:energy'] },
    { id: 'jobs', label: 'Who does it?', done: !!done['future:jobs'] },
    { id: 'card', label: 'Future job card', done: !!done['reflect:career'] },
    { id: 'reflect', label: 'Reflect', done: !!done['reflect:future'] },
  ]
  return (
    <>
      <PageHead scene="future" num="8" kicker="Module 8 · AI, the planet and your future" title={<>Future <em className="goldtext">you</em>, with AI</>}>
        <p style={{ maxWidth: 640, fontSize: 18 }}>
          AI runs on electricity, and it's changing jobs. Find out what your AI use really costs the planet, which tasks stay human, and design a career that doesn't exist yet.
        </p>
        <LessonFlow stages={stages} at={at} onPick={setAt} />
      </PageHead>
      <section className="wrap section" key={at}>
        {at === 0 && <Energy next={() => setAt(1)} />}
        {at === 1 && <Jobs next={() => setAt(2)} />}
        {at === 2 && <Card next={() => setAt(3)} />}
        {at === 3 && <Reflect id="future" prompt="Which part of the job you want could AI help with, and which part should always stay human? Why?" onSave={(t) => saveReflection('future', t)} />}
      </section>
    </>
  )
}

function Energy({ next }: { next: () => void }) {
  const [n, setN] = useState<Record<string, number>>({ text: 20, img: 5, vid: 0, stream: 2 })
  const total = USES.reduce((a, u) => a + u.wh * (n[u.id] ?? 0), 0)
  const kettles = total / KETTLE
  const biggest = [...USES].sort((a, b) => b.wh * (n[b.id] ?? 0) - a.wh * (n[a.id] ?? 0))[0]
  const tried = (n.vid ?? 0) > 0
  return (
    <div className="grid g2" style={{ alignItems: 'start' }}>
      <div className="card stack">
        <div className="label">Your digital day</div>
        <h2 style={{ margin: 0 }}>How much energy does your AI use?</h2>
        {USES.map((u) => (
          <label key={u.id} style={{ display: 'grid', gap: 4 }}>
            <span className="row spread">
              <b>{u.label}</b>
              <span className="xpbadge">{n[u.id]} {u.unit}</span>
            </span>
            <input type="range" min={0} max={u.max} value={n[u.id]} onChange={(e) => setN({ ...n, [u.id]: +e.target.value })} aria-label={u.label} />
            <span className="tiny muted">{u.note}</span>
          </label>
        ))}
        <p className="tiny muted" style={{ margin: 0 }}>Rough estimates from 2025 studies by Google, Epoch AI and Hugging Face. Real numbers vary by model and data centre.</p>
      </div>
      <div className="stack">
        <Reveal className="card lime" style={{ textAlign: 'center' }}>
          <div className="label">Your total</div>
          <div className="serif" style={{ fontSize: 'clamp(44px, 7vw, 72px)', lineHeight: 1.05, marginTop: 8 }}>{total >= 1000 ? `${(total / 1000).toFixed(2)} kWh` : `${Math.round(total)} Wh`}</div>
          <p style={{ fontSize: 18, margin: '6px 0 0' }}>
            ≈ <b>{kettles < 0.1 ? 'less than a tenth of' : kettles.toFixed(1)}</b> {kettles < 0.1 ? 'a kettle' : 'kettles boiled'} · <b>{(total / PHONE).toFixed(1)}</b> phone charges
          </p>
          <div aria-hidden style={{ fontSize: 26, letterSpacing: 4, marginTop: 8, minHeight: 34 }}>{'☕'.repeat(Math.min(30, Math.round(kettles)))}</div>
          {total > 0 && <p className="small" style={{ margin: 0 }}>Biggest slice: <b>{biggest.label.toLowerCase()}</b></p>}
        </Reveal>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
          <Robot size={96} mood={tried ? 'wow' : 'think'} wave={false} />
          <Speech style={{ marginBottom: 60 }}>{tried ? 'Whoa! One short AI video can use more than a hundred chatbot chats. Choose the tool that fits the job.' : 'Try adding a single AI video clip and watch what happens.'}</Speech>
        </div>
        <div className="card flat">
          <div className="label">Why it matters in Ireland</div>
          <p style={{ margin: '10px 0 0' }}>
            In 2025, data centres used about 23% of all the electricity in Ireland, nearly as much as every home in the country combined (CSO). One question is tiny. Billions of them, plus video, add up.
          </p>
        </div>
        <button className="btn-gold" style={{ alignSelf: 'start' }} onClick={() => { complete('future:energy', 40, 'Worked out the energy cost of AI'); next() }}>
          Next: who does the job? <Icon id="arrow" size={16} />
        </button>
      </div>
    </div>
  )
}

function Jobs({ next }: { next: () => void }) {
  const [j, setJ] = useState(0)
  const [ans, setAns] = useState<Record<string, boolean>>({})
  const job = JOBS[j]
  const key = (ti: number) => `${j}-${ti}`
  const answered = Object.keys(ans).length
  const right = Object.entries(ans).filter(([k, v]) => { const [a, b] = k.split('-').map(Number); return JOBS[a].tasks[b].ai === v }).length
  const all = JOBS.reduce((a, x) => a + x.tasks.length, 0)
  const pick = (ti: number, v: boolean) =>
    setAns((cur) => {
      if (key(ti) in cur) return cur
      const n = { ...cur, [key(ti)]: v }
      if (Object.keys(n).length === all) setTimeout(() => complete('future:jobs', 40, 'Sorted tasks into AI and human'))
      return n
    })
  return (
    <div className="stack">
      <div className="row spread">
        <div className="row" style={{ gap: 8 }} role="tablist">
          {JOBS.map((x, i) => (
            <button key={x.job} role="tab" aria-selected={i === j} className="btn-sm" onClick={() => setJ(i)} style={{ background: i === j ? '#d8f65a' : undefined, color: i === j ? '#15121f' : undefined, boxShadow: i === j ? 'inset 0 0 0 2px #15121f' : undefined }}>
              <Icon id={x.icon} size={16} /> {x.job}
            </button>
          ))}
        </div>
        <span className="xpbadge">{right}/{answered} agree with us · {answered}/{all} sorted</span>
      </div>
      <h2 style={{ margin: 0 }}>A day as a {job.job.toLowerCase()}: who should do each task?</h2>
      <div className="grid g2">
        {job.tasks.map((t, ti) => {
          const has = key(ti) in ans
          const a = ans[key(ti)]
          return (
            <Reveal key={key(ti)} delay={ti * 60}>
              <div className={`card ${has ? (a === t.ai ? 'lime' : 'peach') : ''}`} style={{ height: '100%' }}>
                <p style={{ fontWeight: 800, fontSize: 18, marginTop: 0 }}>{t.t}</p>
                {!has ? (
                  <div className="row" style={{ gap: 8 }}>
                    <button className="btn-sm" onClick={() => pick(ti, true)}>🤖 AI can help a lot</button>
                    <button className="btn-sm" onClick={() => pick(ti, false)}>🙋 Human leads</button>
                  </div>
                ) : (
                  <p style={{ margin: 0 }}>
                    <b>{t.ai ? 'AI can help a lot.' : 'Human leads.'}</b> {t.why}
                  </p>
                )}
              </div>
            </Reveal>
          )
        })}
      </div>
      <div className="card flat">
        <p style={{ margin: 0 }}>
          Notice the pattern: AI rarely takes a whole <b>job</b>. It takes <b>tasks</b>, usually the repetitive, pattern-heavy ones. The human parts (care, judgement, trust, hands-on skill) become more valuable, not less.
        </p>
      </div>
      <div className="row">
        {j < JOBS.length - 1 && <button onClick={() => setJ(j + 1)}>Next job: {JOBS[j + 1].job} →</button>}
        <button className="btn-gold" onClick={next}>Design my future job <Icon id="arrow" size={16} /></button>
      </div>
    </div>
  )
}

function Card({ next }: { next: () => void }) {
  const name = useStore((s) => s.name)
  const saved = useStore((s) => s.reflections?.career)
  const [p, setP] = useState('Sport')
  const [k, setK] = useState('Data')
  const title = `${p} ${ROLE[k]}`
  const text = `${title}: in 2035, ${name || 'I'} ${name ? 'works' : 'work'} in ${p.toLowerCase()} and ${DOES[k]}.`
  return (
    <div className="grid g2" style={{ alignItems: 'start' }}>
      <div className="card stack">
        <div className="label">Mix and match</div>
        <h2 style={{ margin: 0 }}>Invent a job for 2035</h2>
        <div>
          <b>Something you love</b>
          <div className="row" style={{ gap: 6, marginTop: 8 }}>
            {PASSIONS.map((x) => (
              <button key={x} className="btn-sm" aria-pressed={p === x} onClick={() => setP(x)} style={{ background: p === x ? '#d8f65a' : undefined, color: p === x ? '#15121f' : undefined, boxShadow: p === x ? 'inset 0 0 0 2px #15121f' : undefined }}>{x}</button>
            ))}
          </div>
        </div>
        <div>
          <b>An AI skill from this course</b>
          <div className="row" style={{ gap: 6, marginTop: 8 }}>
            {AISKILLS.map((x) => (
              <button key={x} className="btn-sm" aria-pressed={k === x} onClick={() => setK(x)} style={{ background: k === x ? '#d8f65a' : undefined, color: k === x ? '#15121f' : undefined, boxShadow: k === x ? 'inset 0 0 0 2px #15121f' : undefined }}>{x}</button>
            ))}
          </div>
        </div>
        <p className="small muted" style={{ margin: 0 }}>Plenty of today's jobs, like social media manager and app developer, didn't exist when your parents were in TY.</p>
      </div>
      <div className="stack">
        <Reveal className="card" style={{ background: 'var(--navy)', color: '#fff', padding: 28, transform: 'rotate(-1.5deg)', boxShadow: '0 0 0 3px #d8f65a, 0 20px 50px -20px #7b3fe4' }}>
          <div className="tiny" style={{ letterSpacing: '.12em', textTransform: 'uppercase', color: '#d8f65a', fontWeight: 800 }}>Career card · 2035</div>
          <div className="serif" style={{ fontSize: 'clamp(28px, 4vw, 40px)', lineHeight: 1.05, marginTop: 10 }}>{title}</div>
          <p style={{ margin: '12px 0 0', fontSize: 17 }}>{text.split(': ')[1]}</p>
          <div className="row" style={{ gap: 6, marginTop: 14 }}>
            <span className="pill" style={{ background: '#d8f65a', color: '#15121f' }}>{p}</span>
            <span className="pill" style={{ background: '#a77bff', color: '#fff' }}>{k}</span>
          </div>
        </Reveal>
        <div className="row">
          <button className="btn-gold" onClick={() => { saveReflection('career', text, 30); next() }}>
            {saved ? 'Update my card' : 'Save card to portfolio'} <Icon id="check" size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
