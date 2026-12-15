import { Badges, BadgeIcon, Mascot } from '../components/ui'
import { MODULES, PULSE } from '../data/content'
import { level, today, useStore } from '../store'

export type Activity = { id: string; route: string; title: string; blurb: string; colour: string; ink: string; icon: string; progress: number; tag: string }

export function useActivities(): Activity[] {
  const s = useStore((x) => x)
  const gymDone = Object.keys(s.done).filter((k) => k.startsWith('gym:')).length
  const launchDone = Object.keys(s.done).filter((k) => k.startsWith('launch:')).length
  const brainDone = Object.keys(s.done).filter((k) => k.startsWith('brain:')).length
  const bizDone = Object.keys(s.done).filter((k) => k.startsWith('biz:')).length
  const aor = s.aiOrReal.day === today() ? Object.keys(s.aiOrReal.answers).length : 0
  return [
    { id: 'launch', route: 'launch', title: 'Launch: AI Unleashed', blurb: 'The five workshop skills in one go. Earn your Workshop Passport.', colour: '#6b3fd1', ink: '#fff', icon: 'founder', progress: Math.min(1, launchDone / 7), tag: 'Module 0' },
    { id: 'brain', route: 'build-a-brain', title: 'Build a Brain', blurb: 'Train your own AI in under a minute, then try to trick it.', colour: '#d8f65a', ink: '#22310a', icon: 'brain', progress: Math.min(1, brainDone / 3), tag: 'Module 2' },
    { id: 'gym', route: 'prompt-gym', title: 'Prompt Gym', blurb: 'Write a prompt, get coached on the four parts, level up.', colour: '#2a1552', ink: '#fff', icon: 'prompting', progress: Math.min(1, gymDone / 4), tag: 'Module 4' },
    { id: 'aor', route: 'ai-or-real', title: 'AI or Real?', blurb: "Today's challenge: can you tell a human from a machine?", colour: '#f2a4c9', ink: '#3a0d24', icon: 'spotter', progress: Math.min(1, aor / 5), tag: 'Daily' },
    { id: 'biz', route: 'business', title: 'Launch a €200 business', blurb: 'Idea, budget, brand, website prompt and a 60-second pitch.', colour: '#ffb86b', ink: '#3a1d00', icon: 'founder', progress: Math.min(1, bizDone / 5), tag: 'Project' },
  ]
}

