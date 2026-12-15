import { useMemo, useState } from 'react'
import { ImageSlot, PageHead } from '../components/ui'
import { DEMO_CLASS, ROUNDS, VIDEOS } from '../data/content'
import { award, complete, getState, setState, today, useStore } from '../store'

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

export default function AiOrReal() {
  const day = today()
  const saved = useStore((s) => s.aiOrReal)
  const name = useStore((s) => s.name)
  const showBoard = useStore((s) => s.toggles.leaderboard)
  const answers = saved.day === day ? saved.answers : {}

  // Same 5 rounds and the same left/right order for everyone on a given day
  const rounds = useMemo(() => {
    const r = rng(Number(day.replace(/-/g, '')) % 2147483646 || 7)
    return [...ROUNDS]
      .sort(() => r() - 0.5)
      .slice(0, 5)
      .map((x) => ({ ...x, humanFirst: r() > 0.5 }))
  }, [day])

  const [i, setI] = useState(() => Math.min(Object.keys(answers).length, 4))
  const round = rounds[i]
  const answered = round && round.id in answers
  const score = Object.values(answers).filter(Boolean).length
  // Combo: consecutive correct answers in today's order. Each one multiplies the XP for the next.
  let combo = 0
  for (const r of rounds) {
    if (!(r.id in answers)) break
    combo = answers[r.id] ? combo + 1 : 0
  }
  const finished = Object.keys(answers).length >= rounds.length

  const choose = (pickedHuman: boolean) => {
    if (answered) return
    const next = { ...answers, [round.id]: pickedHuman }
    setState(() => ({ aiOrReal: { day, answers: next } }))
    if (pickedHuman) complete(`aor:${day}:${round.id}`, 15 * Math.min(3, combo + 1), combo >= 1 ? `Combo x${Math.min(3, combo + 1)}` : undefined)
    if (Object.keys(next).length === rounds.length) {
      const sc = Object.values(next).filter(Boolean).length
      complete(`aor:${day}`, 40, `AI or Real?: ${sc} out of 5 today`)
      if (sc >= 4) award('spotter', 'Fake Spotter')
    }
  }

  const cards = round ? (round.humanFirst ? [{ human: true, text: round.human.text }, { human: false, text: round.ai }] : [{ human: false, text: round.ai }, { human: true, text: round.human.text }]) : []

  const board = useMemo(() => {
    const rows = DEMO_CLASS.slice(0, 9).map((s) => ({ name: s.name, pts: Math.round(s.aor / 20) }))
    if (finished) rows.push({ name: `${getState().name || 'You'} (you)`, pts: score })
    return rows.sort((a, b) => b.pts - a.pts).slice(0, 8)
  }, [finished, score, name])

  return (
    <>
      <PageHead scene="aor" video={VIDEOS.aor} kicker="Daily challenge · Module 6" title={<>AI or <em className="goldtext">Real?</em></>}>
        <p style={{ maxWidth: 620 }}>
          Each pair has one line written by a human and one written by AI. Tap the one you think a <b>human</b> wrote. New rounds every day.
        </p>
        <div className="row">
          {rounds.map((r, k) => (
            <span key={r.id} style={{ width: 34, height: 34, borderRadius: 99, display: 'grid', placeItems: 'center', fontWeight: 700, background: r.id in answers ? (answers[r.id] ? 'var(--good)' : 'var(--bad)') : k === i ? 'var(--gold)' : 'var(--paper)', color: r.id in answers || k === i ? '#fff' : 'var(--muted)' }}>
              {k + 1}
            </span>
          ))}
          <span className="serif" style={{ fontSize: 22, marginLeft: 8 }}>{score} pts</span>
          {combo >= 2 && (
            <span key={combo} className="combo">
              Combo x{Math.min(3, combo)}!
            </span>
          )}
        </div>
      </PageHead>

      <section className="wrap section" style={{ paddingBottom: 0 }}>
        {round && (
          <div className="card">
            <p className="pill navy">Round {i + 1} of 5</p>
            <h3 style={{ marginTop: 10, fontSize: 20 }}>{round.prompt}</h3>
            <div className="grid g2" style={{ marginTop: 12 }}>
              {cards.map((c, k) => {
                const picked = answered && answers[round.id] === c.human
                const cls = !answered ? '' : c.human ? 'right' : picked ? 'wrong' : ''
                return (
                  <button key={k} className={`choice ${cls}`} onClick={() => choose(c.human)} disabled={answered} style={{ minHeight: 150, display: 'block', fontSize: 19, lineHeight: 1.5 }}>
                    <span className="pill" style={{ marginBottom: 10 }}>{k === 0 ? 'A' : 'B'}{answered ? (c.human ? ' · Human' : ' · AI') : ''}</span>
                    <span style={{ display: 'block', whiteSpace: 'pre-line', fontWeight: 600, marginTop: 8 }}>"{c.text}"</span>
                  </button>
                )
              })}
            </div>
            {answered && (
              <div className={`feedback ${answers[round.id] ? 'good' : 'bad'}`} style={{ marginTop: 16 }}>
                <p style={{ fontWeight: 700, fontSize: 18 }}>{answers[round.id] ? `Spotted it! +${15 * Math.min(3, combo)} XP${combo >= 2 ? ` (combo x${Math.min(3, combo)})` : ''}` : 'Fooled you! That one was AI. Combo reset.'}</p>
                <p className="small"><b>Human source:</b> {round.human.source}</p>
                <p className="small" style={{ fontWeight: 600, marginBottom: 4 }}>The tells:</p>
                <ul className="small" style={{ margin: 0, paddingLeft: 20 }}>
                  {round.tells.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                {i < rounds.length - 1 && (
                  <button style={{ marginTop: 14 }} onClick={() => setI(i + 1)}>
                    Next round →
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        <div className="grid g2" style={{ marginTop: 24 }}>
          <div className={`card ${finished ? 'lime' : 'flat'}`}>
            <h2>{finished ? `Today: ${score} out of 5` : 'Your AI-spotting checklist'}</h2>
            {finished && <p>{score >= 4 ? 'Sharp eyes. You earned the Fake Spotter badge.' : 'Come back tomorrow for five new rounds.'}</p>}
            <ul style={{ paddingLeft: 20, margin: 0 }}>
              <li>Is it <b>specific</b>? Real names, times and places are a human signal.</li>
              <li>Does it play it <b>safe</b>? Smooth, balanced, "inspiring" lines are often AI.</li>
              <li>Watch for AI favourites: <i>journey, embark, tapestry, profound, essential</i>.</li>
              <li>Does it <b>take a risk</b>, like odd word order, a joke or a strong opinion?</li>
              <li>Still unsure? <b>Check the source.</b> That's the only real answer.</li>
            </ul>
          </div>
          {showBoard && (
            <div className="card">
              <div className="row spread">
                <h2>Class leaderboard</h2>
                <span className="pill">Today</span>
              </div>
              <ol style={{ margin: 0, paddingLeft: 24 }}>
                {board.map((b) => (
                  <li key={b.name} style={{ padding: '4px 0', fontWeight: b.name.includes('(you)') ? 700 : 400 }}>
                    <span className="row spread">
                      <span>{b.name}</span>
                      <span className="pill">{b.pts} / 5</span>
                    </span>
                  </li>
                ))}
              </ol>
              <p className="tiny muted" style={{ marginTop: 8 }}>Sample classmates for the demo. {finished ? '' : 'Finish all 5 rounds to join the board.'}</p>
            </div>
          )}
        </div>
        <ScamCall />
        <div className="card" style={{ marginTop: 24 }}>
          <div className="row spread">
            <div>
              <div className="label">Coming in the pilot</div>
              <h2 style={{ marginTop: 8, marginBottom: 4 }}>Image and voice rounds</h2>
            </div>
            <span className="pill navy">Boss round · x3 XP</span>
          </div>
          <p className="muted small">Photo pairs (one real, one AI-made) and voice clips, like the workshop slide. These frames show where they'll go.</p>
          <div className="grid g4" style={{ marginTop: 12 }}>
            <ImageSlot title="Real photo" brief="An everyday Irish scene, taken on a phone" />
            <ImageSlot title="AI twin" brief="The same scene, made with an image generator" />
            <ImageSlot title="Real voice clip" brief="A 10-second recording (with consent)" ratio="16 / 9" />
            <ImageSlot title="Cloned voice clip" brief="The same lines from a voice-cloning tool" ratio="16 / 9" />
          </div>
        </div>
        <p className="tiny muted" style={{ marginTop: 12 }}>
          Human passages are public-domain Irish writing. AI passages were written by an AI model for this game. Image and voice rounds arrive with the pilot.
        </p>
      </section>
    </>
  )
}

type ScamNode = { say: string; who?: string; opts: { t: string; to?: string; end?: 'good' | 'bad'; why: string }[] }
const SCAM: Record<string, ScamNode> = {
  start: {
    who: 'Unknown number · 19:04',
    say: "Hi love, it's Mam. I've lost my phone and my card, I'm stuck in town. Can you send me €150 on Revolut? I'll explain later. Please hurry.",
    opts: [
      { t: "Send it. It's definitely her voice.", end: 'bad', why: 'Voice-cloning tools can copy a voice from a few seconds of audio, like a video posted online. A familiar voice is no longer proof.' },
      { t: 'Ask something only Mam would know', to: 'test', why: 'Good instinct. A question a stranger could not answer from social media is a strong test.' },
      { t: "Hang up and ring Mam's usual number", end: 'good', why: 'The best move. Scammers can fake a voice, but they cannot answer when you ring the real person on the number you already have.' },
    ],
  },
  test: {
    who: 'Unknown number · 19:05',
    say: "Love, I'm too stressed for games! Please, I just need it now, don't tell your dad.",
    opts: [
      { t: 'Send half, just to be safe', end: 'bad', why: 'Any money sent is lost. Dodging the question, pressure and secrecy are three red flags in one message.' },
      { t: "Hang up and ring Mam's usual number", end: 'good', why: 'Exactly. They dodged the question and added pressure and secrecy. Ringing the real number settles it.' },
    ],
  },
}
const FLAGS = ['A new or unknown number', 'Urgency: "please hurry"', 'Money, by an unusual method', 'Secrecy: "don\'t tell anyone"', 'Dodging a simple question']

function ScamCall() {
  const done = useStore((s) => !!s.done['aor:scam'])
  const [at, setAt] = useState('start')
  const [end, setEnd] = useState<{ kind: 'good' | 'bad'; why: string } | null>(null)
  const [note, setNote] = useState('')
  const node = SCAM[at]
  const reset = () => { setAt('start'); setEnd(null); setNote('') }
  return (
    <div className="card" style={{ marginTop: 24 }}>
      <div className="row spread">
        <div>
          <div className="label">Scam call simulator</div>
          <h2 style={{ marginTop: 8, marginBottom: 4 }}>Is it really Mam?</h2>
        </div>
        <span className="pill">{done ? 'Done ✓' : '+30 XP'}</span>
      </div>
      <p className="muted small">AI can now clone a voice. Play the call and decide what to do.</p>
      <div className="grid g2" style={{ alignItems: 'start', marginTop: 12 }}>
        <div style={{ justifySelf: 'center', width: 'min(300px, 100%)', borderRadius: 34, border: '8px solid #15121f', background: 'linear-gradient(180deg, #2a1d52, #15121f)', color: '#f4efff', padding: 18, minHeight: 330 }}>
          <div className="tiny" style={{ opacity: 0.7, textAlign: 'center' }}>{node.who}</div>
          <div style={{ display: 'grid', placeItems: 'center', margin: '14px 0' }}>
            <div className={end ? '' : 'pulse-ring'} style={{ width: 64, height: 64, borderRadius: 99, background: '#7b3fe4', display: 'grid', placeItems: 'center', fontSize: 26 }} aria-hidden="true">📞</div>
          </div>
          <div key={at} style={{ background: 'rgba(255,255,255,.1)', borderRadius: 16, padding: 14, fontSize: 15, animation: 'rise .4s ease both' }}>
            "{node.say}"
          </div>
          {note && <p className="tiny" style={{ marginTop: 10, color: '#d8f65a' }}>{note}</p>}
        </div>
        <div className="stack">
          {!end &&
            node.opts.map((o) => (
              <button key={o.t} className="choice" style={{ display: 'block', width: '100%', textAlign: 'left' }} onClick={() => {
                if (o.end) {
                  setEnd({ kind: o.end, why: o.why })
                  if (o.end === 'good' && !done) complete('aor:scam', 30, 'Scam spotted')
                } else if (o.to) { setNote(o.why); setAt(o.to) }
              }}>
                {o.t}
              </button>
            ))}
          {end && (
            <>
              <div className={`feedback ${end.kind}`}><b>{end.kind === 'good' ? 'Scam avoided. ' : 'You got scammed. '}</b>{end.why}</div>
              <div className="card lime" style={{ padding: 16 }}>
                <div className="label">Red flags in this call</div>
                <ul className="small" style={{ margin: '8px 0 0', paddingLeft: 18 }}>
                  {FLAGS.map((f) => <li key={f}>{f}</li>)}
                </ul>
                <p className="small" style={{ margin: '10px 0 0' }}><b>Family tip:</b> agree a safe word at home that you'd never post online.</p>
              </div>
              <button className="btn-sm btn-ghost" onClick={reset}>Play again</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
