import { useState } from 'react'
import { Icon, LessonFlow, PageHead, Reflect, Reveal } from '../components/ui'
import { Robot, Speech } from '../components/scenes'
import { award, complete, saveReflection, setState, useStore, type AiLogEntry } from '../store'

/** Module 10: using AI honestly. The SEC rules in plain English, a "should I use AI?" game, and an AI Use Log that writes references and a declaration. */

const TOOLS: Record<string, { org: string; name: string; url: string; kind: string }> = {
  ChatGPT: { org: 'OpenAI', name: 'ChatGPT', url: 'https://chatgpt.com', kind: 'Large language model' },
  Gemini: { org: 'Google', name: 'Gemini', url: 'https://gemini.google.com', kind: 'Large language model' },
  Copilot: { org: 'Microsoft', name: 'Copilot', url: 'https://copilot.microsoft.com', kind: 'Large language model' },
  Claude: { org: 'Anthropic', name: 'Claude', url: 'https://claude.ai', kind: 'Large language model' },
  'Academy coach': { org: 'AI Unleashed', name: 'Academy prompt coach', url: 'https://aiunleashedireland.com', kind: 'School-safe AI assistant' },
}
const PURPOSES = ['Brainstorming ideas', 'Explaining something I did not understand', 'Finding sources to check', 'Feedback on my draft', 'Checking spelling and grammar', 'Making an image']

const SCENARIOS: { s: string; a: 'yes' | 'care' | 'no'; why: string }[] = [
  { s: 'Brainstorm 10 possible topics for your History research study.', a: 'care', why: "Fine for ideas, as long as your teacher agrees first and you log it. The final choice and the research must be yours." },
  { s: 'Write the conclusion of your Leaving Cert coursework for you.', a: 'no', why: 'That is the assessed work itself. Submitting it is plagiarism and can cost you all the marks for the component.' },
  { s: "Explain photosynthesis in simpler words because the textbook isn't clicking.", a: 'yes', why: 'Using AI as a tutor to understand something is a great use. Check it against your notes, because it can still be wrong.' },
  { s: 'Make up quotes from survey respondents to make your project look better.', a: 'no', why: 'Fabricating data is dishonest whether a human or an AI does it.' },
  { s: "Suggest where your essay's argument is weak, then you rewrite it yourself.", a: 'care', why: 'Feedback can help, but log it and say so in your declaration. The rewriting must be your own.' },
  { s: 'Find the date Newgrange was built and copy it straight into your project.', a: 'no', why: 'AI can hallucinate facts. Find a reliable source, check it, then cite that source, not the chatbot.' },
  { s: 'Make a logo for your mini-company (with your teacher knowing).', a: 'care', why: 'A good use for TY projects. Say it was AI-generated and note the tool and your prompt.' },
  { s: 'Practise Irish oral exam questions by chatting with an AI.', a: 'yes', why: 'Practice is a smart use. Nothing is being submitted for marks.' },
]
const LABEL = { yes: 'Go for it', care: 'Yes, with care', no: "Don't" }

export function reference(e: AiLogEntry) {
  const t = TOOLS[e.tool] ?? TOOLS.ChatGPT
  const d = new Date(e.date)
  const pretty = d.toLocaleDateString('en-IE', { day: 'numeric', month: 'long', year: 'numeric' })
  return {
    intext: `(${t.org}, ${d.getFullYear()})`,
    full: `${t.org} (${d.getFullYear()}) ${t.name} [${t.kind}]. Prompt: "${e.prompt.trim() || '…'}". Available at: ${t.url} (Accessed: ${pretty}).`,
  }
}

export function declaration(log: AiLogEntry[], name: string) {
  if (!log.length) return 'I did not use any AI tools in this work.'
  const tools = [...new Set(log.map((e) => (TOOLS[e.tool] ?? TOOLS.ChatGPT).name))].join(', ')
  const uses = [...new Set(log.map((e) => e.purpose.toLowerCase()))].join('; ')
  return `I, ${name || '[name]'}, used ${tools} for: ${uses}. Every use is listed in my AI Use Log with the prompt I gave, what the tool produced and what I changed. I agreed this use with my teacher before starting. All AI-generated material is quoted and referenced. The ideas, analysis and final wording are my own.`
}

