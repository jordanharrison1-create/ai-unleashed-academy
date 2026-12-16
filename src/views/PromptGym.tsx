import { VIDEOS } from '../data/content'
import { useMemo, useState } from 'react'
import { Icon, PageHead, Typewriter } from '../components/ui'
import { CHALLENGES, PILLARS, coachOffline, coachPrompt, type CoachResult } from '../ai/gateway'
import { award, complete, logActivity, useStore } from '../store'
import { useBackend } from '../api/client'
import { askLive, type LiveAnswer } from '../api/sync'
import { SchoolAiHandoff } from '../components/schoolAi'

const PCOL: Record<string, string> = { goal: '#7b3fe4', format: '#2f7fd8', warnings: '#b0533f', context: '#2f8f6b' }

export default function PromptGym() {
  const [ci, setCi] = useState(0)
  const ch = CHALLENGES[ci]
  const [text, setText] = useState(ch.starter)
  const [res, setRes] = useState<CoachResult | null>(null)
  const [busy, setBusy] = useState(false)
  const done = useStore((s) => s.done)
  const coachOn = useStore((s) => s.toggles.coach)
  const live = useMemo(() => coachOffline(text, ch), [text, ch])
  // Real AI answers only when the school's server is connected and the teacher has switched them on
  const serverAi = useBackend((b) => b.status === 'online' && b.me?.user?.kind === 'student' && !!b.config?.ai)
  const liveToggle = useStore((s) => !!s.toggles.liveAI)
  const liveOn = serverAi && liveToggle
  const [answer, setAnswer] = useState<LiveAnswer | null>(null)
  const [answerErr, setAnswerErr] = useState('')
  const [asked, setAsked] = useState('')

  const pick = (i: number) => {
    setCi(i)
    setText(CHALLENGES[i].starter)
    setRes(null)
    setAnswer(null)
    setAnswerErr('')
  }
  const coach = async () => {
    setBusy(true)
    setAnswerErr('')
    if (liveOn) {
      setAsked(text)
      askLive('prompt-gym', text).then(setAnswer, (e: Error) => { setAnswer(null); setAnswerErr(e.message) })
    }
    const r = await coachPrompt(text, ch)
    setRes(r)
    setBusy(false)
    logActivity(`Prompt Gym: scored ${r.total}/12 on "${ch.title}"`)
    if (r.total >= 9) {
      complete(`gym:${ch.id}`, 60, `Prompt Gym: beat "${ch.title}"`)
      const beaten = CHALLENGES.filter((c) => c.id === ch.id || done[`gym:${c.id}`]).length
      if (beaten >= 2) award('prompting', 'Prompt Pro')
    }
  }

  return (
    <>
      <PageHead scene="gym" video={VIDEOS.gym} num="04" kicker="Module 4 · Prompting like a pro" title={<>Prompt <em className="goldtext">Gym</em></>}>
        <p style={{ maxWidth: 640 }}>
          A great prompt has four parts: <b>Goal</b>, <b>Return Format</b>, <b>Warnings</b> and <b>Context Dump</b>. Write one,
          get coached, and score 9 or more out of 12 to beat each challenge.
        </p>
      </PageHead>

      <section className="wrap section" style={{ paddingBottom: 0 }}>
        <div className="grid g4">
          {CHALLENGES.map((c, i) => (
            <button key={c.id} onClick={() => pick(i)} className="choice" style={{ display: 'block', boxShadow: i === ci ? 'inset 0 0 0 3px var(--gold)' : undefined }}>
              <span className="row spread" style={{ flexWrap: 'nowrap' }}>
                <b>{c.title}</b>
                {done[`gym:${c.id}`] ? <span className="pill gold">Beaten</span> : <span className="pill">+60 XP</span>}
              </span>
            </button>
          ))}
        </div>

        {!coachOn && <div className="feedback bad" style={{ marginTop: 16 }}>Your teacher has paused the prompt coach for now.</div>}

        <div className="grid g2" style={{ marginTop: 20, alignItems: 'start' }}>
          <div className="card stack">
            <div>
              <p className="pill navy">Challenge</p>
              <h2 style={{ marginTop: 8 }}>{ch.title}</h2>
              <p>{ch.brief}</p>
            </div>
            <div>
              <label htmlFor="prompt">Your prompt</label>
              <textarea id="prompt" value={text} onChange={(e) => setText(e.target.value)} rows={6} />
            </div>
            <div className="grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 8 }} aria-label="Live check of the four parts">
              {live.pillars.map((p) => {
                const meta = PILLARS.find((x) => x.id === p.id)!
                return (
                  <div key={p.id} style={{ textAlign: 'center' }}>
                    <div style={{ height: 8, borderRadius: 99, background: p.score >= 2 ? PCOL[p.id] : p.score === 1 ? `color-mix(in srgb, ${PCOL[p.id]} 35%, var(--paper2))` : 'var(--line)', transition: 'background .3s' }} />
                    <span className="tiny" style={{ fontWeight: 600, color: p.score >= 2 ? PCOL[p.id] : 'var(--muted)' }}>{meta.name}</span>
                  </div>
                )
              })}
            </div>
            <div className="row">
              <button onClick={coach} disabled={busy || !coachOn || text.trim().length < 3} style={{ flex: 1 }}>
                {busy ? 'Coach is reading…' : 'Coach me'}
              </button>
              {res && res.total < 12 && (
                <button className="btn-ghost" onClick={() => setText(res.upgraded)}>
                  Try the upgrade
                </button>
              )}
            </div>
            <p className="tiny muted" style={{ margin: 0 }}>
              The coach scores your prompt on this device, so it works even offline.
            </p>
          </div>

          <div className="stack">
            {res ? <Result r={res} /> : <Explainer />}
          </div>
        </div>

        <div className="grid g2" style={{ marginTop: 24 }}>
          <div className="card flat">
            <p className="pill">A vague prompt tends to get…</p>
            <pre style={{ whiteSpace: 'pre-wrap', font: '15px/1.6 Manrope, sans-serif', margin: '12px 0 0' }}>{ch.weakOutput}</pre>
          </div>
          {answer ? (
            <div className="card navy on-navy">
              <p className="pill line">Live answer to your prompt</p>
              <p className="tiny" style={{ margin: '8px 0 0', opacity: 0.75 }}>“{asked.slice(0, 120)}{asked.length > 120 ? '…' : ''}”</p>
              <pre style={{ whiteSpace: 'pre-wrap', font: '14px/1.6 Manrope, sans-serif', margin: '12px 0 0', overflowX: 'auto', minHeight: 150 }}><Typewriter key={answer.reply} text={answer.reply} /></pre>
              {answer.redacted && <p className="tiny" style={{ color: '#d8f65a', margin: '8px 0 0' }}>The gateway removed personal details before the AI saw your prompt.</p>}
            </div>
          ) : (
            <div className="card navy on-navy">
              <p className="pill line">{busy && liveOn ? 'Asking the AI…' : 'A four-part prompt gets…'}</p>
              <pre style={{ whiteSpace: 'pre-wrap', font: '14px/1.6 ui-monospace, Menlo, Consolas, monospace', margin: '12px 0 0', overflowX: 'auto', minHeight: 150 }}><Typewriter key={ch.id + String(!!res)} text={ch.strongOutput} /></pre>
            </div>
          )}
        </div>
        {answerErr && <div className="feedback bad" style={{ marginTop: 8 }}>{answerErr}</div>}
        <p className="tiny muted" style={{ marginTop: 8 }}>
          {liveOn
            ? `Live answers come through the school-safe gateway: personal details are stripped, unsafe requests are blocked, and your teacher can see what was asked.${answer?.remaining != null ? ` ${answer.remaining} answers left today.` : ''} AI can be wrong, so check anything important.`
            : 'Example answers written in advance. When your teacher switches on live AI, you see a real answer to your own prompt here.'}
        </p>
        <SchoolAiHandoff task={ch.title} prompt={text} purpose="Brainstorming ideas" doneKey={`gym:${ch.id}`} />
        <a href="#ai-log" className="card lime" style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto', gap: 14, alignItems: 'center', marginTop: 20, textDecoration: 'none', color: 'inherit' }}>
          <Icon id="factcheck" size={26} />
          <span>
            <b>Great prompts, honest use.</b> Before you use a prompt like this for schoolwork, check the rules and log it. <span className="muted">Module 10 · AI Use Log</span>
          </span>
          <Icon id="arrow" size={20} />
        </a>
      </section>
    </>
  )
}