export default function StudentHome() {
  const name = useStore((s) => s.name)
  const xp = useStore((s) => s.xp)
  const streak = useStore((s) => s.streakDays.length)
  const badges = useStore((s) => s.badges.length)
  const acts = useActivities()
  const next = acts.find((a) => a.progress < 1) ?? acts[0]
  const { lvl, into, need } = level(xp)
  const hour = new Date().getHours()
  const hi = hour < 12 ? 'Maidin mhaith' : hour < 18 ? 'Dia duit' : 'Tráthnóna maith'

  return (
    <>
      <section className="band lilac">
        <div className="wrap grid g2" style={{ alignItems: 'center' }}>
          <div>
            <p className="muted" style={{ fontWeight: 600 }}>{hi}, {name || 'there'}!</p>
            <h1>
              Level {lvl}: <span className="hl">{lvl < 2 ? 'Curious Mind' : lvl < 4 ? 'AI Explorer' : lvl < 6 ? 'AI Builder' : 'AI Unleashed'}</span>
            </h1>
            <div className="bar purple" style={{ maxWidth: 420, height: 14 }}>
              <i style={{ width: `${(into / need) * 100}%` }} />
            </div>
            <p className="small muted" style={{ marginTop: 6 }}>
              {need - into} XP to level {lvl + 1}
            </p>
            <div className="row" style={{ marginTop: 16, gap: 24 }}>
              <Stat n={xp} label="XP" />
              <Stat n={badges} label="badges" />
              <Stat n={streak} label={streak === 1 ? 'day active' : 'days active'} />
            </div>
          </div>
          <a href={`#${next.route}`} className="card" style={{ background: next.colour, color: next.ink, textDecoration: 'none', display: 'grid', gridTemplateColumns: '1fr auto', gap: 16, alignItems: 'center' }}>
            <div>
              <p className="small" style={{ fontWeight: 600, opacity: 0.8 }}>{next.progress > 0 ? 'Pick up where you left off' : 'Up next'}</p>
              <h2 style={{ marginBottom: 8 }}>{next.title}</h2>
              <p style={{ opacity: 0.9 }}>{next.blurb}</p>
              <span className="btn btn-lime" style={{ background: next.ink === '#fff' ? 'var(--lime)' : '#22113f', color: next.ink === '#fff' ? 'var(--lime-ink)' : '#fff' }}>
                {next.progress > 0 ? 'Continue' : 'Start'} →
              </span>
            </div>
            <Mascot size={120} className="float hide-sm" />
          </a>
        </div>
      </section>

      <section className="wrap" style={{ marginTop: 32 }}>
        <h2>Your playground</h2>
        <div className="grid g3">
          {acts.map((a) => (
            <a key={a.id} href={`#${a.route}`} className="card" style={{ background: a.colour, color: a.ink, textDecoration: 'none', display: 'flex', flexDirection: 'column', gap: 10, minHeight: 210 }}>
              <div className="row spread">
                <span className="pill" style={{ background: 'rgba(255,255,255,.25)', color: a.ink }}>{a.tag}</span>
                <BadgeIcon id={a.icon} size={30} />
              </div>
              <h3 className="marker" style={{ fontSize: 26, fontWeight: 400 }}>{a.title}</h3>
              <p style={{ opacity: 0.9, flex: 1 }}>{a.blurb}</p>
              <div className="bar" style={{ background: 'rgba(255,255,255,.3)' }}>
                <i style={{ width: `${a.progress * 100}%`, background: a.ink === '#fff' ? 'var(--lime)' : '#22113f' }} />
              </div>
            </a>
          ))}
          <a href="#pulse" className="card" style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', gap: 10, border: '3px dashed var(--purple)', boxShadow: 'none' }}>
            <div className="row spread">
              <span className="pill purple">AI Pulse · {PULSE.month}</span>
              <span className="pill lime">New</span>
            </div>
            <h3 className="marker" style={{ fontSize: 26, fontWeight: 400 }}>{PULSE.title}</h3>
            <p className="muted" style={{ flex: 1 }}>What changed in AI this month, what it means for you, and a 3-question quiz.</p>
            <span className="small" style={{ fontWeight: 600, color: 'var(--purple)' }}>Read the drop →</span>
          </a>
        </div>
      </section>

      <section className="wrap" style={{ marginTop: 40 }}>
        <div className="grid g2" style={{ alignItems: 'start' }}>
          <div className="card">
            <div className="row spread">
              <h2>Badges</h2>
              <span className="pill">{badges} of 8</span>
            </div>
            <p className="small muted">The first five match the skills from the AI Unleashed workshop.</p>
            <Badges />
          </div>
          <div className="card">
            <div className="row spread">
              <h2>The Fundamentals</h2>
              <span className="pill">11 modules</span>
            </div>
            <p className="small muted">Ideas about AI that won't go out of date. Four are playable in this prototype.</p>
            <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 6 }}>
              {MODULES.map((m) => (
                <li key={m.n}>
                  {m.route ? (
                    <a href={`#${m.route}`} className="row" style={{ textDecoration: 'none', padding: '8px 10px', borderRadius: 12, background: 'var(--panel2)', flexWrap: 'nowrap' }}>
                      <b style={{ width: 28, color: 'var(--purple)' }}>{m.n}</b>
                      <span style={{ flex: 1 }}>
                        <b>{m.title}</b> <span className="small muted">· {m.activity}</span>
                      </span>
                      <span className="pill lime">Play</span>
                    </a>
                  ) : (
                    <div className="row muted" style={{ padding: '8px 10px', flexWrap: 'nowrap' }}>
                      <b style={{ width: 28 }}>{m.n}</b>
                      <span style={{ flex: 1 }}>{m.title} <span className="small">· {m.activity}</span></span>
                      <span className="pill">Pilot</span>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </>
  )
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <div>
      <div className="marker" style={{ fontSize: 34, lineHeight: 1, color: 'var(--purple-deep)' }}>{n}</div>
      <div className="small muted">{label}</div>
    </div>
  )
}
