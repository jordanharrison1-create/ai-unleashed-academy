import { useState } from 'react'
import { Icon, LessonFlow, PageHead, Reflect, Reveal } from '../components/ui'
import { Robot, Speech } from '../components/scenes'
import { complete, saveReflection, useStore } from '../store'

/** Module 1: what AI really is. Spot AI in a normal day, see why rules break where learning works, and bust the myths. */

const DAY: { t: string; what: string; ai: boolean; why: string }[] = [
  { t: '07:15', what: 'Your alarm goes off', ai: false, why: 'A timer you set. It never learns anything.' },
  { t: '07:20', what: 'Your phone unlocks when it sees your face', ai: true, why: 'A model trained on millions of faces predicts whether this one is yours.' },
  { t: '07:45', what: 'Your keyboard suggests the next word in a text', ai: true, why: 'Predictive text is a tiny language model guessing the likeliest next word.' },
  { t: '08:10', what: 'You tap your Leap card on the bus', ai: false, why: 'It reads a chip and takes off the fare. Fixed rules only.' },
  { t: '08:50', what: 'A scam email lands in your junk folder, not your inbox', ai: true, why: 'Spam filters learn from millions of examples of what scams look like.' },
  { t: '11:20', what: 'Your calculator works out a percentage in Maths', ai: false, why: 'Same input, same answer, every time. No data, no learning.' },
  { t: '13:05', what: 'Your For You feed picks the next video', ai: true, why: 'A recommender predicts what will keep you watching, based on you and people like you.' },
  { t: '16:30', what: 'Google Maps warns about traffic and reroutes you', ai: true, why: 'It predicts journey times from live and past traffic patterns.' },
  { t: '18:00', what: 'The microwave beeps when the dinner is ready', ai: false, why: 'Just a countdown someone programmed.' },
  { t: '21:40', what: 'Netflix shows you a different thumbnail from your friend', ai: true, why: 'It even predicts which picture will make you click.' },
]

type Feat = 'win' | 'free' | 'link' | 'caps' | 'unknown'
const FEATS: { id: Feat; rule: string }[] = [
  { id: 'win', rule: 'says "win" or "prize"' },
  { id: 'free', rule: 'says "free"' },
  { id: 'link', rule: 'has a link' },
  { id: 'caps', rule: 'uses SHOUTY CAPITALS' },
  { id: 'unknown', rule: 'comes from an unknown sender' },
]
const MSGS: { text: string; from: string; spam: boolean; f: Feat[] }[] = [
  { text: 'WIN a free iPhone 17!! Claim now: bit.ly/xx92', from: 'Unknown', spam: true, f: ['win', 'free', 'link', 'caps', 'unknown'] },
  { text: 'Dinner at 6, can you grab milk on the way home x', from: 'Mam', spam: false, f: [] },
  { text: 'Free pizza in the canteen after Maths 🍕', from: 'Saoirse', spam: false, f: ['free'] },
  { text: 'Your parcel is on hold. Pay the €1.99 fee: dpd-ie-track.co', from: 'Unknown', spam: true, f: ['link', 'unknown'] },
  { text: "Link for Saturday's team sheet: teams.ms/u14", from: 'Coach', spam: false, f: ['link'] },
  { text: "CONGRATS you've been selected for a cash reward", from: 'Unknown', spam: true, f: ['caps', 'unknown'] },
  { text: 'Did you WIN the debate?? 😮', from: 'Cian', spam: false, f: ['win', 'caps'] },
  { text: 'Unusual login on your account. Verify here: secure-login-ie.help', from: 'Unknown', spam: true, f: ['link', 'unknown'] },
  { text: "Hey it's Aoife, new phone! Save this number", from: 'Unknown', spam: false, f: ['unknown'] },
  { text: 'Get FREE followers fast, limited offer: instaboost.biz', from: 'Unknown', spam: true, f: ['free', 'caps', 'link', 'unknown'] },
]
// Weights a simple model "learns" from labelled examples. Spam if the total reaches 3.
const WEIGHTS: Record<Feat, number> = { win: 1, free: 1, link: 1.5, caps: 1, unknown: 2 }
const learnedScore = (f: Feat[]) => f.reduce((a, k) => a + WEIGHTS[k], 0)

