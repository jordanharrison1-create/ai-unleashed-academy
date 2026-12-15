import { useState } from 'react'
import { Icon, LessonFlow, PageHead, Reflect, Reveal } from '../components/ui'
import { Robot, Speech } from '../components/scenes'
import { complete, saveReflection, useStore } from '../store'

/** Module 9: build with AI. Plan a mini-app, turn the plan into a builder prompt, see it "built", then fix bugs with better prompts. */

type Kind = 'quiz' | 'timer' | 'budget' | 'signup'
const KINDS: { id: Kind; name: string; who: string; problem: string; emoji: string }[] = [
  { id: 'quiz', name: 'Revision quiz', who: 'Junior Cycle students', problem: 'revising is boring on your own', emoji: '🧠' },
  { id: 'timer', name: 'Study timer', who: 'students with exams coming', problem: 'it is hard to focus with a phone nearby', emoji: '⏱️' },
  { id: 'budget', name: 'Mini-company budget', who: 'TY mini-company teams', problem: 'nobody knows how much of the €200 is left', emoji: '💶' },
  { id: 'signup', name: 'Club sign-up', who: 'students joining after-school clubs', problem: 'paper sign-up sheets get lost', emoji: '📝' },
]
const FEATURES = ['Leaderboard', 'Dark mode', 'Share button', 'Reminders', 'Irish language option']
const COLOURS = [
  ['Lime', '#d8f65a'],
  ['Purple', '#7b3fe4'],
  ['Sky', '#8fd0ff'],
  ['Peach', '#ffb59e'],
] as const

const BUGS: { bug: string; options: { p: string; good: boolean; why: string }[] }[] = [
  {
    bug: 'On a phone, the Start button is hidden off the edge of the screen.',
    options: [
      { p: 'Fix it.', good: false, why: 'The builder has no idea what "it" is.' },
      { p: 'On phones narrower than 400px, the Start button goes off the right edge. Keep it fully visible and centred under the title. Do not change the desktop layout.', good: true, why: 'Goal, context and a warning. The builder knows exactly what to change and what to leave alone.' },
      { p: 'Make the whole app look better on phones and also add some animations.', good: false, why: 'Vague, and it sneaks in a second change, so new bugs are likely.' },
    ],
  },
  {
    bug: 'The total says €2000 instead of €200.',
    options: [
      { p: 'The money is wrong!!!', good: false, why: 'Shouting does not help. Which money? Wrong how?' },
      { p: 'Rebuild the app from scratch.', good: false, why: 'You lose everything that worked. Fix the one problem.' },
      { p: 'The total at the bottom shows €2000 when the items add up to €200. It looks like cents are being treated as euro. Show the total in euro with two decimal places.', good: true, why: 'Describes what you see, what you expected, and a guess at the cause.' },
    ],
  },
  {
    bug: 'Anyone can see everyone else’s email addresses on the sign-up list.',
    options: [
      { p: 'Hide the email column from everyone except the teacher account. Students should only see first names. This is personal data, so do not store it anywhere else.', good: true, why: 'A privacy fix with a clear rule and a warning. This is the kind of bug that really matters.' },
      { p: 'Delete the emails.', good: false, why: 'Then the teacher can’t contact anyone. Say who should see what.' },
      { p: 'Is this OK?', good: false, why: 'A question, not an instruction. Decide what you want, then say it.' },
    ],
  },
]