export default function AiLog() {
  const done = useStore((s) => s.done)
  const [at, setAt] = useState(0)
  const stages = [
    { id: 'learn', label: 'The rules', done: !!done['log:learn'] },
    { id: 'decide', label: 'Should I?', done: !!done['log:decide'] },
    { id: 'log', label: 'AI Use Log', done: !!done['log:entry'] },
    { id: 'reflect', label: 'Reflect', done: !!done['reflect:log'] },
  ]
  return (
    <>
      <PageHead scene="log" num="10" kicker="Module 10 · Using AI honestly" title={<>The AI <em className="goldtext">Use Log</em></>}>
        <p style={{ maxWidth: 640, fontSize: 18 }}>
          AI can be a brilliant study partner, or a quick way to lose all your marks. Learn the rules for coursework, practise the judgement calls, and keep a log that writes your references for you.
        </p>
        <LessonFlow stages={stages} at={at} onPick={setAt} />
      </PageHead>
      <section className="wrap section" key={at}>
        {at === 0 && <Rules next={() => { complete('log:learn', 25, 'Learned the rules for AI in coursework'); setAt(1) }} />}
        {at === 1 && <Decide next={() => setAt(2)} />}
        {at === 2 && <LogBook next={() => setAt(3)} />}
        {at === 3 && <Reflect id="log" prompt="Where is the line for you between AI helping you learn and AI doing the work?" onSave={(t) => saveReflection('log', t)} />}
      </section>
    </>
  )
}

function Rules({ next }: { next: () => void }) {
  const rules = [
    ['Ask first', 'Talk to your teacher about any AI you plan to use, before you start.', 'users'],
    ['Quote it and reference it', "Anything an AI wrote or made goes in quotation marks with a reference. If you don't, it counts as plagiarism.", 'factcheck'],
    ['Keep a log', 'Record the tool, your prompt, what it gave you and what you changed. Your log is your proof.', 'build'],
    ['Make it yours', "Marks are for your own thinking. AI material you include earns nothing unless you use it to develop your own work.", 'spark'],
  ] as const
  return (
    <div className="grid g2" style={{ alignItems: 'start' }}>
      <Reveal className="stack">
        <div className="label">What the exam rules say</div>
        <h2>Four rules that protect your marks</h2>
        <p style={{ fontSize: 18 }}>
          Since 2023, the State Examinations Commission has treated AI text like any other source. Used openly and referenced, it's allowed. Hidden, it's plagiarism, and that can mean <strong>losing every mark for the coursework</strong>, or worse.
        </p>
        <div className="note" style={{ maxWidth: 380 }}>
          AI is a helper,<br />not a shortcut.<br />Check it, think,<br />make it your own ✓
        </div>
        <button className="btn-gold" onClick={next} style={{ alignSelf: 'start', marginTop: 10 }}>
          Try the judgement game <Icon id="arrow" size={18} />
        </button>
      </Reveal>
      <div className="stack">
        {rules.map(([h, t, ic], i) => (
          <Reveal key={h} delay={i * 90}>
            <div className={`card ${['lime', 'sky', 'peach', 'lav'][i]}`} style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 16, alignItems: 'center' }}>
              <span className="serif" style={{ fontSize: 44, lineHeight: 1 }}>{i + 1}</span>
              <div>
                <h3 style={{ margin: 0, display: 'flex', gap: 8, alignItems: 'center' }}>
                  <Icon id={ic} size={20} /> {h}
                </h3>
                <p style={{ margin: '4px 0 0' }}>{t}</p>
              </div>
            </div>
          </Reveal>
        ))}
        <p className="tiny muted">Plain-English summary of SEC guidance for coursework. Always check your subject's own guidelines with your teacher.</p>
      </div>
    </div>
  )
}

