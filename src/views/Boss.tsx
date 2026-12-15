import { useEffect, useMemo, useState } from 'react'
import { PageHead } from '../components/ui'
import { Robot } from '../components/scenes'
import { award, complete, useStore } from '../store'

/** Final boss: a timed mixed quiz across all 11 modules. Spark (3 hearts) vs The Deepfake (100 HP). */

const QS: { m: string; q: string; a: string[]; c: number; why: string }[] = [
  { m: 'M1', q: 'Which of these is AI?', a: ['A microwave timer', 'TikTok choosing your next video', 'A calculator'], c: 1, why: 'It learns from what people watch and predicts what keeps you scrolling.' },
  { m: 'M2', q: 'You train a model with wrongly labelled examples. What happens?', a: ['It fixes them itself', 'It becomes confidently wrong', 'It refuses to answer'], c: 1, why: 'Garbage in, garbage out. It learns the mistakes as patterns.' },
  { m: 'M3', q: 'At its core, a chatbot works by…', a: ['Looking answers up on the internet', 'Predicting the next likely word', 'Asking a human'], c: 1, why: 'It generates the most likely next word, again and again.' },
  { m: 'M4', q: 'Which part of a prompt is "Don\'t use puns, every stall does that"?', a: ['Goal', 'Warnings', 'Context Dump'], c: 1, why: 'Warnings name the mistakes you want the AI to avoid.' },
  { m: 'M5', q: 'A chatbot gives a confident answer with a quote. Best move?', a: ['Trust it, it sounds sure', 'Find the original source and check it', 'Ask the chatbot if it is sure'], c: 1, why: 'Fluent is not the same as true. Check the original.' },
  { m: 'M5', q: 'Which source would you trust most for Irish energy statistics?', a: ['A Reddit thread', 'SEAI\'s published report', 'A company blog selling heat pumps'], c: 1, why: 'The body that measured it and shows its method.' },
  { m: 'M6', q: '"Mam" rings from a new number asking for money fast. You…', a: ['Send it, it\'s her voice', 'Hang up and ring her usual number', 'Send half'], c: 1, why: 'Voices can be cloned. Ring the number you already have.' },
  { m: 'M7', q: 'A hiring AI learns from 10 years of a company\'s past hires. The risk?', a: ['It copies old unfairness', 'It gets bored', 'None, data is neutral'], c: 0, why: 'If past choices were biased, the model learns the bias.' },
  { m: 'M7', q: 'Your postcode can quietly stand in for your background. That\'s called a…', a: ['Prompt', 'Proxy', 'Pixel'], c: 1, why: 'A proxy is data that secretly stands in for something else.' },
  { m: 'M8', q: 'Why does AI have an energy cost?', a: ['It doesn\'t', 'It runs on computers in data centres that need power', 'Only images use energy'], c: 1, why: 'Every answer is computed somewhere, on hardware that needs electricity and cooling.' },
  { m: 'M9', q: 'Your AI-built app has a bug. The best fix prompt is…', a: ['"Fix it"', '"The Save button doesn\'t keep my list after I refresh. Store it on the device."', '"Make it better"'], c: 1, why: 'Say what happens, what should happen, and how.' },
  { m: 'M10', q: 'Using AI in Leaving Cert coursework without saying so counts as…', a: ['Fine if it\'s small', 'Plagiarism', 'Research'], c: 1, why: 'AI use must be agreed and referenced. Hidden use is treated as plagiarism.' },
]
const SECS = 15
const shuffle = <T,>(a: T[]) => a.map((x) => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1])