function Explainer() {
  return (
    <div className="card">
      <h3>The four parts</h3>
      <div className="stack">
        {PILLARS.map((p) => (
          <div key={p.id} className="row" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
            <span style={{ width: 12, height: 40, borderRadius: 99, background: PCOL[p.id], flex: 'none' }} />
            <div>
              <b>{p.name}</b>
              <p className="small muted" style={{ margin: 0 }}>{p.ask}</p>
            </div>
          </div>
        ))}
      </div>
      <p className="small" style={{ marginTop: 16 }}>Watch the four bars under your prompt light up as you type.</p>
    </div>
  )
}

function Result({ r }: { r: CoachResult }) {
  const pct = r.total / r.max
  const C = 2 * Math.PI * 52
  return (
    <div className="card" style={{ animation: 'rise .45s ease both' }}>
      <div className="row" style={{ flexWrap: 'nowrap', gap: 20 }}>
        <svg width="128" height="128" viewBox="0 0 128 128" style={{ flex: 'none' }} role="img" aria-label={`Score ${r.total} out of ${r.max}`}>
          <circle cx="64" cy="64" r="52" fill="none" stroke="var(--line)" strokeWidth="14" />
          <circle cx="64" cy="64" r="52" fill="none" stroke={pct >= 0.75 ? '#7b3fe4' : pct >= 0.4 ? '#e3a21a' : '#d6453d'} strokeWidth="14" strokeLinecap="round" strokeDasharray={`${C * pct} ${C}`} transform="rotate(-90 64 64)" style={{ transition: 'stroke-dasharray .8s' }} />
          <text x="64" y="72" textAnchor="middle" fontSize="30" fontFamily="Fraunces, serif" fill="currentColor">
            {r.total}/{r.max}
          </text>
        </svg>
        <div>
          <h3 style={{ marginBottom: 4 }}>{r.total >= 9 ? 'Challenge beaten!' : 'Coach says'}</h3>
          <p style={{ margin: 0 }}>{r.headline}</p>
        </div>
      </div>
      <div className="stack" style={{ marginTop: 16 }}>
        {r.pillars.map((p) => {
          const meta = PILLARS.find((x) => x.id === p.id)!
          return (
            <div key={p.id}>
              <div className="row spread">
                <b style={{ color: PCOL[p.id] }}>{meta.name}</b>
                <span className="row" style={{ gap: 3 }}>
                  {[1, 2, 3].map((k) => (
                    <i key={k} style={{ width: 16, height: 16, borderRadius: 4, background: k <= p.score ? PCOL[p.id] : 'var(--line)' }} />
                  ))}
                </span>
              </div>
              {p.found.length > 0 && (
                <div className="row" style={{ gap: 4, marginTop: 4 }}>
                  {p.found.slice(0, 5).map((f) => (
                    <span key={f} className="pill tiny">"{f}"</span>
                  ))}
                </div>
              )}
              {p.score < 3 && <p className="small muted" style={{ margin: '4px 0 0' }}>{p.tip}</p>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