const MYTHS: { s: string; fact: boolean; why: string }[] = [
  { s: 'AI understands what it is saying.', fact: false, why: 'It predicts likely words from patterns. It can sound wise with zero understanding.' },
  { s: 'AI learns from examples, which we call data.', fact: true, why: 'No data, no AI. And whatever is in the data, good or bad, ends up in the model.' },
  { s: 'If an AI sounds confident, it is probably right.', fact: false, why: 'Chatbots sound equally sure when they are making things up. Confidence is not evidence.' },
  { s: 'Ask the same AI the same question twice and you can get different answers.', fact: true, why: 'Chatbots add a little randomness when picking words, so answers vary.' },
  { s: 'People have been building AI since the 1950s.', fact: true, why: 'The term "artificial intelligence" was coined for a summer workshop in 1956.' },
  { s: 'AI has feelings, so it gets upset if you are rude to it.', fact: false, why: "There's no one in there to upset. Being polite is still a good habit for you, though." },
]

export default function WhatIsAi() {
  const done = useStore((s) => s.done)
  const [at, setAt] = useState(0)
  const stages = [
    { id: 'day', label: 'A day with AI', done: !!done['what:day'] },
    { id: 'rules', label: 'Rules vs learning', done: !!done['what:rules'] },
    { id: 'myths', label: 'Myth or fact', done: !!done['what:myths'] },
    { id: 'reflect', label: 'Reflect', done: !!done['reflect:what'] },
  ]
  return (
    <>
      <PageHead scene="whatis" num="1" kicker="Module 1 · What AI really is" title={<>AI is <em className="goldtext">pattern-spotting</em>, not magic</>}>
        <p style={{ maxWidth: 640, fontSize: 18 }}>
          AI finds patterns in data and uses them to make predictions. It doesn't think or feel. Once you see that, you start spotting it everywhere, and you stop being fooled by it.
        </p>
        <LessonFlow stages={stages} at={at} onPick={setAt} />
      </PageHead>
      <section className="wrap section" key={at}>
        {at === 0 && <Day next={() => setAt(1)} />}
        {at === 1 && <Rules next={() => setAt(2)} />}
        {at === 2 && <Myths next={() => setAt(3)} />}
        {at === 3 && <Reflect id="what" prompt="Explain to someone in First Year what AI is, in two or three sentences, without using the word 'smart'." onSave={(t) => saveReflection('what', t)} />}
      </section>
    </>
  )
}

