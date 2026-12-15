import { useEffect, useState } from 'react'
import { Icon, LessonFlow, Mark, PageHead, Reflect, Reveal } from '../components/ui'
import { FACT_STEPS, HUNTS, VIDEOS } from '../data/content'
import { award, complete, saveReflection, setState, useStore } from '../store'

export default function HallucinationHunt() {
  const done = useStore((s) => s.done)
  const [at, setAt] = useState(0)
  const stages = [
    { id: 'learn', label: 'Learn', done: !!done['hunt:learn'] },
    { id: 'hunt', label: 'Hunt', done: !!done['hunt:found'] },
    { id: 'cite', label: 'Cite', done: !!done['hunt:cite'] },
    { id: 'reflect', label: 'Reflect', done: !!done['reflect:hunt'] },
  ]
  useEffect(() => {
    if (done['hunt:found'] && done['hunt:cite']) award('hunter', 'Truth Hunter')
  }, [done])
  return (
    <>
      <PageHead scene="hunt" video={VIDEOS.hunt} num="05" kicker="Module 5 · Research, truth and referencing" title={<>Hallucination <em className="goldtext">Hunt</em></>}>
        <p style={{ maxWidth: 640, fontSize: 18 }}>
          AI can write something that sounds perfect and is completely wrong. Your job: find the lies hiding in a confident answer, fix them, and prove it with a source.
        </p>
        <LessonFlow stages={stages} at={at} onPick={setAt} />
      </PageHead>
      <section className="wrap section" key={at}>
        {at === 0 && <Learn next={() => { complete('hunt:learn', 25); setAt(1) }} />}
        {at === 1 && <Hunt next={() => setAt(2)} />}
        {at === 2 && <Cite next={() => setAt(3)} />}
        {at === 3 && <Reflect id="hunt" prompt="Think of a time you believed something online that turned out to be wrong. How would you check it now?" onSave={(t) => saveReflection('hunt', t)} />}
      </section>
    </>
  )
}

function Learn({ next }: { next: () => void }) {
  const steps = [
    ['Find', 'Locate where the claim came from. No source? Big warning sign.'],
    ['Check', 'Look for the same fact in two or more independent, reliable places.'],
    ['Judge', 'Who wrote it, when, and why? An official body beats a random blog.'],
    ['Cite', 'Note exactly which source supports which claim.'],
    ['Reference', 'Write it up properly, in Harvard style, so anyone can check your work.'],
  ]
  return (
    <div className="grid g2" style={{ alignItems: 'start' }}>
      <Reveal className="stack">
        <div className="label">Why it happens</div>
        <h2>A hallucination is a prediction that sounds right</h2>
        <p style={{ fontSize: 18 }}>
          You saw it in Module 3: a chatbot predicts likely words. Most of the time, likely and true line up. But when the model is unsure, it doesn't say "I don't know". It fills the gap with something that <em>sounds</em> like an answer: a wrong date, a made-up quote, a book that doesn't exist.
        </p>
        <p style={{ fontSize: 18 }}>
          Since 2023, AI-generated material in State exam coursework must be referenced. So checking is a Leaving Cert skill, not just a good habit.
        </p>
        <button className="btn-gold" onClick={next} style={{ alignSelf: 'start' }}>
          Start the hunt <Icon id="arrow" size={18} />
        </button>
      </Reveal>
      <Reveal delay={120} className="card navy on-navy">
        <div className="label">The method from the workshop</div>
        <ol style={{ listStyle: 'none', padding: 0, margin: '16px 0 0', display: 'grid', gap: 14 }}>
          {steps.map(([h, t], i) => (
            <li key={h} className="row reveal" style={{ flexWrap: 'nowrap', alignItems: 'flex-start', animationDelay: `${200 + i * 110}ms` }}>
              <span className="serif goldtext" style={{ fontSize: 34, lineHeight: 1, width: 34 }}>{i + 1}</span>
              <div>
                <b style={{ fontSize: 17 }}>{h}</b>
                <div className="small muted">{t}</div>
              </div>
            </li>
          ))}
        </ol>
      </Reveal>
    </div>
  )
}

function Hunt({ next }: { next: () => void }) {
  const [c, setC] = useState(0)
  const done = useStore((s) => s.done)
  return (
    <div className="stack">
      <div className="row" style={{ gap: 8 }} role="tablist" aria-label="Choose a case">
        <span className="small" style={{ fontWeight: 800 }}>Case file:</span>
        {HUNTS.map((h, i) => (
          <button key={h.id} role="tab" aria-selected={i === c} className="btn-sm" onClick={() => setC(i)} style={{ background: i === c ? '#d8f65a' : undefined, color: i === c ? '#15121f' : undefined, boxShadow: i === c ? 'inset 0 0 0 2px #15121f' : undefined }}>
            {done[`hunt:case:${h.id}`] ? '✓ ' : ''}{h.label}
          </button>
        ))}
      </div>
      <HuntCase key={c} i={c} next={next} />
    </div>
  )
}

