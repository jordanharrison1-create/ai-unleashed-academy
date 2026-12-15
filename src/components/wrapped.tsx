import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { SKILLS } from '../data/content'
import { level, useStore } from '../store'
import { labsFor, skillScores } from '../views/StudentHome'
import { Robot } from './scenes'

/** "Wrapped"-style story of a student's course, built only from their own saved progress. */
export function WrappedButton() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button className="btn-gold" onClick={() => setOpen(true)}>▶ Play my AI Unleashed Wrapped</button>
      {open && createPortal(<Wrapped close={() => setOpen(false)} />, document.body)}
    </>
  )
}

const BGS = [
  'linear-gradient(160deg, #2a1d52, #7b3fe4)',
  'linear-gradient(160deg, #d8f65a, #9fe870)',
  'linear-gradient(160deg, #7b3fe4, #ff8ac2)',
  'linear-gradient(160deg, #15121f, #3b2a7a)',
  'linear-gradient(160deg, #a8dadc, #cdb9f7)',
  'linear-gradient(160deg, #ffb86b, #ff6fb5)',
  'linear-gradient(160deg, #2a1d52, #15121f)',
]

function Wrapped({ close }: { close: () => void }) {
  const s = useStore((x) => x)
  const labs = labsFor(s)
  const doneLabs = labs.filter((l) => l.progress >= 1)
  const sc = skillScores(s)
  const top = SKILLS.reduce((a, b) => (sc[b.id] > sc[a.id] ? b : a), SKILLS[0])
  const { lvl } = level(s.xp)
  const conf = s.confidence?.start && s.confidence?.end ? (() => {
    const a = s.confidence.start.reduce((x, y) => x + y, 0) / s.confidence.start.length
    const b = s.confidence.end.reduce((x, y) => x + y, 0) / s.confidence.end.length
    return Math.round(((b - a) / a) * 100)
  })() : null
  const name = s.name || 'You'
  const slides: { kicker: string; big: string; line: string; dark: boolean }[] = [
    { kicker: 'AI Unleashed Academy', big: `${name}, wrapped`, line: 'Your course, in seven slides. Tap to skip ahead.', dark: true },
    { kicker: 'You earned', big: `${s.xp.toLocaleString('en-IE')} XP`, line: `That's level ${lvl}. Every lab, quest and recall question counted.`, dark: false },
    { kicker: 'Hands-on labs finished', big: `${doneLabs.length} of ${labs.length}`, line: doneLabs.length ? `Including ${doneLabs.slice(0, 2).map((l) => l.title).join(' and ')}.` : 'Your first lab is waiting. Start with Launch.', dark: true },
    { kicker: 'Your strongest skill', big: top.name, line: sc[top.id] > 0 ? `${Math.round(sc[top.id] * 100)}% of the way to mastery in ${top.short.toLowerCase()}.` : 'Every lab builds one of the five workshop skills. Which will be yours?', dark: true },
    { kicker: 'Days you showed up', big: `${s.streakDays.length}`, line: `${s.badges.length} medals and ${Object.keys(s.reflections).length} reflections in your portfolio.`, dark: false },
    conf !== null
      ? { kicker: 'Your confidence with AI', big: `${conf >= 0 ? '+' : ''}${conf}%`, line: 'From your first check-in to your last. That growth is yours.', dark: true }
      : { kicker: 'Coming up', big: 'Final check-in', line: 'Finish six labs and do the end-of-course check-in to see how far you came.', dark: true },
    { kicker: 'One last thing', big: 'Use it well.', line: 'Check the facts, credit your sources, keep humans in charge. See you at the Expo.', dark: true },
  ]
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (paused) return
    const t = setTimeout(() => (i < slides.length - 1 ? setI(i + 1) : undefined), 4200)
    return () => clearTimeout(t)
  }, [i, paused, slides.length])
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') setI((x) => Math.min(x + 1, slides.length - 1))
      if (e.key === 'ArrowLeft') setI((x) => Math.max(x - 1, 0))
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [close, slides.length])
  const sl = slides[i]
  const ink = sl.dark ? '#f4efff' : '#15121f'
  return (
    <div className="panel-back" style={{ justifyContent: 'center', alignItems: 'center' }} onClick={close} role="presentation">
      <div role="dialog" aria-modal="true" aria-label="Your AI Unleashed Wrapped" onClick={(e) => e.stopPropagation()}
        style={{ width: 'min(400px, 94vw)', height: 'min(700px, 90vh)', borderRadius: 28, background: BGS[i % BGS.length], color: ink, position: 'relative', overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,.45)', transition: 'background .6s' }}>
        <div style={{ display: 'flex', gap: 4, padding: '14px 14px 0' }}>
          {slides.map((_, j) => (
            <div key={j} style={{ flex: 1, height: 4, borderRadius: 99, background: sl.dark ? 'rgba(255,255,255,.25)' : 'rgba(21,18,31,.2)', overflow: 'hidden' }}>
              <div key={`${j}-${i}`} style={{ height: '100%', background: ink, width: j < i ? '100%' : j > i ? '0%' : undefined, animation: j === i && !paused ? 'storybar 4.2s linear both' : undefined }} />
            </div>
          ))}
        </div>
        <button className="btn-sm" onClick={close} aria-label="Close" style={{ position: 'absolute', top: 26, right: 14, background: 'rgba(0,0,0,.25)', color: '#fff', minHeight: 32, width: 32, padding: 0 }}>✕</button>
        <button onClick={() => (i < slides.length - 1 ? setI(i + 1) : setPaused(true))} aria-label="Next slide"
          style={{ all: 'unset', cursor: 'pointer', position: 'absolute', inset: '50px 0 70px 0', display: 'grid', alignContent: 'center', padding: '0 28px' }}>
          <div key={i} style={{ animation: 'rise .6s cubic-bezier(.2,.8,.2,1) both' }}>
            <div style={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.08em', fontSize: 13, opacity: 0.8 }}>{sl.kicker}</div>
            <div style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase', fontSize: 'clamp(40px, 11vw, 58px)', lineHeight: 1, margin: '12px 0 16px', overflowWrap: 'anywhere' }}>{sl.big}</div>
            <div style={{ fontSize: 18, lineHeight: 1.4 }}>{sl.line}</div>
          </div>
        </button>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', padding: '0 14px 14px' }}>
          <button className="btn-sm" onClick={() => setPaused((p) => !p)} style={{ background: 'rgba(0,0,0,.25)', color: '#fff' }}>{paused ? 'Play' : 'Pause'}</button>
          <div style={{ pointerEvents: 'none' }}><Robot size={86} mood={i === slides.length - 1 ? 'happy' : 'wow'} /></div>
        </div>
      </div>
    </div>
  )
}