function Day({ next }: { next: () => void }) {
  const [pick, setPick] = useState<Record<number, boolean>>({})
  const [checked, setChecked] = useState(false)
  const right = DAY.filter((d, i) => !!pick[i] === d.ai).length
  const check = () => {
    setChecked(true)
    complete('what:day', 30 + right * 3, `Spotted AI in a normal day (${right}/10)`)
  }
  return (
    <div className="grid g2" style={{ alignItems: 'start' }}>
      <div className="card">
        <div className="label">A Tuesday in TY</div>
        <h2 style={{ marginTop: 8 }}>Tap every moment where AI is at work</h2>
        <div style={{ display: 'grid', gap: 8, marginTop: 14 }}>
          {DAY.map((d, i) => {
            const on = !!pick[i]
            const state = checked ? (on === d.ai ? 'right' : 'wrong') : ''
            return (
              <button key={i} className={`choice ${state}`} aria-pressed={on} disabled={checked} onClick={() => setPick({ ...pick, [i]: !on })} style={{ display: 'grid', gridTemplateColumns: '56px 1fr auto', gap: 10, alignItems: 'center', textAlign: 'left', background: on && !checked ? 'var(--lime, #d8f65a)' : undefined }}>
                <span className="serif" style={{ fontSize: 15 }}>{d.t}</span>
                <span>
                  {d.what}
                  {checked && <span className="small muted" style={{ display: 'block', marginTop: 4 }}>{d.ai ? 'AI: ' : 'Not AI: '}{d.why}</span>}
                </span>
                <span className="pill" style={{ visibility: on || (checked && d.ai) ? 'visible' : 'hidden' }}>AI</span>
              </button>
            )
          })}
        </div>
        <div className="row" style={{ marginTop: 14 }}>
          {!checked ? (
            <button className="btn-gold" onClick={check}>Check my day</button>
          ) : (
            <button className="btn-gold" onClick={next}>Next: rules vs learning <Icon id="arrow" size={16} /></button>
          )}
        </div>
      </div>
      <div className="stack" style={{ justifyItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
          <Robot size={110} mood={checked ? (right >= 8 ? 'wow' : 'happy') : 'think'} wave={false} />
          <Speech style={{ marginBottom: 70 }}>{checked ? `${right} out of 10! ${right >= 8 ? 'You have AI x-ray vision.' : 'Read the reasons, then try spotting it on your own phone.'}` : 'My tip: AI is anything that learned from data to make a prediction.'}</Speech>
        </div>
        <div className="card lime" style={{ width: '100%' }}>
          <div className="label">The one-line test</div>
          <p style={{ margin: '10px 0 0', fontSize: 18 }}>
            <b>Did it learn from examples, and is it making a guess?</b> If yes, it's AI. If it just follows steps someone wrote, it's ordinary code.
          </p>
        </div>
      </div>
    </div>
  )
}

function Rules({ next }: { next: () => void }) {
  const [on, setOn] = useState<Feat[]>(['win'])
  const [learned, setLearned] = useState(false)
  const flagRule = (f: Feat[]) => on.some((k) => f.includes(k))
  const flag = (f: Feat[]) => (learned ? learnedScore(f) >= 3 : flagRule(f))
  const score = MSGS.filter((m) => flag(m.f) === m.spam).length
  const ruleBest = Math.max(...[...Array(32)].map((_, mask) => MSGS.filter((m) => FEATS.some((x, i) => mask & (1 << i) && m.f.includes(x.id)) === m.spam).length))
  const learn = () => {
    setLearned(true)
    complete('what:rules', 40, 'Saw why AI learns patterns instead of following rules')
  }
  return (
    <div className="grid g2" style={{ alignItems: 'start' }}>
      <div className="stack">
        <Reveal className="card">
          <div className="label">Your job: build a scam filter</div>
          <h2 style={{ marginTop: 8 }}>Write the rules. Mark it spam if it…</h2>
          <div className="row" style={{ gap: 8, marginTop: 10 }}>
            {FEATS.map((x) => {
              const sel = on.includes(x.id)
              return (
                <button key={x.id} className="btn-sm" aria-pressed={sel} disabled={learned} onClick={() => setOn(sel ? on.filter((k) => k !== x.id) : [...on, x.id])} style={{ background: sel ? '#d8f65a' : undefined, color: sel ? '#15121f' : undefined, boxShadow: sel ? 'inset 0 0 0 2px #15121f' : undefined }}>
                  {sel ? '✓ ' : '+ '}{x.rule}
                </button>
              )
            })}
          </div>
          <div className="row spread" style={{ marginTop: 16 }}>
            <span className="xpbadge">{learned ? 'Learned model' : 'Your rules'}: {score}/10 right</span>
            {!learned && <span className="small muted">Best any rule set can do: {ruleBest}/10</span>}
          </div>
          {!learned ? (
            <button className="btn-gold" style={{ marginTop: 14 }} onClick={learn}>
              Let the machine learn from examples <Icon id="brain" size={16} />
            </button>
          ) : (
            <div className="feedback good" style={{ marginTop: 14 }}>
              <p style={{ fontWeight: 800 }}>10 out of 10. No single rule could do that.</p>
              <p style={{ margin: 0 }}>
                Instead of yes/no rules, the model learned a <b>weight</b> for each clue from labelled examples: an unknown sender counts {WEIGHTS.unknown}, a link {WEIGHTS.link}, the rest 1 each. Spam when the total reaches 3. Clues only matter <i>together</i>. That's machine learning in one sentence.
              </p>
              <div className="row" style={{ gap: 6, marginTop: 10 }}>
                {FEATS.map((x) => (
                  <span key={x.id} className="pill navy">{x.rule.replace(/^(says|has a|uses|comes from an) /, '')}: ×{WEIGHTS[x.id]}</span>
                ))}
              </div>
              <button className="btn-gold" style={{ marginTop: 12 }} onClick={next}>Next: myth or fact <Icon id="arrow" size={16} /></button>
            </div>
          )}
        </Reveal>
        <div className="card flat">
          <p style={{ margin: 0 }}>
            Real spam filters weigh thousands of clues learned from millions of emails. And because scammers change tactics, the model keeps re-learning. Hand-written rules can't keep up.
          </p>
        </div>
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        {MSGS.map((m, i) => {
          const f = flag(m.f)
          const ok = f === m.spam
          return (
            <div key={i} className="card" style={{ padding: '10px 14px', display: 'grid', gridTemplateColumns: '1fr auto', gap: 10, alignItems: 'center', boxShadow: ok ? undefined : '0 0 0 2px #e0603f' }}>
              <div>
                <div className="tiny muted">{m.from}{m.spam ? ' · really spam' : ' · really fine'}</div>
                <div className="small" style={{ fontWeight: 600 }}>{m.text}</div>
              </div>
              <span className="pill" style={{ background: f ? '#ffd8cc' : '#e7f8c0', color: '#15121f', whiteSpace: 'nowrap' }}>
                {f ? 'Spam' : 'Inbox'} {ok ? '✓' : '✗'}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function Myths({ next }: { next: () => void }) {
  const [ans, setAns] = useState<Record<number, boolean>>({})
  const right = Object.entries(ans).filter(([k, v]) => MYTHS[+k].fact === v).length
  const all = Object.keys(ans).length === MYTHS.length
  const pick = (i: number, v: boolean) =>
    setAns((cur) => {
      if (i in cur) return cur
      const n = { ...cur, [i]: v }
      if (Object.keys(n).length === MYTHS.length) setTimeout(() => complete('what:myths', 40, 'Busted the AI myths'))
      return n
    })
  return (
    <div className="stack">
      <div className="row spread">
        <h2 style={{ margin: 0 }}>Myth or fact?</h2>
        <span className="xpbadge">{right}/{MYTHS.length}</span>
      </div>
      <div className="grid g2">
        {MYTHS.map((m, i) => {
          const a = ans[i]
          const has = i in ans
          return (
            <Reveal key={i} delay={i * 60}>
              <div className={`card ${has ? (a === m.fact ? 'lime' : 'peach') : ''}`} style={{ height: '100%' }}>
                <p style={{ fontWeight: 800, fontSize: 18, marginTop: 0 }}>“{m.s}”</p>
                {!has ? (
                  <div className="row" style={{ gap: 8 }}>
                    <button className="btn-sm" onClick={() => pick(i, false)}>Myth</button>
                    <button className="btn-sm" onClick={() => pick(i, true)}>Fact</button>
                  </div>
                ) : (
                  <p style={{ margin: 0 }}>
                    <b>{m.fact ? 'Fact.' : 'Myth.'}</b> {m.why}
                  </p>
                )}
              </div>
            </Reveal>
          )
        })}
      </div>
      {all && (
        <button className="btn-gold" style={{ alignSelf: 'start' }} onClick={next}>
          Last step: reflect <Icon id="arrow" size={16} />
        </button>
      )}
    </div>
  )
}
