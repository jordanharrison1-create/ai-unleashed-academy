import { useState } from 'react'
import { PageHead, VideoSlot } from '../components/ui'
import { PULSE, VIDEOS } from '../data/content'
import { complete } from '../store'

export default function Pulse() {
  const [ans, setAns] = useState<Record<number, number>>({})
  const score = PULSE.quiz.filter((q, i) => ans[i] === q.c).length
  const all = Object.keys(ans).length === PULSE.quiz.length

  const pick = (qi: number, ai: number) => {
    if (qi in ans) return
    const next = { ...ans, [qi]: ai }
    setAns(next)
    if (Object.keys(next).length === PULSE.quiz.length) complete('pulse:sample', 45, 'AI Pulse: finished the quiz')
  }

  return (
    <>
      <PageHead scene="pulse" kicker={`AI Pulse · ${PULSE.month}`} title={PULSE.title}>
        <p className="pill gold">Links to {PULSE.fundamental}</p>
      </PageHead>
      <section className="wrap grid g2 section" style={{ alignItems: 'start', paddingBottom: 0 }}>
        <div className="stack">
          <VideoSlot v={VIDEOS.pulse} />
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
        <div className="card stack">
          <h2>Quick quiz</h2>
          {PULSE.quiz.map((q, qi) => (
            <div key={qi} className="stack" style={{ marginTop: 8 }}>
              <b>{qi + 1}. {q.q}</b>
              {q.a.map((a, ai) => (
                <button key={ai} className={`choice ${qi in ans ? (ai === q.c ? 'right' : ans[qi] === ai ? 'wrong' : '') : ''}`} disabled={qi in ans} onClick={() => pick(qi, ai)}>
                  {a}
                </button>
              ))}
            </div>
          ))}
          {all && <div className={`feedback ${score === 3 ? 'good' : 'bad'}`}><b>{score} out of 3.</b> Your score goes on the class leaderboard.</div>}
          <p className="tiny muted" style={{ margin: 0 }}>
            Sample drop for the prototype. In the pilot a new drop goes live on the first Monday of each school month, drafted from a news brief and approved by AI Unleashed before it publishes.
          </p>
        </div>
      </section>
    </>
  )
}
