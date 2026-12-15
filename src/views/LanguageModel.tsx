import { useEffect, useMemo, useState } from 'react'
import { Icon, LessonFlow, PageHead, Reflect, Reveal, Typewriter } from '../components/ui'
import { MINI_CORPUS, NEXT_WORD, VIDEOS, CORPORA } from '../data/content'
import { candidates, generate, train } from '../ai/bigram'
import { award, complete, saveReflection, useStore } from '../store'

export default function LanguageModel() {
  const done = useStore((s) => s.done)
  const [at, setAt] = useState(0)
  const stages = [
    { id: 'learn', label: 'Learn', done: !!done['lm:learn'] },
    { id: 'play', label: 'Play', done: !!done['lm:play'] },
    { id: 'build', label: 'Build', done: !!done['lm:temp'] },
    { id: 'reflect', label: 'Reflect', done: !!done['reflect:lm'] },
  ]
  useEffect(() => {
    if (done['lm:play'] && done['lm:temp']) award('oracle', 'Word Oracle')
  }, [done])

  return (
    <>
      <PageHead scene="lm" video={VIDEOS.lm} num="03" kicker="Module 3 · Inside a chatbot" title={<>Be the <em className="goldtext">Language Model</em></>}>
        <p style={{ maxWidth: 640, fontSize: 18 }}>
          A chatbot doesn't look anything up. It writes one word at a time by predicting what usually comes next. Once you've played its game, you'll never trust it blindly again.
        </p>
        <LessonFlow stages={stages} at={at} onPick={setAt} />
      </PageHead>
      <section className="wrap section" key={at}>
        {at === 0 && <Learn next={() => { complete('lm:learn', 25); setAt(1) }} />}
        {at === 1 && <Play next={() => setAt(2)} />}
        {at === 2 && <Build next={() => setAt(3)} />}
        {at === 3 && <Reflect id="lm" prompt="When would you trust a chatbot's answer, and when would you check it?" onSave={(t) => saveReflection('lm', t)} />}
      </section>
    </>
  )
}

function Learn({ next }: { next: () => void }) {
  const model = useMemo(() => train(MINI_CORPUS), [])
  const seq = ['the', 'students', 'ate', 'chips', 'in', 'the', 'rain']
  const [k, setK] = useState(1)
  useEffect(() => {
    const t = setInterval(() => setK((x) => (x >= seq.length - 1 ? 1 : x + 1)), 1900)
    return () => clearInterval(t)
  }, [])
  const cands = candidates(model, seq[k - 1], 1)
  return (
    <div className="grid g2" style={{ alignItems: 'center' }}>
      <Reveal className="stack">
        <div className="label">The big idea</div>
        <h2>Every word is a prediction</h2>
        <p style={{ fontSize: 18 }}>
          A language model has read a huge amount of text. For any words so far, it has learned which word <em>usually</em> comes next, and how likely each option is. It picks one, adds it, and does it again. Hundreds of times a second.
        </p>
        <p style={{ fontSize: 18 }}>
          That's why it sounds so fluent. It's also why it can be <strong>confidently wrong</strong>: it's predicting what sounds right, not checking what is true.
        </p>
        <button className="btn-gold" onClick={next} style={{ alignSelf: 'start' }}>
          Play the prediction game <Icon id="arrow" size={18} />
        </button>
      </Reveal>
      <Reveal delay={150} className="card navy on-navy">
        <div className="label">Watch a model write</div>
        <p className="serif" style={{ fontSize: 'clamp(24px, 3vw, 34px)', lineHeight: 1.3, margin: '16px 0 20px', minHeight: 90 }}>
          {seq.slice(0, k).map((w, i) => (
            <span key={i} style={{ opacity: i === k - 1 ? 1 : 0.75 }}>{w} </span>
          ))}
          <span style={{ display: 'inline-block', width: 10, height: '0.9em', background: 'var(--gold)', verticalAlign: '-3px', animation: 'floaty 1s steps(2) infinite' }} />
        </p>
        <div className="tiny muted" style={{ marginBottom: 8 }}>What could come after "{seq[k - 1]}"?</div>
        <div style={{ display: 'grid', gap: 8 }} key={k}>
          {cands.map((c, i) => (
            <div key={c.w} className="reveal" style={{ animationDelay: `${i * 80}ms` }}>
              <div className="row spread small" style={{ fontWeight: 700 }}>
                <span style={{ color: c.w === seq[k] ? 'var(--gold-hi)' : undefined }}>{c.w === '.' ? '(full stop)' : c.w}</span>
                <span>{Math.round(c.p * 100)}%</span>
              </div>
              <div className="bar" style={{ height: 6 }}>
                <i style={{ width: `${c.p * 100}%`, opacity: c.w === seq[k] ? 1 : 0.45 }} />
              </div>
            </div>
          ))}
        </div>
        <p className="tiny muted" style={{ marginTop: 14, marginBottom: 0 }}>A real (tiny) model trained on a paragraph about school life. You'll train your own in the Build stage.</p>
      </Reveal>
    </div>
  )
}

