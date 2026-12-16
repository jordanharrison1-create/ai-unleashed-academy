import { useState } from 'react'
import { Icon, Mark } from './ui'
import { MODULES } from '../data/content'
import { useStore } from '../store'
import { labsFor } from '../views/StudentHome'

/** AI Fundamentals certificate: unlocks when every module lab is complete, prints on its own. Mirrors the workshop's certificate. */
export function Certificate() {
  const s = useStore((x) => x)
  const [msg, setMsg] = useState('')
  const labs = labsFor(s)
  // AI or Real? is daily, so any finished day counts towards the certificate
  const aorEver = Object.keys(s.done).some((k) => /^aor:\d{4}-\d{2}-\d{2}$/.test(k))
  const mods = MODULES.map((m) => (m.route === 'ai-or-real' && aorEver ? 1 : labs.find((l) => l.route === m.route)?.progress ?? 0))
  const doneN = mods.filter((p) => p >= 1).length
  const earned = doneN === MODULES.length
  const date = new Date().toLocaleDateString('en-IE', { day: 'numeric', month: 'long', year: 'numeric' })
  const print = () => {
    document.body.classList.add('print-cert')
    try {
      window.print()
    } catch {
      setMsg('Printing is blocked in this preview. It works once the portal is hosted.')
    }
    setTimeout(() => document.body.classList.remove('print-cert'), 500)
  }
  return (
    <div className="stack">
      <div className="cert" aria-label="Certificate preview" style={{ filter: earned ? 'none' : 'grayscale(.7)', opacity: earned ? 1 : 0.75 }}>
        <div className="cert-in">
          <Mark size={64} tone="dark" style={{ margin: '0 auto' }} />
          <div className="tiny" style={{ letterSpacing: '.2em', textTransform: 'uppercase', fontWeight: 800, marginTop: 10 }}>AI Unleashed Academy</div>
          <div className="serif" style={{ fontSize: 'clamp(26px, 4vw, 40px)', lineHeight: 1.05, marginTop: 10 }}>
            Certificate in <span className="goldtext">AI Fundamentals</span>
          </div>
          <p style={{ margin: '14px 0 0' }}>This certifies that</p>
          <div className="hand" style={{ fontSize: 'clamp(34px, 5vw, 48px)', lineHeight: 1.1 }}>{s.name || 'Your name'}</div>
          <p style={{ margin: '6px auto 0', maxWidth: 460 }}>has completed all eleven Fundamentals modules: what AI is, how it learns, prompting, research and referencing, deepfakes, bias, the planet and careers, building with AI, and using AI honestly.</p>
          {s.done['boss:win'] && <div className="pill" style={{ margin: '12px auto 0', background: '#15121f', color: '#d8f65a', fontWeight: 800, letterSpacing: '.08em', textTransform: 'uppercase' }}>★ With distinction · final boss defeated</div>}
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginTop: 22, fontSize: 13 }}>
            <span><b>{date}</b><br />Date</span>
            <span><b>{s.xp.toLocaleString('en-IE')} XP</b><br />Earned</span>
            <span><b>AI Unleashed Ireland</b><br />Awarded by</span>
          </div>
        </div>
      </div>
      <div className="row no-print">
        {earned ? (
          <button className="btn-gold" onClick={print}><Icon id="check" size={16} /> Print my certificate</button>
        ) : (
          <span className="small"><b>{doneN} of {MODULES.length}</b> modules complete. Finish them all to unlock your certificate. Beat the <a href="#boss">final boss</a> to add a distinction.</span>
        )}
        {msg && <span className="small muted">{msg}</span>}
      </div>
    </div>
  )
}