function Decide({ next }: { next: () => void }) {
  const [ans, setAns] = useState<Record<number, 'yes' | 'care' | 'no'>>({})
  const [i, setI] = useState(0)
  const sc = SCENARIOS[i]
  const picked = ans[i]
  const score = Object.entries(ans).filter(([k, v]) => SCENARIOS[+k].a === v).length
  const finished = Object.keys(ans).length === SCENARIOS.length
  const pick = (v: 'yes' | 'care' | 'no') => {
    if (picked) return
    const n = { ...ans, [i]: v }
    setAns(n)
    if (v === sc.a) complete(`log:decide:${i}`, 10)
    if (Object.keys(n).length === SCENARIOS.length) {
      complete('log:decide', 40, 'Finished "Should I use AI for this?"')
      if (Object.entries(n).filter(([k, x]) => SCENARIOS[+k].a === x).length >= 6) award('honest', 'Honest Broker')
    }
  }
  return (
    <div className="grid g2" style={{ alignItems: 'start' }}>
      <div className="card">
        <div className="row spread">
          <span className="pill navy">Scenario {i + 1} of {SCENARIOS.length}</span>
          <span className="xpbadge">{score} right</span>
        </div>
        <h2 style={{ marginTop: 14, textTransform: 'none', fontStyle: 'normal', fontFamily: 'var(--sans)', fontWeight: 800, fontSize: 24, lineHeight: 1.3 }}>{sc.s}</h2>
        <p className="muted">Should you use AI for this?</p>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          {(['yes', 'care', 'no'] as const).map((v) => (
            <button key={v} className={`choice ${picked ? (v === sc.a ? 'right' : v === picked ? 'wrong' : '') : ''}`} disabled={!!picked} onClick={() => pick(v)} style={{ justifyContent: 'center', textAlign: 'center', fontWeight: 800 }}>
              {LABEL[v]}
            </button>
          ))}
        </div>
        {picked && (
          <div className={`feedback ${picked === sc.a ? 'good' : 'bad'}`} style={{ marginTop: 14 }}>
            <p style={{ fontWeight: 800 }}>{picked === sc.a ? 'Good call. +10 XP' : `The better answer: ${LABEL[sc.a]}`}</p>
            <p style={{ margin: 0 }}>{sc.why}</p>
            {i < SCENARIOS.length - 1 ? (
              <button style={{ marginTop: 12 }} onClick={() => setI(i + 1)}>
                Next scenario →
              </button>
            ) : (
              <button className="btn-gold" style={{ marginTop: 12 }} onClick={next}>
                Start your AI Use Log <Icon id="arrow" size={16} />
              </button>
            )}
          </div>
        )}
      </div>
      <div className="stack" style={{ alignItems: 'center', justifyItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
          <Robot size={110} mood={picked ? (picked === sc.a ? 'happy' : 'wow') : 'think'} wave={false} />
          <Speech style={{ marginBottom: 70 }}>{finished ? `${score} out of ${SCENARIOS.length}. ${score >= 6 ? 'You earned Honest Broker!' : 'Have another look at the ones you missed.'}` : picked ? (picked === sc.a ? 'Exactly what I would say.' : 'Tricky one! Read why.') : 'Hmm. Think about who gets the marks.'}</Speech>
        </div>
        <div className="card flat" style={{ width: '100%' }}>
          <div className="label">The test</div>
          <p style={{ margin: '10px 0 0' }}>
            Ask yourself: <b>is the AI helping me learn, or doing the part I'm being marked on?</b> And would I be happy to show my teacher exactly how I used it?
          </p>
        </div>
      </div>
    </div>
  )
}

function LogBook({ next }: { next: () => void }) {
  const log = useStore((s) => s.aiLog ?? [])
  const name = useStore((s) => s.name)
  const blank = { tool: 'ChatGPT', purpose: PURPOSES[0], task: '', prompt: '', output: '', changes: '' }
  const [f, setF] = useState(blank)
  const [copied, setCopied] = useState('')
  const set = (k: keyof typeof blank) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  const ok = f.task.trim() && f.prompt.trim().length > 8 && f.changes.trim().length > 8
  const add = () => {
    const e: AiLogEntry = { ...f, id: Date.now(), date: new Date().toISOString() }
    setState((s) => ({ aiLog: [e, ...(s.aiLog ?? [])] }))
    complete('log:entry', 50, 'Logged an AI use with a reference')
    if (log.length + 1 >= 3) award('honest', 'Honest Broker')
    setF(blank)
  }
  const copy = (t: string, k: string) => {
    navigator.clipboard?.writeText(t).catch(() => {})
    setCopied(k)
    setTimeout(() => setCopied(''), 1500)
  }
  const decl = declaration(log, name)
  return (
    <div className="grid g2" style={{ alignItems: 'start' }}>
      <div className="card stack">
        <div className="label">New log entry</div>
        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label htmlFor="lt">Tool</label>
            <select id="lt" value={f.tool} onChange={set('tool')}>
              {Object.keys(TOOLS).map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="lp">What for</label>
            <select id="lp" value={f.purpose} onChange={set('purpose')}>
              {PURPOSES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="lk">Which piece of work?</label>
          <input id="lk" value={f.task} onChange={set('task')} placeholder="e.g. TY mini-company business plan" />
        </div>
        <div>
          <label htmlFor="lq">Your exact prompt</label>
          <textarea id="lq" value={f.prompt} onChange={set('prompt')} style={{ minHeight: 80 }} placeholder="Paste what you typed into the AI" />
        </div>
        <div>
          <label htmlFor="lo">What it gave you (short summary)</label>
          <input id="lo" value={f.output} onChange={set('output')} placeholder="e.g. 10 name ideas for the business" />
        </div>
        <div>
          <label htmlFor="lc">What you changed, checked or rejected</label>
          <textarea id="lc" value={f.changes} onChange={set('changes')} style={{ minHeight: 80 }} placeholder="e.g. Picked one idea, rewrote it, checked the price on two supplier websites" />
        </div>
        <button className="btn-gold" disabled={!ok} onClick={add} style={{ alignSelf: 'start' }}>
          Add to my log · +50 XP
        </button>
      </div>

      <div className="stack">
        <div className="card navy on-navy">
          <div className="row spread">
            <div className="label">Your declaration</div>
            <button className="btn-sm btn-ghost" onClick={() => copy(decl, 'decl')}>
              {copied === 'decl' ? 'Copied ✓' : 'Copy'}
            </button>
          </div>
          <p style={{ margin: '12px 0 0', fontSize: 16 }}>{decl}</p>
          <p className="tiny muted" style={{ margin: '10px 0 0' }}>Updates as you log. Paste it at the end of your coursework, and check your subject's wording with your teacher.</p>
        </div>
        <div className="card">
          <div className="row spread">
            <h2 style={{ margin: 0 }}>Log · {log.length}</h2>
            {log.length > 0 && (
              <button className="btn-sm" onClick={next}>
                Reflect <Icon id="arrow" size={14} />
              </button>
            )}
          </div>
          {!log.length && <p className="muted" style={{ marginTop: 10 }}>No entries yet. Your first one earns 50 XP.</p>}
          <div className="stack" style={{ marginTop: 12 }}>
            {log.map((e) => {
              const r = reference(e)
              return (
                <div key={e.id} className="quest" style={{ gridTemplateColumns: '1fr auto', alignItems: 'start' }}>
                  <div>
                    <div style={{ fontWeight: 800 }}>
                      {e.task} <span className="pill" style={{ marginLeft: 6 }}>{e.tool}</span>
                    </div>
                    <div className="tiny muted" style={{ marginTop: 4 }}>{e.purpose} · {new Date(e.date).toLocaleDateString('en-IE')}</div>
                    <div className="small" style={{ marginTop: 8 }}>
                      <b>In text:</b> {r.intext}
                      <br />
                      <b>Reference:</b> <span className="mono" style={{ fontSize: 12.5 }}>{r.full}</span>
                    </div>
                  </div>
                  <button className="btn-sm btn-ghost" onClick={() => copy(r.full, String(e.id))}>
                    {copied === String(e.id) ? '✓' : 'Copy'}
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
