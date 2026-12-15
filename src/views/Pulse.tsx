import { useState } from 'react'
import { PageHead, VideoSlot, mixOrder } from '../components/ui'
import { PULSE_ARCHIVE, VIDEOS } from '../data/content'
import { complete, useStore } from '../store'

export default function Pulse() {
  const [which, setWhich] = useState(0)
  const done = useStore((s) => s.done)
  return (
    <>
      <PulseDrop key={which} i={which} />
      <section className="wrap section">
        <div className="label">The archive</div>
        <h2 style={{ marginTop: 8 }}>Every drop, one a month</h2>
        <div className="grid g4" style={{ marginTop: 12 }}>
          {PULSE_ARCHIVE.map((d, i) => (
            <button key={d.id} className={`card ${['lime', 'lav', 'sky', 'peach'][i % 4]}`} aria-pressed={i === which} onClick={() => { setWhich(i); window.scrollTo({ top: 0, behavior: 'smooth' }) }} style={{ display: 'block', width: '100%', textAlign: 'left', cursor: 'pointer', color: '#15121f', fontWeight: 400, minHeight: 0, boxShadow: i === which ? 'inset 0 0 0 3px #15121f' : undefined }}>
              <div className="tiny" style={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.06em' }}>{d.month}{done[`pulse:${d.id}`] ? ' · ✓ done' : ''}</div>
              <div style={{ fontWeight: 800, fontSize: 17, marginTop: 6 }}>{d.title}</div>
              <div className="tiny muted" style={{ marginTop: 6 }}>{d.fundamental}</div>
            </button>
          ))}
        </div>
      </section>
    </>
  )
}

function PulseDrop({ i }: { i: number }) {
  const PULSE = PULSE_ARCHIVE[i]
  const [ans, setAns] = useState<Record<number, number>>({})
  const score = PULSE.quiz.filter((q, i) => ans[i] === q.c).length
  const all = Object.keys(ans).length === PULSE.quiz.length

  const pick = (qi: number, ai: number) => {
    if (qi in ans) return
    const next = { ...ans, [qi]: ai }
    setAns(next)
    if (Object.keys(next).length === PULSE.quiz.length) complete(`pulse:${PULSE.id}`, 45, `AI Pulse: ${PULSE.title}`)
  }

  return (
    <>
      <PageHead scene="pulse" kicker={`AI Pulse · ${PULSE.month}`} title={PULSE.title}>
        <p className="pill gold">Links to {PULSE.fundamental}</p>
        <p className="small" style={{ marginTop: 12 }}>Sample drops for December to March. In the pilot a new one lands on the first Monday of each school month.</p>
      </PageHead>
      <section className="wrap grid g2 section" style={{ alignItems: 'start', paddingBottom: 0 }}>
        <div className="stack">
          {i === 0 && <VideoSlot v={VIDEOS.pulse} />}
          <div className="card">
            <h2>3-minute explainer</h2>
            {PULSE.explainer.map((p) => (
              <p key={p} style={{ fontSize: 17 }}>{p}</p>
            ))}
          </div>
          <div className="card gold">
            <h2>So what for me?</h2>
            <p style={{ fontSize: 17 }}>{PULSE.soWhat}</p>
            <p style={{ fontSize: 17, margin: 0 }}><b>Do this:</b> {PULSE.tip}</p>
          </div>
          <div className="card navy on-navy">
            <p className="pill" style={{ background: 'rgba(123,63,228,.25)', color: '#fff' }}>5-minute class starter</p>
            <p className="serif" style={{ fontSize: 26, marginTop: 10, lineHeight: 1.25 }}>{PULSE.starter}</p>
            <p className="small" style={{ color: 'var(--soft)', margin: 0 }}>Any subject teacher can open a class with this.</p>
          </div>
        </div>
        <div className="stack">
        <Poll key={PULSE.id} id={PULSE.id} poll={PULSE.poll} />
        <div className="card stack">
          <h2>Quick quiz</h2>
          {PULSE.quiz.map((q, qi) => (
            <div key={qi} className="stack" style={{ marginTop: 8 }}>
              <b>{qi + 1}. {q.q}</b>
              {mixOrder(q.a.length, q.q).map((ai) => [ai, q.a[ai]] as const).map(([ai, a]) => (
                <button key={ai} className={`choice ${qi in ans ? (ai === q.c ? 'right' : ans[qi] === ai ? 'wrong' : '') : ''}`} disabled={qi in ans} onClick={() => pick(qi, ai)}>
                  {a}
                </button>
              ))}
            </div>
          ))}
          {all && PULSE.id === 'sample' && <a className="btn btn-sm" href="#ai-or-real" style={{ alignSelf: 'flex-start' }}>Now play the scam call simulator →</a>}
          {all && <div className={`feedback ${score === 3 ? 'good' : 'bad'}`}><b>{score} out of 3.</b> Your score goes on the class leaderboard.</div>}
          <p className="tiny muted" style={{ margin: 0 }}>
            Each drop is drafted from a news brief and approved by AI Unleashed before it publishes.
          </p>
        </div>
        </div>
      </section>
    </>
  )
}

function Poll({ id, poll }: { id: string; poll: { q: string; opts: string[]; sample: number[] } }) {
  const [vote, setVote] = useState<number | null>(() => {
    const v = localStorage.getItem(`aiu-poll-${id}`)
    return v === null ? null : +v
  })
  const counts = poll.sample.map((n, i) => n + (vote === i ? 1 : 0))
  const total = counts.reduce((a, b) => a + b, 0)
  const cast = (i: number) => {
    setVote(i)
    try { localStorage.setItem(`aiu-poll-${id}`, String(i)) } catch { /* ignore */ }
  }
  return (
    <div className="card lav stack">
      <div className="row spread"><div className="label">Class poll</div><span className="tiny muted">No right answer</span></div>
      <b style={{ fontSize: 18 }}>{poll.q}</b>
      {poll.opts.map((o, i) =>
        vote === null ? (
          <button key={o} className="choice" style={{ display: 'block', width: '100%', textAlign: 'left' }} onClick={() => cast(i)}>{o}</button>
        ) : (
          <div key={o}>
            <div className="row spread small"><span style={{ fontWeight: vote === i ? 800 : 500 }}>{o}{vote === i ? ' · you' : ''}</span><b>{Math.round((counts[i] / total) * 100)}%</b></div>
            <div style={{ height: 12, borderRadius: 99, background: 'rgba(21,18,31,.1)', overflow: 'hidden', marginTop: 4 }}>
              <div style={{ height: '100%', width: `${(counts[i] / total) * 100}%`, background: vote === i ? '#7b3fe4' : '#b9a3ef', borderRadius: 99, transition: 'width .8s cubic-bezier(.2,.8,.2,1)', transformOrigin: 'left', animation: 'barin .8s cubic-bezier(.2,.8,.2,1) both' }} />
            </div>
          </div>
        ),
      )}
      {vote !== null && <p className="tiny muted" style={{ margin: 0 }}>{total} votes, sample class plus you. Your teacher sees the class result, never who voted what.</p>}
    </div>
  )
}
