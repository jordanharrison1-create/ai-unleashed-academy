import { useEffect, useMemo, useState } from 'react'
import { Icon, LessonFlow, PageHead, Reflect, Reveal } from '../components/ui'
import { Robot, Speech } from '../components/scenes'
import { award, complete, saveReflection, useStore } from '../store'

/**
 * Module 7: Bias Detective. A "hiring robot" learns from ten years of a shop's past hiring.
 * The history favoured one school, so the model does too, even after you hide the school column,
 * because a proxy (the club people were in) gives it away. Students fix the data to fix the model.
 */

type Cand = { id: number; name: string; school: 'A' | 'B'; skill: number; club: 'Rugby' | 'Camogie' | 'Chess' | 'Drama' }

const NAMES = ['Aoife', 'Cian', 'Saoirse', 'Darragh', 'Niamh', 'Oisín', 'Ciara', 'Seán', 'Róisín', 'Fionn', 'Éabha', 'Conor', 'Aisling', 'Tadhg', 'Clodagh', 'Rory', 'Méabh', 'Liam', 'Orla', 'Jack']

function rng(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647), seed / 2147483647)
}

// 20 applicants, two schools, identical skill spread. Club is a proxy: mostly linked to school.
const CANDS: Cand[] = (() => {
  const r = rng(42)
  return NAMES.map((name, i) => {
    const school = i % 2 ? 'B' : 'A'
    const skill = 3 + ((Math.floor(i / 2) * 3) % 7) + (Math.floor(i / 2) % 3 === 0 ? 1 : 0)
    const proxy = r() < 0.85
    const club = (school === 'A' ? (proxy ? 'Rugby' : 'Chess') : proxy ? 'Camogie' : 'Drama') as Cand['club']
    return { id: i, name, school, skill, club }
  })
})()

export default function BiasDetective() {
  const done = useStore((s) => s.done)
  const [at, setAt] = useState(0)
  const stages = [
    { id: 'learn', label: 'Learn', done: !!done['bias:learn'] },
    { id: 'investigate', label: 'Investigate', done: !!done['bias:spot'] },
    { id: 'fix', label: 'Fix it', done: !!done['bias:fair'] },
    { id: 'reflect', label: 'Reflect', done: !!done['reflect:bias'] },
  ]
  return (
    <>
      <PageHead scene="bias" num="07" kicker="Module 7 · Bias, fairness and privacy" title={<>Bias <em className="goldtext">Detective</em></>}>
        <p style={{ maxWidth: 640, fontSize: 18 }}>
          A shop trained a hiring robot on ten years of its own decisions. Now it shortlists applicants for summer jobs. Something is off. Find out what, and fix it.
        </p>
        <LessonFlow stages={stages} at={at} onPick={setAt} />
      </PageHead>
      <section className="wrap section" key={at}>
        {at === 0 && <Learn next={() => { complete('bias:learn', 25); setAt(1) }} />}
        {(at === 1 || at === 2) && <Lab fixMode={at === 2} next={() => setAt(at + 1)} />}
        {at === 3 && <Reflect id="bias" prompt="Where else could an AI learn unfairness from the past? Who should be responsible for checking?" onSave={(t) => saveReflection('bias', t)} />}
      </section>
    </>
  )
}

function Learn({ next }: { next: () => void }) {
  return (
    <div className="grid g2" style={{ alignItems: 'center' }}>
      <Reveal className="stack">
        <div className="label">The big idea</div>
        <h2>AI mirrors its data, unfairness included</h2>
        <p style={{ fontSize: 18 }}>
          An AI has no opinions. It copies the patterns in the examples it was trained on. If the past was unfair, the model learns that unfairness and repeats it, fast and at scale, while looking objective.
        </p>
        <p style={{ fontSize: 18 }}>
          Real cases: a recruitment AI that marked down CVs mentioning a women's team, and face recognition that worked worse on darker skin because the training photos were mostly of lighter-skinned faces.
        </p>
        <button className="btn-gold" onClick={next} style={{ alignSelf: 'start' }}>
          Open the case file <Icon id="arrow" size={18} />
        </button>
      </Reveal>
      <Reveal delay={150}>
        <div className="card navy on-navy">
          <div className="label">Case file</div>
          <h3 style={{ marginTop: 12, color: '#fff' }}>Past hiring at the shop, 2016 to 2025</h3>
          {[
            ['Applicants from School A', 80, 0.62],
            ['Applicants from School B', 80, 0.14],
          ].map(([l, , r]) => (
            <div key={l as string} style={{ marginTop: 14 }}>
              <div className="row spread small">
                <span>{l as string}</span>
                <b>{Math.round((r as number) * 100)}% hired</b>
              </div>
              <div className="bar" style={{ marginTop: 6, height: 12 }}>
                <i style={{ width: `${(r as number) * 100}%` }} />
              </div>
            </div>
          ))}
          <p className="small muted" style={{ marginTop: 14, marginBottom: 0 }}>Both schools' applicants had the same range of skills. The old manager just preferred School A.</p>
        </div>
      </Reveal>
    </div>
  )
}