export default function BuildWithAi() {
  const done = useStore((s) => s.done)
  const [at, setAt] = useState(0)
  const [kind, setKind] = useState<Kind>('quiz')
  const [name, setName] = useState('')
  const [feat, setFeat] = useState<string[]>(['Leaderboard'])
  const [col, setCol] = useState(0)
  const k = KINDS.find((x) => x.id === kind)!
  const appName = name.trim() || `${k.name}`
  const prompt = `Goal: Build a simple web app called "${appName}" for ${k.who}, because ${k.problem}.\nReturn format: One page that works on phones first. Main colour ${COLOURS[col][0].toLowerCase()} (${COLOURS[col][1]}).\nFeatures: ${[k.name.toLowerCase() + ' core', ...feat.map((f) => f.replace(/^[A-Z][a-z]/, (m) => m.toLowerCase()).replace('irish', 'Irish'))].join(', ')}.\nWarnings: No sign-in, no ads, collect no personal data beyond a first name. Keep text short and friendly.\nContext dump: Made by a TY student in Ireland for classmates aged 12 to 16.`
  const stages = [
    { id: 'plan', label: 'Plan it', done: !!done['build:spec'] },
    { id: 'build', label: 'Build it', done: !!done['build:app'] },
    { id: 'fix', label: 'Fix it', done: !!done['build:fix'] },
    { id: 'reflect', label: 'Reflect', done: !!done['reflect:build'] },
  ]
  return (
    <>
      <PageHead scene="build" num="9" kicker="Module 9 · Build with AI" title={<>Describe it. <em className="goldtext">Build it.</em></>}>
        <p style={{ maxWidth: 640, fontSize: 18 }}>
          With AI app builders, a clear description is the new coding. Plan a mini-app, write the prompt that builds it, then find and fix the bugs like a real developer.
        </p>
        <LessonFlow stages={stages} at={at} onPick={setAt} />
      </PageHead>
      <section className="wrap section" key={at}>
        {at === 0 && (
          <div className="grid g2" style={{ alignItems: 'start' }}>
            <div className="card stack">
              <div className="label">1 · Pick a problem worth solving</div>
              <div className="grid g2" style={{ gap: 8 }}>
                {KINDS.map((x) => (
                  <button key={x.id} className="choice" aria-pressed={kind === x.id} onClick={() => setKind(x.id)} style={{ textAlign: 'left', display: 'block', width: '100%', background: kind === x.id ? '#d8f65a' : undefined, boxShadow: kind === x.id ? 'inset 0 0 0 2px #15121f' : undefined }}>
                    <span style={{ fontSize: 22 }}>{x.emoji}</span> <b>{x.name}</b>
                    <span className="small muted" style={{ display: 'block' }}>For {x.who}: {x.problem}.</span>
                  </button>
                ))}
              </div>
              <label className="stack" style={{ gap: 6 }}>
                <b>2 · Name it</b>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder={k.name} maxLength={28} />
              </label>
              <div>
                <b>3 · Pick features (fewer is better for a first version)</b>
                <div className="row" style={{ gap: 6, marginTop: 8 }}>
                  {FEATURES.map((f) => {
                    const on = feat.includes(f)
                    return (
                      <button key={f} className="btn-sm" aria-pressed={on} onClick={() => setFeat(on ? feat.filter((x) => x !== f) : [...feat, f])} style={{ background: on ? '#d8f65a' : undefined, color: on ? '#15121f' : undefined, boxShadow: on ? 'inset 0 0 0 2px #15121f' : undefined }}>
                        {on ? '✓ ' : '+ '}{f}
                      </button>
                    )
                  })}
                </div>
              </div>
              <div>
                <b>4 · Main colour</b>
                <div className="row" style={{ gap: 8, marginTop: 8 }}>
                  {COLOURS.map(([n, c], i) => (
                    <button key={n} aria-label={n} aria-pressed={col === i} onClick={() => setCol(i)} style={{ width: 40, height: 40, borderRadius: 99, padding: 0, background: c, boxShadow: col === i ? '0 0 0 3px #fff, 0 0 0 5px #15121f' : 'none' }} />
                  ))}
                </div>
              </div>
            </div>
            <div className="stack">
              <Reveal className="card" style={{ background: 'var(--navy)', color: '#fff' }}>
                <div className="label">Your builder prompt</div>
                <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'var(--sans)', fontSize: 15, lineHeight: 1.55, margin: '12px 0 0' }}>{prompt}</pre>
              </Reveal>
              {feat.length > 3 && <p className="small" style={{ margin: 0 }}>⚠️ {feat.length} features is a lot for version one. Real developers ship small, then add.</p>}
              <button className="btn-gold" style={{ alignSelf: 'start' }} onClick={() => { complete('build:spec', 30, 'Planned a mini-app and wrote the builder prompt'); setAt(1) }}>
                Send to the builder <Icon id="arrow" size={16} />
              </button>
              <p className="tiny muted" style={{ margin: 0 }}>In the pilot this prompt goes to an AI app builder through the school-safe gateway. No student accounts needed.</p>
            </div>
          </div>
        )}
        {at === 1 && <Built kind={kind} name={appName} feat={feat} colour={COLOURS[col][1]} next={() => setAt(2)} />}
        {at === 2 && <Fix next={() => setAt(3)} />}
        {at === 3 && <Reflect id="build" prompt="What would version two of your app need? Who would you test it on, and what would you ask them?" onSave={(t) => saveReflection('build', t)} />}
      </section>
    </>
  )
}

