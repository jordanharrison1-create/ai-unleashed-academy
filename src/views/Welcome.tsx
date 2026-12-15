import { useState } from 'react'
import { Logo, Mascot } from '../components/ui'
import { setState, useStore } from '../store'
import { SKILLS } from '../data/content'

export default function Welcome() {
  const saved = useStore((s) => s.name)
  const [name, setName] = useState(saved)
  const [code, setCode] = useState('UNL-4821')

  const go = (role: 'student' | 'teacher') => {
    setState(() => ({ role, name: role === 'student' ? name.trim() || 'Student' : name }))
    location.hash = role === 'teacher' ? 'teacher' : 'home'
  }

  return (
    <div>
      <section className="band purple" style={{ paddingBottom: 0, overflow: 'hidden' }}>
        <div className="wrap">
          <div className="row" style={{ gap: 10 }}>
            <Logo size={40} />
            <span className="marker" style={{ fontSize: 22 }}>AI Unleashed Academy</span>
          </div>
          <div className="grid g2" style={{ alignItems: 'end', marginTop: 24 }}>
            <div style={{ paddingBottom: 48 }}>
              <h1 style={{ fontSize: 'clamp(40px, 6.4vw, 72px)' }}>
                Don't just use AI.
                <br />
                <span className="hl">Understand it.</span>
              </h1>
              <p style={{ fontSize: 19, maxWidth: 560, color: '#efe8ff' }}>
                Train your own AI, catch a fake, sharpen your prompts and launch a business on €200. The AI Unleashed workshop,
                carried on all year.
              </p>
              <div className="row" style={{ marginTop: 20 }}>
                {SKILLS.map((s) => (
                  <span key={s.id} className="pill" style={{ background: 'rgba(255,255,255,.14)', color: '#fff' }}>
                    {s.short}
                  </span>
                ))}
              </div>
            </div>
            <div style={{ display: 'grid', placeItems: 'center' }}>
              <Mascot size={300} className="float" mood="wow" />
            </div>
          </div>
        </div>
      </section>

      <section className="wrap" style={{ marginTop: -8, paddingTop: 32 }}>
        <div className="grid g2">
          <div className="card stack">
            <p className="pill lime">Students</p>
            <h2>Jump in</h2>
            <div>
              <label htmlFor="nm">Your first name</label>
              <input id="nm" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aoife" maxLength={24} autoComplete="off" />
            </div>
            <div>
              <label htmlFor="cc">Class code from your teacher</label>
              <input id="cc" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
              <p className="tiny muted" style={{ marginTop: 6 }}>
                Demo code filled in for you. In the pilot, students sign in with their school Google or Microsoft account. Only a first name is stored.
              </p>
            </div>
            <button className="btn-lime" onClick={() => go('student')} style={{ fontSize: 18 }}>
              Start my AI journey →
            </button>
          </div>
          <div className="card deep stack">
            <p className="pill" style={{ background: 'rgba(255,255,255,.14)', color: '#fff' }}>Teachers</p>
            <h2>No AI expertise needed. No prep.</h2>
            <p style={{ color: '#ddd0ff' }}>
              See your class at a glance, switch AI features on or off, and run any lesson from one screen, even as a cover
              teacher with 10 minutes' notice.
            </p>
            <ul style={{ color: '#ddd0ff', paddingLeft: 20, margin: 0 }}>
              <li>Live class dashboard with "needs a nudge" alerts</li>
              <li>Cover mode: a full lesson with the script on screen</li>
              <li>TY portfolio summary for every student</li>
            </ul>
            <button className="btn-lime" onClick={() => go('teacher')} style={{ fontSize: 18, marginTop: 'auto' }}>
              Open the teacher view →
            </button>
          </div>
        </div>
        <p className="tiny muted" style={{ marginTop: 20 }}>
          Prototype for the January 2027 pilot. Progress is saved in this browser only.
        </p>
      </section>
    </div>
  )
}