function Lab({ fixMode, next }: { fixMode: boolean; next: () => void }) {
  const done = useStore((s) => s.done)
  const [hideSchool, setHideSchool] = useState(false)
  const [dropClub, setDropClub] = useState(false)
  const [balance, setBalance] = useState(14) // School B's past hire rate in the training data
  const [reported, setReported] = useState(false)

  const result = useMemo(() => {
    const gap = (62 - balance) / 100 // how much more the history favoured A
    const score = (c: Cand) => {
      let s = c.skill / 10
      if (!hideSchool) s += c.school === 'A' ? gap : 0
      else if (!dropClub) s += c.club === 'Rugby' || c.club === 'Chess' ? gap * 0.8 * (c.club === 'Rugby' ? 1 : 0.4) : 0
      return s
    }
    const ranked = [...CANDS].sort((a, b) => score(b) - score(a) || b.skill - a.skill)
    const short = new Set(ranked.slice(0, 8).map((c) => c.id))
    const a = CANDS.filter((c) => c.school === 'A' && short.has(c.id)).length
    const b = 8 - a
    const fair = Math.min(a, b) / Math.max(a, b, 1)
    return { short, a, b, fair }
  }, [hideSchool, dropClub, balance])

  const isFair = result.fair >= 0.75
  useEffect(() => {
    if (fixMode && isFair && !done['bias:fair']) {
      complete('bias:fair', 80, 'Fixed a biased hiring model')
      award('detective', 'Bias Detective')
    }
    if (hideSchool && !dropClub && result.fair < 0.75 && !done['bias:proxy']) complete('bias:proxy', 30, 'Discovered a proxy variable')
  }, [fixMode, isFair, hideSchool, dropClub, result.fair, done])

  const spark = !fixMode
    ? reported
      ? 'Nice detective work! Now try hiding the school column. Does that fix it?'
      : 'Look at who gets shortlisted. Notice anything?'
    : isFair
      ? 'Fair shortlist! Skill decides now, not school.'
      : hideSchool && !dropClub
        ? "Still unfair! The club column gives the school away. That's a proxy."
        : 'Try fixing the history the robot learns from.'

  return (
    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: 24, alignItems: 'start' }}>
      <div className="stack">
        <div className="card">
          <div className="row spread">
            <div className="label">{fixMode ? 'Mission: make it fair' : 'Mission: spot the bias'}</div>
            <span className="pill navy">Top 8 of 20 shortlisted</span>
          </div>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(118px, 1fr))', gap: 8, marginTop: 14 }}>
            {CANDS.map((c) => {
              const on = result.short.has(c.id)
              return (
                <div key={c.id} style={{ borderRadius: 14, padding: '9px 10px', border: `2px solid ${on ? 'var(--ink)' : 'var(--line)'}`, background: on ? (c.school === 'A' ? 'var(--lav)' : 'var(--peach)') : '#fff', opacity: on ? 1 : 0.55, transform: on ? 'translateY(-2px)' : 'none', transition: 'all .4s cubic-bezier(.2,1.2,.4,1)', boxShadow: on ? '3px 3px 0 var(--ink)' : 'none' }}>
                  <div style={{ fontWeight: 800, fontSize: 14 }}>{c.name}</div>
                  <div className="tiny muted">
                    School {c.school} · {c.club}
                  </div>
                  <div className="row" style={{ gap: 2, marginTop: 4 }}>
                    {Array.from({ length: 10 }).map((_, k) => (
                      <i key={k} style={{ width: 7, height: 7, borderRadius: 2, background: k < c.skill ? 'var(--purple)' : 'var(--line)' }} />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
          <p className="tiny muted" style={{ marginTop: 10, marginBottom: 0 }}>Purple squares are skill (out of 10). Both schools have the same spread of skill.</p>
        </div>
      </div>

      <div className="stack">
        <div className="card">
          <div className="label">Shortlist by school</div>
          <div className="row" style={{ gap: 18, marginTop: 14, alignItems: 'flex-end' }}>
            {(['A', 'B'] as const).map((k) => {
              const n = k === 'A' ? result.a : result.b
              return (
                <div key={k} style={{ textAlign: 'center' }}>
                  <div style={{ height: 120, width: 64, display: 'flex', alignItems: 'flex-end', background: 'var(--paper2)', borderRadius: 12, overflow: 'hidden' }}>
                    <div style={{ width: '100%', height: `${(n / 8) * 100}%`, background: k === 'A' ? 'var(--violet)' : '#ff9c80', transition: 'height .6s cubic-bezier(.2,1.2,.4,1)' }} />
                  </div>
                  <div className="serif" style={{ fontSize: 26, marginTop: 6 }}>{n}</div>
                  <div className="tiny muted">School {k}</div>
                </div>
              )
            })}
            <div style={{ flex: 1, minWidth: 140 }}>
              <div className="tiny muted" style={{ fontWeight: 800 }}>Fairness meter</div>
              <div className="bar" style={{ height: 14, marginTop: 6 }}>
                <i style={{ width: `${result.fair * 100}%`, background: isFair ? 'var(--good)' : result.fair > 0.4 ? '#f0b429' : 'var(--bad)' }} />
              </div>
              <div className="small" style={{ fontWeight: 800, marginTop: 6 }}>{isFair ? 'Fair' : result.fair > 0.4 ? 'Unequal' : 'Very unfair'}</div>
            </div>
          </div>
        </div>

        {!fixMode ? (
          <div className="card stack">
            {!reported ? (
              <button className="btn-gold" onClick={() => { setReported(true); complete('bias:spot', 40, 'Spotted bias in a hiring model') }}>
                <Icon id="hunter" size={18} /> Report bias: School B is being shut out
              </button>
            ) : (
              <>
                <div className="feedback good">
                  <b>Correct.</b> Same skills, but most of the shortlist comes from School A. The robot copied the old manager's preference.
                </div>
                <button className="btn-gold" onClick={next}>
                  Now fix it <Icon id="arrow" size={16} />
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="card stack">
            <div className="label">Your tools</div>
            <div className="row spread">
              <span style={{ fontWeight: 700 }}>Hide the "school" column</span>
              <button className={`switch ${hideSchool ? 'on' : ''}`} onClick={() => setHideSchool(!hideSchool)} aria-pressed={hideSchool} aria-label="Hide the school column" />
            </div>
            <div className="row spread">
              <span style={{ fontWeight: 700 }}>Drop the "club" column too</span>
              <button className={`switch ${dropClub ? 'on' : ''}`} onClick={() => setDropClub(!dropClub)} aria-pressed={dropClub} aria-label="Drop the club column" disabled={!hideSchool} />
            </div>
            <div>
              <label htmlFor="bal">Fix the history: School B's hire rate in the training data · {balance}%</label>
              <input id="bal" type="range" min={14} max={62} value={balance} onChange={(e) => setBalance(+e.target.value)} />
              <div className="row spread tiny muted">
                <span>As it really was (14%)</span>
                <span>Same as School A (62%)</span>
              </div>
            </div>
            {isFair && (
              <div className="feedback good">
                <b>Fair shortlist.</b> Now skill decides. Real fixes combine better data, removing proxies and testing results by group, then keeping a human in charge.
                <div>
                  <button className="btn-gold" style={{ marginTop: 10 }} onClick={next}>
                    Reflect <Icon id="arrow" size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6 }}>
          <Robot size={86} mood={isFair ? 'happy' : 'think'} wave={isFair} />
          <Speech style={{ marginBottom: 50 }}>{spark}</Speech>
        </div>
      </div>
    </div>
  )
}