function Play({ next }: { next: () => void }) {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<string | null>(null)
  const [pts, setPts] = useState(0)
  const r = NEXT_WORD[i]
  const order = useMemo(() => [...r.options].sort(() => Math.random() - 0.5), [i]) // eslint-disable-line
  const last = i === NEXT_WORD.length - 1
  const choose = (w: string) => {
    if (pick) return
    setPick(w)
    const p = r.options.find((o) => o.w === w)!.p
    setPts((x) => x + Math.round(p * 100))
    if (last) {
      complete('lm:mars', 20)
      complete('lm:play', 60, 'Be the Language Model: played the prediction game')
    }
  }
  return (
    <div className="grid g2" style={{ alignItems: 'start' }}>
      <div className="card stack">
        <div className="row spread">
          <span className="label">Round {i + 1} of {NEXT_WORD.length}</span>
          <span className="pill gold">{pts} pts</span>
        </div>
        <p className="tiny muted" style={{ margin: 0 }}>Think like the model: which word is most likely to come next? You score the model's probability for your pick.</p>
        <p className="serif" style={{ fontSize: 'clamp(28px, 3.6vw, 42px)', lineHeight: 1.2, margin: '10px 0' }}>
          {r.stem} <span style={{ borderBottom: '3px solid var(--gold)', display: 'inline-block', minWidth: 90, color: 'var(--gold-deep)' }}>{pick ?? ' '}</span>
        </p>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
          {order.map((o) => (
            <button key={o.w} className={`choice ${pick ? (o.w === r.options[0].w ? 'right' : pick === o.w ? 'wrong' : '') : ''}`} disabled={!!pick} onClick={() => choose(o.w)} style={{ justifyContent: 'center', fontSize: 18, fontWeight: 700 }}>
              {o.w}
            </button>
          ))}
        </div>
      </div>
      <div className="card navy on-navy stack" style={{ minHeight: 300 }}>
        <div className="label">The model's probabilities</div>
        {!pick && <p className="muted">Make your pick to see what the model would say.</p>}
        {pick && (
          <>
            {r.options.map((o, k) => (
              <div key={o.w} className="reveal" style={{ animationDelay: `${k * 90}ms` }}>
                <div className="row spread" style={{ fontWeight: 700 }}>
                  <span>{o.w}{o.w === pick ? '  ← your pick' : ''}</span>
                  <span className="serif" style={{ fontSize: 20 }}>{Math.round(o.p * 100)}%</span>
                </div>
                <div className="bar" style={{ height: 10 }}>
                  <i style={{ width: `${o.p * 100}%` }} />
                </div>
              </div>
            ))}
            <div className="feedback gold" style={{ color: 'var(--ink)' }}>{r.lesson}</div>
            {last ? (
              <button className="btn-gold" onClick={next} style={{ alignSelf: 'start' }}>
                Now build your own model <Icon id="arrow" size={18} />
              </button>
            ) : (
              <button className="plain" onClick={() => { setI(i + 1); setPick(null) }} style={{ alignSelf: 'start' }}>
                Next round <Icon id="arrow" size={18} />
              </button>
            )}
          </>
        )}
        <p className="tiny muted" style={{ marginTop: 'auto', marginBottom: 0 }}>Probabilities in this game are illustrative, set by hand to show how prediction works.</p>
      </div>
    </div>
  )
}

