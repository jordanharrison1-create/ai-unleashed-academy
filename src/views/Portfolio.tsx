import { useState } from 'react'
import { Icon, Medals, PageHead, Reveal } from '../components/ui'
import { Robot } from '../components/scenes'
import { rank, SparkStudio } from '../components/game'
import { Certificate } from '../components/certificate'
import { ConfidenceCheck } from '../components/confidence'
import { WrappedButton } from '../components/wrapped'
import { ALL_BADGES } from '../data/content'
import { level, streak, useStore } from '../store'
import { LogoMark } from './Business'
import { Radar, labsFor, skillScores } from './StudentHome'
import { declaration, reference } from './AiLog'

const REFLECT_TITLES: Record<string, string> = {
  brain: 'Build a Brain', lm: 'Be the Language Model', gym: 'Prompt Gym', hunt: 'Hallucination Hunt', bias: 'Bias Detective', log: 'Using AI honestly', launch: 'Launch', biz: '€200 business', aor: 'AI or Real?', what: 'What AI really is', future: 'My future with AI', career: 'My 2035 career card', build: 'App Studio',
}

export default function Portfolio() {
  const s = useStore((x) => x)
  const { lvl } = level(s.xp)
  const labs = labsFor(s)
  const refl = Object.entries(s.reflections ?? {})
  const log = s.aiLog ?? []
  const b = s.business
  const [msg, setMsg] = useState('')
  const print = () => {
    try {
      window.print()
    } catch {
      setMsg('Printing is blocked in this preview. It works once the portal is hosted.')
    }
  }
  return (
    <>
      <PageHead kicker="Your TY portfolio" title={<>{s.name || 'My'}'s <em className="goldtext">AI portfolio</em></>} aside={<Robot size={150} />}>
        <p style={{ maxWidth: 620, fontSize: 18 }}>Everything you've made, learned and reflected on, in one place. Ready for your TY portfolio, your end-of-year interview, or showing at home.</p>
        <div className="row no-print" style={{ marginTop: 18 }}>
          <button className="btn-gold" onClick={print}>
            <Icon id="build" size={18} /> Print or save as PDF
          </button>
          {msg && <span className="small muted">{msg}</span>}
        </div>
      </PageHead>

      <section className="wrap section stack" style={{ display: 'grid', gap: 20 }}>
        <div className="grid g4">
          {[
            ['Rank', rank(lvl), `Level ${lvl}`],
            ['XP earned', s.xp.toLocaleString('en-IE'), 'across all labs'],
            ['Labs completed', `${labs.filter((l) => l.progress >= 1).length} of ${labs.length}`, 'hands-on AI labs'],
            ['Medals', `${s.badges.length} of ${ALL_BADGES.length}`, `${streak(s.streakDays)} school-day streak`],
          ].map(([h, v, t], i) => (
            <Reveal key={h} delay={i * 60} className={`card ${['lime', 'sky', 'peach', 'lav'][i]}`}>
              <div className="tiny" style={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.06em' }}>{h}</div>
              <div className="serif" style={{ fontSize: 30, marginTop: 6, lineHeight: 1.05 }}>{v}</div>
              <div className="tiny muted" style={{ marginTop: 4 }}>{t}</div>
            </Reveal>
          ))}
        </div>

        <div className="grid g2" style={{ alignItems: 'start' }}>
          <Reveal className="card">
            <div className="label">Skills</div>
            <h2 style={{ marginTop: 8 }}>The five workshop skills</h2>
            <Radar scores={skillScores(s)} />
          </Reveal>
          <Reveal delay={100} className="card">
            <div className="label">Medals</div>
            <h2 style={{ marginTop: 8 }}>Earned so far</h2>
            <Medals />
          </Reveal>
        </div>

        {labs.filter((l) => l.progress >= 1).length >= 6 && (
          <div className="no-print">
            <ConfidenceCheck phase="end" />
          </div>
        )}

        <Reveal className="card navy on-navy grain no-print" style={{ textAlign: 'center', padding: 'clamp(22px, 4vw, 36px)' }}>
          <div className="label" style={{ justifyContent: 'center' }}>Your course, wrapped</div>
          <h2 style={{ margin: '10px 0 14px' }}>Seven slides about <em className="goldtext">you</em></h2>
          <WrappedButton />
        </Reveal>

        <div className="cert-host">
          <Reveal className="card cert-card">
            <div className="label no-print">Your certificate</div>
            <h2 className="no-print" style={{ marginTop: 8 }}>AI Fundamentals</h2>
            <Certificate />
          </Reveal>
        </div>

        <Reveal className="card no-print">
          <div className="label">Spark Studio</div>
          <h2 style={{ marginTop: 8 }}>Dress up your guide</h2>
          <SparkStudio />
        </Reveal>

        <Reveal className="card">
          <div className="label">Reflections</div>
          <h2 style={{ marginTop: 8 }}>In my own words</h2>
          {!refl.length && <p className="muted">No reflections yet. Every lab ends with one, and each is worth 30 XP.</p>}
          <div className="grid g2" style={{ marginTop: 8 }}>
            {refl.map(([k, t]) => (
              <div key={k} className="note" style={{ transform: 'rotate(-.6deg)', fontSize: 20 }}>
                <b style={{ fontFamily: 'var(--sans)', fontSize: 13, textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--purple)' }}>{REFLECT_TITLES[k] ?? k}</b>
                <br />
                {t}
              </div>
            ))}
          </div>
        </Reveal>

        <div className="grid g2" style={{ alignItems: 'start' }}>
          <Reveal className="card">
            <div className="label">Project</div>
            <h2 style={{ marginTop: 8 }}>My €200 business</h2>
            {b.name ? (
              <div className="row" style={{ gap: 18, flexWrap: 'nowrap', alignItems: 'center' }}>
                <LogoMark b={b} size={90} />
                <div>
                  <h3 style={{ margin: 0 }}>{b.name}</h3>
                  {b.tagline && <p className="muted" style={{ margin: '4px 0 0' }}>{b.tagline}</p>}
                  {b.idea && <p className="small" style={{ margin: '8px 0 0' }}>{b.idea}</p>}
                </div>
              </div>
            ) : (
              <p className="muted">
                Not started yet. <a href="#business">Launch your business</a>.
              </p>
            )}
          </Reveal>
          <Reveal delay={100} className="card navy on-navy">
            <div className="label">AI use</div>
            <h2 style={{ marginTop: 8, color: '#fff' }}>How I used AI</h2>
            <p style={{ fontSize: 15.5 }}>{declaration(log, s.name)}</p>
            {log.slice(0, 4).map((e) => (
              <p key={e.id} className="tiny muted" style={{ margin: '6px 0 0' }}>
                {reference(e).full}
              </p>
            ))}
            {!log.length && (
              <a href="#ai-log" className="small" style={{ color: 'var(--lime)', fontWeight: 800 }}>
                Start an AI Use Log →
              </a>
            )}
          </Reveal>
        </div>
      </section>
    </>
  )
}