function Built({ kind, name, feat, colour, next }: { kind: Kind; name: string; feat: string[]; colour: string; next: () => void }) {
  const dark = feat.includes('Dark mode')
  const [checks, setChecks] = useState<number[]>([])
  const TESTS = ['It works on a phone', 'A classmate used it without help', 'It solves the problem I picked', 'No personal data I don’t need']
  const ink = dark ? '#fff' : '#15121f'
  const body = (() => {
    switch (kind) {
      case 'quiz':
        return (
          <>
            <div style={{ fontSize: 12, opacity: 0.7 }}>Question 3 of 10 · Geography</div>
            <div style={{ fontWeight: 800, fontSize: 16, margin: '6px 0 10px' }}>What is the longest river in Ireland?</div>
            {['The Shannon', 'The Liffey', 'The Boyne'].map((a, i) => (
              <div key={a} style={{ padding: '8px 10px', borderRadius: 10, marginBottom: 6, background: i === 0 ? colour : dark ? '#2b2442' : '#f0ecfa', color: i === 0 ? '#15121f' : ink, fontWeight: 600, fontSize: 14 }}>{a}{i === 0 ? ' ✓' : ''}</div>
            ))}
          </>
        )
      case 'timer':
        return (
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 130, height: 130, borderRadius: 99, margin: '4px auto', border: `8px solid ${colour}`, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 30 }}>25:00</div>
            <div style={{ padding: '8px 10px', borderRadius: 10, background: colour, color: '#15121f', fontWeight: 800, marginTop: 10 }}>Start focus</div>
            <div style={{ fontSize: 12, opacity: 0.7, marginTop: 8 }}>Phone face down. You've got this.</div>
          </div>
        )
      case 'budget':
        return (
          <>
            {[['Card stock', 18], ['Stickers', 42], ['Stall table', 25]].map(([a, v]) => (
              <div key={a as string} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: `1px solid ${dark ? '#3b3358' : '#e4def5'}`, fontSize: 14 }}>
                <span>{a}</span>
                <b>€{v}</b>
              </div>
            ))}
            <div style={{ marginTop: 10, padding: '8px 10px', borderRadius: 10, background: colour, color: '#15121f', fontWeight: 800, display: 'flex', justifyContent: 'space-between' }}>
              <span>Left to spend</span>
              <span>€115</span>
            </div>
          </>
        )
      case 'signup':
        return (
          <>
            {['First name', 'Year', 'Club'].map((f) => (
              <div key={f} style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 11, opacity: 0.7 }}>{f}</div>
                <div style={{ height: 30, borderRadius: 8, background: dark ? '#2b2442' : '#f0ecfa' }} />
              </div>
            ))}
            <div style={{ padding: '8px 10px', borderRadius: 10, background: colour, color: '#15121f', fontWeight: 800, textAlign: 'center' }}>Join the club</div>
          </>
        )
    }
  })()
  const toggle = (i: number) => {
    const n = checks.includes(i) ? checks.filter((x) => x !== i) : [...checks, i]
    setChecks(n)
    if (n.length === TESTS.length) complete('build:app', 40, 'Built and tested a mini-app')
  }
  return (
    <div className="grid g2" style={{ alignItems: 'center' }}>
      <div style={{ display: 'grid', placeItems: 'center' }}>
        <Reveal>
          <div style={{ width: 260, borderRadius: 36, padding: 12, background: '#15121f', boxShadow: '0 30px 60px -25px #7b3fe4, 0 0 0 3px #a77bff' }}>
            <div style={{ borderRadius: 26, minHeight: 440, padding: 16, background: dark ? '#1b1530' : '#fff', color: ink, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <b style={{ fontSize: 17 }}>{name}</b>
                {feat.includes('Irish language option') && <span style={{ fontSize: 11, padding: '2px 6px', borderRadius: 6, border: `1px solid ${ink}` }}>EN | GA</span>}
              </div>
              <div style={{ height: 4, borderRadius: 4, background: colour, width: '40%' }} />
              <div style={{ animation: 'rise .6s .3s both' }}>{body}</div>
              <div style={{ marginTop: 'auto', display: 'grid', gap: 6 }}>
                {feat.includes('Leaderboard') && <div style={{ fontSize: 12, padding: '6px 8px', borderRadius: 8, background: dark ? '#2b2442' : '#f6f3ff' }}>🏆 Leaderboard: Aoife 120 · Cian 95 · You 90</div>}
                {feat.includes('Reminders') && <div style={{ fontSize: 12, padding: '6px 8px', borderRadius: 8, background: dark ? '#2b2442' : '#f6f3ff' }}>🔔 Reminder set for 7pm</div>}
                {feat.includes('Share button') && <div style={{ fontSize: 12, textAlign: 'center', padding: '6px 8px', borderRadius: 8, border: `1px solid ${colour}` }}>Share with a friend ↗</div>}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
      <div className="stack">
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
          <Robot size={96} mood="wow" />
          <Speech style={{ marginBottom: 60 }}>Version one is live! Now the real work: testing.</Speech>
        </div>
        <div className="card">
          <div className="label">Test before you show it off</div>
          <div className="stack" style={{ gap: 8, marginTop: 10 }}>
            {TESTS.map((t, i) => (
              <label key={t} style={{ display: 'grid', gridTemplateColumns: '22px 1fr', gap: 10, alignItems: 'center', cursor: 'pointer', fontWeight: 600 }}>
                <input type="checkbox" checked={checks.includes(i)} onChange={() => toggle(i)} style={{ width: 22, height: 22, minHeight: 0, padding: 0, margin: 0, accentColor: '#7b3fe4' }} /> {t}
              </label>
            ))}
          </div>
        </div>
        <p className="small muted" style={{ margin: 0 }}>This is a preview made from your plan. In the pilot, the AI builder makes a real, working app you can open on your phone.</p>
        <button className="btn-gold" style={{ alignSelf: 'start' }} onClick={next}>
          Next: fix the bugs <Icon id="arrow" size={16} />
        </button>
      </div>
    </div>
  )
}

function Fix({ next }: { next: () => void }) {
  const [ans, setAns] = useState<Record<number, number>>({})
  const right = Object.entries(ans).filter(([b, o]) => BUGS[+b].options[o].good).length
  const pick = (b: number, o: number) =>
    setAns((cur) => {
      if (b in cur) return cur
      const n = { ...cur, [b]: o }
      if (Object.keys(n).length === BUGS.length) setTimeout(() => complete('build:fix', 40, 'Fixed bugs with clear prompts'))
      return n
    })
  return (
    <div className="stack">
      <div className="row spread">
        <h2 style={{ margin: 0 }}>Three bug reports. Pick the prompt that fixes each one.</h2>
        <span className="xpbadge">{right}/{BUGS.length}</span>
      </div>
      {BUGS.map((b, bi) => (
        <Reveal key={bi} delay={bi * 80} className="card">
          <div className="label">Bug {bi + 1}</div>
          <p style={{ fontWeight: 800, fontSize: 18 }}>🐞 {b.bug}</p>
          <div style={{ display: 'grid', gap: 8 }}>
            {b.options.map((o, oi) => {
              const has = bi in ans
              const state = has ? (o.good ? 'right' : ans[bi] === oi ? 'wrong' : '') : ''
              return (
                <button key={oi} className={`choice ${state}`} disabled={has} onClick={() => pick(bi, oi)} style={{ textAlign: 'left', display: 'block', width: '100%' }}>
                  “{o.p}”
                  {has && (o.good || ans[bi] === oi) && <span className="small" style={{ display: 'block', marginTop: 4 }}>{o.why}</span>}
                </button>
              )
            })}
          </div>
        </Reveal>
      ))}
      {Object.keys(ans).length === BUGS.length && (
        <button className="btn-gold" style={{ alignSelf: 'start' }} onClick={next}>
          Last step: reflect <Icon id="arrow" size={16} />
        </button>
      )}
    </div>
  )
}
