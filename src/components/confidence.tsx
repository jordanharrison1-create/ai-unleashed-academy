import { useState } from 'react'
import { complete, setState, useStore } from '../store'

/** A 30-second confidence check at the start and end of the course. Gives each student a before/after, and gives pilot schools evidence of impact. */
export const STATEMENTS = [
  'I can explain what AI is and how it learns',
  'I can write a prompt that gets a useful answer',
  'I can check whether an AI answer is true',
  'I can spot when AI might be unfair or fake',
  'I know how to use AI honestly for schoolwork',
]

export function ConfidenceCheck({ phase }: { phase: 'start' | 'end' }) {
  const saved = useStore((s) => s.confidence?.[phase])
  const before = useStore((s) => s.confidence?.start)
  const [v, setV] = useState<number[]>(saved ?? [0, 0, 0, 0, 0])
  const all = v.every((x) => x > 0)
  const save = () => {
    setState((s) => ({ confidence: { ...(s.confidence ?? {}), [phase]: v } }))
    complete(`confidence:${phase}`, 20, phase === 'start' ? 'Confidence check-in saved' : 'End-of-course check-in saved')
  }
  return (
    <div className="card lav">
      <div className="label">{phase === 'start' ? 'Quick check-in · 30 seconds' : 'Final check-in'}</div>
      <h3 style={{ margin: '10px 0 4px' }}>{phase === 'start' ? 'How confident do you feel right now?' : 'How confident do you feel now?'}</h3>
      <p className="small muted" style={{ margin: '0 0 10px' }}>1 = not at all, 5 = very. Be honest, there's no wrong answer. {phase === 'end' && before ? 'Your starting answers are shown as outlines.' : "You'll see how much you've grown at the end."}</p>
      <div style={{ display: 'grid', gap: 10 }}>
        {STATEMENTS.map((st, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: 10, alignItems: 'center' }}>
            <span className="small" style={{ fontWeight: 600 }}>{st}</span>
            <span className="row" style={{ gap: 4, flexWrap: 'nowrap' }} role="radiogroup" aria-label={st}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} role="radio" aria-checked={v[i] === n} disabled={!!saved} onClick={() => setV(v.map((x, j) => (j === i ? n : x)))}
                  style={{ width: 32, height: 32, minHeight: 0, padding: 0, borderRadius: 99, fontWeight: 800, background: v[i] === n ? '#7b3fe4' : '#fff', color: v[i] === n ? '#fff' : '#15121f', boxShadow: phase === 'end' && before?.[i] === n ? 'inset 0 0 0 2px #7b3fe4' : 'inset 0 0 0 1px #d9d0ef' }}>
                  {n}
                </button>
              ))}
            </span>
          </div>
        ))}
      </div>
      {saved ? (
        <p className="small" style={{ margin: '12px 0 0', fontWeight: 700 }}>
          Saved. {phase === 'end' && before ? `You grew by ${(saved.reduce((a, b) => a + b, 0) - before.reduce((a, b) => a + b, 0)) } points overall.` : 'Thanks!'}
        </p>
      ) : (
        <button className="btn-gold" style={{ marginTop: 12 }} disabled={!all} onClick={save}>Save check-in</button>
      )}
    </div>
  )
}