function Build({ next }: { next: () => void }) {
  const [text, setText] = useState(MINI_CORPUS)
  const model = useMemo(() => train(text), [text])
  const [seed, setSeed] = useState('the students')
  const [temp, setTemp] = useState(1)
  const [out, setOut] = useState<ReturnType<typeof generate>>([])
  const [tried, setTried] = useState<{ low: boolean; high: boolean }>({ low: false, high: false })
  const done = useStore((s) => s.done)
  const run = () => {
    setOut(generate(model, seed, temp))
    const t = { low: tried.low || temp <= 0.5, high: tried.high || temp >= 1.5 }
    setTried(t)
    if (t.low && t.high) complete('lm:temp', 60, 'Be the Language Model: trained a model and tested temperature')
  }
  const sentence = [seed, ...out.map((o) => o.w)].join(' ').replace(/ \./g, '.')
  const lastC = out[out.length - 2]?.cands ?? []
  return (
    <div className="grid g2" style={{ alignItems: 'start' }}>
      <div className="card stack">
        <div className="label">Step 1 · Training data</div>
        <h3 style={{ margin: 0 }}>Train a mini language model</h3>
        <p className="small muted" style={{ margin: 0 }}>This is the text it learns from. Change it, or paste something of your own, and it retrains instantly.</p>
        <div className="row" style={{ gap: 6 }}>
          <span className="small" style={{ fontWeight: 800 }}>Swap the data:</span>
          {CORPORA.map((c) => {
            const t = c.text || MINI_CORPUS
            const on = text === t
            return (
              <button key={c.id} className="btn-sm" aria-pressed={on} onClick={() => { setText(t); setSeed(c.id === 'myth' ? 'the warrior' : c.id === 'sport' ? 'the team' : c.id === 'biased' ? 'the nurse said' : 'the students'); setOut([]) }} style={{ background: on ? '#d8f65a' : undefined, color: on ? '#15121f' : undefined, boxShadow: on ? 'inset 0 0 0 2px #15121f' : undefined }}>
                {c.label}
              </button>
            )
          })}
        </div>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={7} aria-label="Training text" style={{ fontSize: 14 }} />
        {text === CORPORA.find((c) => c.id === 'biased')!.text && (
          <div className="feedback bad" style={{ margin: 0 }}>
            Generate a few times from "the nurse said". In this data, "said" is followed by "he" six times out of nine, so your model mostly writes "he", whoever is talking. It just copies what's common in its data. Big models pick up bias the same way, which is why the data matters so much (Module 7).
          </div>
        )}
        <div className="row small" style={{ gap: 18 }}>
          <span><b className="serif" style={{ fontSize: 22 }}>{model.words}</b> words read</span>
          <span><b className="serif" style={{ fontSize: 22 }}>{model.vocab}</b> different words</span>
          <span><b className="serif" style={{ fontSize: 22 }}>{[...model.next.values()].reduce((a, m) => a + m.size, 0)}</b> patterns learned</span>
        </div>
        <p className="tiny muted" style={{ margin: 0 }}>A real chatbot reads trillions of words and looks back over thousands of them. Yours looks back one word. Same idea, much smaller.</p>
      </div>
      <div className="card navy on-navy stack">
        <div className="label">Step 2 · Generate</div>
        <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1fr) auto', gap: 10, alignItems: 'end' }}>
          <div>
            <label htmlFor="seed">Start with</label>
            <input id="seed" value={seed} onChange={(e) => setSeed(e.target.value)} style={{ background: 'rgba(123,63,228,.16)', color: 'var(--cream)', borderColor: 'rgba(123,63,228,.25)' }} />
          </div>
          <button className="btn-gold" onClick={run}>
            <Icon id="bolt" size={18} /> Generate
          </button>
        </div>
        <div>
          <div className="row spread">
            <label htmlFor="temp" style={{ margin: 0 }}>Temperature: {temp.toFixed(1)}</label>
            <span className="small muted">{temp < 0.6 ? 'Safe and repetitive' : temp > 1.4 ? 'Wild and creative' : 'Balanced'}</span>
          </div>
          <input id="temp" type="range" min={0.2} max={2} step={0.1} value={temp} onChange={(e) => setTemp(+e.target.value)} />
        </div>
        <div style={{ minHeight: 120, padding: 18, borderRadius: 16, background: 'rgba(123,63,228,.15)', boxShadow: 'inset 0 0 0 1px rgba(167,123,255,.2)' }}>
          {out.length ? <Typewriter key={sentence} text={sentence} className="serif" style={{ fontSize: 22, lineHeight: 1.45 }} /> : <span className="muted">Press Generate to see what your model writes.</span>}
        </div>
        {lastC.length > 0 && (
          <div className="small muted">
            Last choice was between: {lastC.map((c) => `${c.w === '.' ? 'full stop' : c.w} ${Math.round(c.p * 100)}%`).join(' · ')}
          </div>
        )}
        <div className="row small" style={{ gap: 14 }}>
          <span className="row" style={{ gap: 6, color: tried.low ? 'var(--gold-hi)' : undefined }}><Icon id={tried.low ? 'check' : 'clock'} size={16} /> Try 0.5 or lower</span>
          <span className="row" style={{ gap: 6, color: tried.high ? 'var(--gold-hi)' : undefined }}><Icon id={tried.high ? 'check' : 'clock'} size={16} /> Try 1.5 or higher</span>
        </div>
        {done['lm:temp'] && (
          <div className="feedback gold" style={{ color: 'var(--ink)' }}>
            Low temperature always picks the likeliest word, so it repeats itself. High temperature takes risks, so it gets creative and also makes more mistakes. Chatbots use the same dial.
            <div style={{ marginTop: 10 }}>
              <button className="btn-sm" onClick={next}>Reflect <Icon id="arrow" size={16} /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