function HuntCase({ i: caseIdx, next }: { i: number; next: () => void }) {
  const HUNT = HUNTS[caseIdx]
  const [shown, setShown] = useState(0)
  const [flags, setFlags] = useState<number[]>([])
  const [checked, setChecked] = useState(false)
  useEffect(() => {
    if (shown >= HUNT.sentences.length) return
    const t = setTimeout(() => setShown((x) => x + 1), shown === 0 ? 700 : 420)
    return () => clearTimeout(t)
  }, [shown])
  const wrongIdx = HUNT.sentences.map((s, i) => (s.wrong ? i : -1)).filter((i) => i >= 0)
  const caught = flags.filter((f) => wrongIdx.includes(f)).length
  const falseAlarms = flags.filter((f) => !wrongIdx.includes(f)).length
  const check = () => {
    setChecked(true)
    const xp = Math.max(20, caught * 30 - falseAlarms * 10)
    complete(`hunt:case:${HUNT.id}`, xp, `Hallucination Hunt (${HUNT.label}): caught ${caught} of ${wrongIdx.length} errors`)
    setState((st) => ({ done: { ...st.done, 'hunt:found': true } }))
  }
  return (
    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 460px), 1fr))', alignItems: 'start' }}>
      <div className="card stack">
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <div style={{ background: 'var(--navy)', color: 'var(--cream)', padding: '10px 16px', borderRadius: '18px 18px 4px 18px', fontWeight: 600 }}>{HUNT.question}</div>
        </div>
        <div className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap', gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--navy)', display: 'grid', placeItems: 'center', flex: 'none' }}>
            <Mark size={30} />
          </div>
          <div style={{ background: 'var(--paper2)', borderRadius: '4px 18px 18px 18px', padding: '14px 16px', lineHeight: 1.7 }}>
            {HUNT.sentences.slice(0, shown).map((s, i) => {
              const f = flags.includes(i)
              const bg = checked ? (s.wrong ? (f ? 'rgba(47,143,107,.18)' : 'rgba(192,80,63,.16)') : f ? 'rgba(192,80,63,.1)' : 'transparent') : f ? 'rgba(123,63,228,.28)' : 'transparent'
              return (
                <span
                  key={i}
                  role="button"
                  tabIndex={0}
                  aria-pressed={f}
                  onClick={() => !checked && setFlags(f ? flags.filter((x) => x !== i) : [...flags, i])}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && !checked && setFlags(f ? flags.filter((x) => x !== i) : [...flags, i])}
                  className="reveal"
                  style={{ cursor: checked ? 'default' : 'pointer', background: bg, borderRadius: 6, padding: '1px 2px', textDecoration: f ? 'underline wavy var(--gold)' : 'none', textUnderlineOffset: 5, transition: 'background .25s' }}
                >
                  {s.t}{' '}
                </span>
              )
            })}
            {shown < HUNT.sentences.length && <span style={{ display: 'inline-block', width: 8, height: '1em', background: 'var(--gold)', verticalAlign: '-2px', animation: 'floaty 1s steps(2) infinite' }} />}
          </div>
        </div>
        <p className="small muted" style={{ margin: 0 }}>Tap every sentence you think is wrong. Some are true. Use your own knowledge, or search on a school device.</p>
        <div className="row">
          <span className="pill">{flags.length} flagged</span>
          <button onClick={check} disabled={checked || flags.length === 0 || shown < HUNT.sentences.length}>Check my hunt</button>
        </div>
      </div>
      <div className="stack">
        {!checked ? (
          <div className="card navy on-navy">
            <div className="label">Hunter's tips</div>
            <ul style={{ margin: '12px 0 0', paddingLeft: 18, display: 'grid', gap: 8, color: 'var(--cream)' }}>
              <li>Dates, numbers and names are where hallucinations hide.</li>
              <li>Watch for details that are <em>almost</em> right. That's the most dangerous kind.</li>
              <li>A confident tone tells you nothing about accuracy.</li>
            </ul>
          </div>
        ) : (
          <>
            <div className={`card ${caught === wrongIdx.length && !falseAlarms ? 'gold' : 'navy on-navy'}`}>
              <div className="serif" style={{ fontSize: 44, lineHeight: 1 }}>{caught} of {wrongIdx.length}</div>
              <p style={{ margin: '6px 0 0' }}>errors caught{falseAlarms ? `, and ${falseAlarms} true sentence${falseAlarms > 1 ? 's' : ''} flagged by mistake` : ''}.</p>
            </div>
            {wrongIdx.map((i, k) => {
              const s = HUNT.sentences[i] as { t: string; fix: string }
              return (
                <div key={i} className="card reveal" style={{ animationDelay: `${k * 120}ms` }}>
                  <p className="small" style={{ textDecoration: 'line-through', color: 'var(--bad)', margin: 0 }}>{s.t}</p>
                  <p style={{ margin: '8px 0 0' }}><b>Fix:</b> {s.fix}</p>
                </div>
              )
            })}
            <p className="tiny muted" style={{ margin: 0 }}>Sources to check: {HUNT.sources.join('; ')}.</p>
            <button className="btn-gold" onClick={next} style={{ alignSelf: 'start' }}>
              Reference your source <Icon id="arrow" size={18} />
            </button>
          </>
        )}
      </div>
    </div>
  )
}