export default function Boss() {
  const won = useStore((s) => !!s.done['boss:win'])
  const [run, setRun] = useState(0)
  const order = useMemo(() => shuffle(QS).map((x) => { const idx = shuffle(x.a.map((_, k) => k)); return { ...x, a: idx.map((k) => x.a[k]), c: idx.indexOf(x.c) } }), [run]) // eslint-disable-line
  const [stage, setStage] = useState<'intro' | 'fight' | 'win' | 'lose'>('intro')
  const [i, setI] = useState(0)
  const [hp, setHp] = useState(100)
  const [hearts, setHearts] = useState(3)
  const [combo, setCombo] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const [t, setT] = useState(SECS)
  const [hit, setHit] = useState<'boss' | 'spark' | null>(null)
  const [relaxed, setRelaxed] = useState(false)
  const q = order[i]

  useEffect(() => {
    if (stage !== 'fight' || pick !== null || relaxed) return
    if (t <= 0) { answer(-1); return }
    const id = setTimeout(() => setT((x) => x - 1), 1000)
    return () => clearTimeout(id)
  }, [t, stage, pick]) // eslint-disable-line

  function answer(k: number) {
    if (pick !== null) return
    setPick(k)
    if (k === q.c) {
      const dmg = 10 + Math.min(combo, 3) * 5
      setCombo((c) => c + 1)
      setHit('boss')
      setHp((h) => Math.max(0, h - dmg))
    } else {
      setCombo(0)
      setHit('spark')
      setHearts((h) => h - 1)
    }
    setTimeout(() => setHit(null), 500)
  }
  function nextQ() {
    if (hp <= 0) {
      setStage('win')
      if (!won) { complete('boss:win', 150, 'Final boss defeated'); award('boss', 'Boss Slayer') }
      return
    }
    if (hearts <= 0 || i === order.length - 1) { setStage(hp <= 0 ? 'win' : 'lose'); return }
    setI(i + 1); setPick(null); setT(SECS)
  }
  function start() {
    setRun((r) => r + 1); setStage('fight'); setI(0); setHp(100); setHearts(3); setCombo(0); setPick(null); setT(SECS)
  }

  return (
    <>
      <PageHead kicker="Final challenge · all 11 modules" title={<>The final <em className="goldtext">boss</em></>}>
        <p style={{ maxWidth: 620, fontSize: 18 }}>Twelve questions, one from every corner of the course. {SECS} seconds each. Three hearts. Right answers in a row hit harder. {won ? 'You have already beaten it. Go for a flawless run.' : 'Beat it to earn the Boss Slayer medal and 150 XP.'}</p>
      </PageHead>
      <section className="wrap section">
        <div className="card navy on-navy grain" style={{ padding: 'clamp(18px, 4vw, 36px)', overflow: 'hidden', position: 'relative' }}>
          <div className="grid g2" style={{ alignItems: 'center', gap: 20 }}>
            <div className="row" style={{ flexWrap: 'nowrap', gap: 12, justifyContent: 'center' }}>
              <div style={{ animation: hit === 'spark' ? 'shake .4s' : undefined }}><Robot size={110} mood={stage === 'lose' ? 'think' : hit === 'boss' ? 'wow' : 'happy'} /></div>
              <div>
                <b>Spark</b>
                <div style={{ fontSize: 24, letterSpacing: 4 }} aria-label={`${hearts} hearts left`}>{[0, 1, 2].map((h) => <span key={h} style={{ opacity: h < hearts ? 1 : 0.2, transition: 'opacity .3s' }}>♥</span>)}</div>
                {combo >= 2 && <span className="pill" style={{ background: '#d8f65a', color: '#15121f', animation: 'pop2 .3s both' }}>Combo x{combo}</span>}
              </div>
            </div>
            <div className="row" style={{ flexWrap: 'nowrap', gap: 12, justifyContent: 'center' }}>
              <div style={{ minWidth: 0, flex: 1, maxWidth: 220 }}>
                <b>The Deepfake</b>
                <div style={{ height: 14, borderRadius: 99, background: 'rgba(255,255,255,.15)', overflow: 'hidden', marginTop: 6 }}>
                  <div style={{ height: '100%', width: `${hp}%`, background: hp > 40 ? 'linear-gradient(90deg,#ff6b6b,#ff8ac2)' : '#ff6b6b', transition: 'width .5s cubic-bezier(.2,.8,.2,1)' }} />
                </div>
                <span className="tiny">{hp} HP</span>
              </div>
              <Deepfake hit={hit === 'boss'} down={stage === 'win'} />
            </div>
          </div>

          {stage === 'intro' && (
            <div style={{ textAlign: 'center', marginTop: 24 }}>
              <p style={{ fontSize: 18 }}>The Deepfake twists facts, clones voices and hides bias. Only someone who finished the course can beat it.</p>
              <label className="row" style={{ gap: 10, justifyContent: 'center', margin: '0 0 14px', cursor: 'pointer' }}>
                <input type="checkbox" checked={relaxed} onChange={(e) => setRelaxed(e.target.checked)} style={{ width: 22, height: 22, minHeight: 0, accentColor: '#d8f65a' }} />
                Relaxed mode: no timer
              </label>
              <button className="btn-gold" onClick={start}>Start the fight</button>
            </div>
          )}

          {stage === 'fight' && (
            <div key={i} style={{ marginTop: 22, animation: 'rise .4s ease both' }}>
              <div className="row spread small"><span>Question {i + 1} of {order.length} · {q.m}</span><span aria-live="polite">{relaxed ? 'Relaxed mode' : pick === null ? `${t}s` : ''}</span></div>
              <div style={{ height: 6, borderRadius: 99, background: 'rgba(255,255,255,.15)', overflow: 'hidden', margin: '6px 0 14px' }}>
                <div style={{ height: '100%', width: `${relaxed ? 100 : (t / SECS) * 100}%`, background: t <= 5 ? '#ff6b6b' : '#d8f65a', transition: 'width 1s linear' }} />
              </div>
              <p style={{ fontSize: 'clamp(18px, 2.4vw, 22px)', fontWeight: 700 }}>{q.q}</p>
              <div style={{ display: 'grid', gap: 8 }}>
                {q.a.map((a, k) => (
                  <button key={k} className={`choice ${pick === null ? '' : k === q.c ? 'right' : pick === k ? 'wrong' : ''}`} disabled={pick !== null} onClick={() => answer(k)} style={{ display: 'block', width: '100%', textAlign: 'left' }}>{a}</button>
                ))}
              </div>
              {pick !== null && (
                <div className="row spread" style={{ marginTop: 12 }}>
                  <span className="small">{pick === q.c ? 'Hit! ' : pick === -1 ? 'Too slow. ' : 'Ouch. '}{q.why}</span>
                  <button className="btn-gold btn-sm" onClick={nextQ}>{hp <= 0 ? 'Finish it →' : hearts <= 0 ? 'See result' : 'Next →'}</button>
                </div>
              )}
            </div>
          )}

          {(stage === 'win' || stage === 'lose') && (
            <div style={{ textAlign: 'center', marginTop: 24, animation: 'pop2 .4s both' }}>
              <h2 style={{ margin: 0 }}>{stage === 'win' ? <>Boss <em className="goldtext">defeated</em></> : 'The Deepfake wins this time'}</h2>
              <p style={{ fontSize: 18 }}>{stage === 'win' ? `${hearts} of 3 hearts left.${hearts === 3 ? ' Flawless!' : ''}` : 'Revisit the modules behind the questions you missed, then come back.'}</p>
              <div className="row" style={{ justifyContent: 'center' }}>
                <button className="btn-gold" onClick={start}>{stage === 'win' ? 'Play again' : 'Try again'}</button>
                <a className="btn btn-ghost" href="#portfolio" style={{ color: 'var(--cream)' }}>To my portfolio</a>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

function Deepfake({ hit, down }: { hit: boolean; down: boolean }) {
  return (
    <svg width="110" height="110" viewBox="0 0 110 110" aria-label="The Deepfake" style={{ animation: hit ? 'shake .4s' : down ? undefined : 'floaty 3s ease-in-out infinite', opacity: down ? 0.25 : 1, transition: 'opacity .6s', filter: hit ? 'brightness(1.8)' : undefined, flex: 'none' }}>
      <defs><linearGradient id="dfg" x1="0" x2="1"><stop offset="0" stopColor="#ff6fb5" /><stop offset="1" stopColor="#7b3fe4" /></linearGradient></defs>
      <path d="M55 8c24 0 40 17 40 42 0 28-18 52-40 52S15 78 15 50C15 25 31 8 55 8z" fill="url(#dfg)" />
      <path d="M55 8c-24 0-40 17-40 42 0 28 18 52 40 52z" fill="#15121f" opacity=".35" />
      <circle cx="40" cy="48" r="8" fill="#fff" /><circle cx="70" cy="48" r="8" fill="#d8f65a" />
      <circle cx="41" cy="49" r="3.5" fill="#15121f" /><rect x="66" y="45" width="8" height="8" fill="#15121f" />
      <path d="M38 74q17 10 34 0" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeDasharray="6 4" />
      {[20, 34, 88].map((x, k) => <rect key={k} x={x} y={28 + k * 22} width={k === 2 ? 10 : 14} height="4" fill="#d8f65a" opacity=".8" />)}
    </svg>
  )
}