function Cite({ next }: { next: () => void }) {
  const [order, setOrder] = useState<string[]>([])
  const pool = ['Judge', 'Reference', 'Find', 'Cite', 'Check']
  const okOrder = order.join() === FACT_STEPS.join()
  const wrong = order.length > 0 && !FACT_STEPS.slice(0, order.length).every((s, i) => s === order[i])
  const [ref, setRef] = useState({ author: 'Office of Public Works', year: '2025', title: 'Brú na Bóinne Visitor Centre', url: 'heritageireland.ie' })
  const accessed = new Date().toLocaleDateString('en-IE', { day: 'numeric', month: 'long', year: 'numeric' })
  return (
    <div className="grid g2" style={{ alignItems: 'start' }}>
      <div className="card stack">
        <div className="label">Step 1</div>
        <h3 style={{ margin: 0 }}>Put the method in order</h3>
        <div className="row">
          {pool.map((s) => (
            <button key={s} className="chip" disabled={order.includes(s)} onClick={() => setOrder([...order, s])}>{s}</button>
          ))}
          <button className="btn-ghost btn-sm" onClick={() => setOrder([])}>Reset</button>
        </div>
        <div className="row" style={{ gap: 8 }}>
          {FACT_STEPS.map((_, i) => (
            <span key={i} className={`pill ${order[i] ? (wrong ? '' : 'gold') : ''}`} style={{ minWidth: 96, justifyContent: 'center', padding: '9px 12px', fontSize: 14, background: order[i] && wrong ? 'var(--bad)' : undefined, color: order[i] && wrong ? '#fff' : undefined }}>
              {i + 1}. {order[i] ?? '…'}
            </span>
          ))}
        </div>
        {wrong && <div className="feedback bad">Not quite. You can't judge a source before you've found and checked it.</div>}
        {okOrder && <div className="feedback good">Perfect. Now write the reference.</div>}
      </div>
      <div className={`card stack ${okOrder ? '' : 'flat'}`} style={{ opacity: okOrder ? 1 : 0.5, transition: 'opacity .4s' }}>
        <div className="label">Step 2</div>
        <h3 style={{ margin: 0 }}>Build a Harvard reference</h3>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 10 }}>
          {(['author', 'year', 'title', 'url'] as const).map((k) => (
            <div key={k}>
              <label htmlFor={`r-${k}`}>{k === 'url' ? 'Website' : k[0].toUpperCase() + k.slice(1)}</label>
              <input id={`r-${k}`} value={ref[k]} disabled={!okOrder} onChange={(e) => setRef({ ...ref, [k]: e.target.value })} />
            </div>
          ))}
        </div>
        <div style={{ padding: 16, borderRadius: 14, background: 'var(--paper2)', borderLeft: '3px solid var(--gold)' }}>
          {ref.author} ({ref.year}) <em>{ref.title}</em>. Available at: {ref.url} (Accessed: {accessed}).
        </div>
        <p className="tiny muted" style={{ margin: 0 }}>Check the year and title against the real page before you use it in coursework.</p>
        <button className="btn-gold" disabled={!okOrder} onClick={() => { complete('hunt:cite', 40, 'Hallucination Hunt: wrote a Harvard reference'); next() }} style={{ alignSelf: 'start' }}>
          Save reference <Icon id="arrow" size={18} />
        </button>
      </div>
    </div>
  )
}
