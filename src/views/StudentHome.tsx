import { seenNudge } from '../api/sync'
import { CountUp, Icon, Medals, NeuralField, Reveal, Ring, Tilt } from '../components/ui'
import { MODULES, PULSE, SKILLS, ALL_BADGES } from '../data/content'
import { level, setState, streak, today, useStore, xpToday, type State } from '../store'
import { ClassQuest, DailyQuests, EventBanner, League, Tour, rank } from '../components/game'
import { LabScene, Robot, type SceneKind } from '../components/scenes'
import { DailyRecall } from '../components/recall'
import { ConfidenceCheck } from '../components/confidence'

export type Lab = { id: string; route: string; title: string; blurb: string; icon: string; progress: number; tag: string; mins: number }

const count = (s: State, p: string) => Object.keys(s.done).filter((k) => k.startsWith(p)).length

export function labsFor(s: State): Lab[] {
  const aor = s.aiOrReal.day === today() ? Object.keys(s.aiOrReal.answers).length : 0
  return [
    { id: 'launch', route: 'launch', title: 'Launch: AI Unleashed', blurb: 'The five workshop skills in one go. Earn your Workshop Passport.', icon: 'spark', progress: Math.min(1, count(s, 'launch:') / 8), tag: 'Module 0', mins: 40 },
    { id: 'whatis', route: 'what-is-ai', title: 'AI Uncovered', blurb: 'Spot the AI in your day, beat a rule-based scam filter, bust the myths.', icon: 'spotter', progress: Math.min(1, ['what:day', 'what:rules', 'what:myths'].filter((k) => s.done[k]).length / 3), tag: 'Module 1', mins: 40 },
    { id: 'brain', route: 'build-a-brain', title: 'Build a Brain', blurb: 'Train your own AI in under a minute, then try to break it.', icon: 'brain', progress: Math.min(1, count(s, 'brain:') / 3), tag: 'Module 2', mins: 40 },
    { id: 'lm', route: 'language-model', title: 'Be the Language Model', blurb: 'Predict the next word like a chatbot. Then build one.', icon: 'oracle', progress: Math.min(1, count(s, 'lm:') / 4), tag: 'Module 3', mins: 40 },
    { id: 'gym', route: 'prompt-gym', title: 'Prompt Gym', blurb: 'Write a prompt, get coached on the four parts, level up.', icon: 'prompting', progress: Math.min(1, count(s, 'gym:') / 4), tag: 'Module 4', mins: 40 },
    { id: 'hunt', route: 'hallucination-hunt', title: 'Hallucination Hunt', blurb: 'Find the lies hiding in a confident AI answer.', icon: 'hunter', progress: Math.min(1, count(s, 'hunt:') / 3), tag: 'Module 5', mins: 40 },
    { id: 'bias', route: 'bias-detective', title: 'Bias Detective', blurb: 'A hiring robot is being unfair. Find out why, then fix it.', icon: 'hunter', progress: Math.min(1, ['bias:spot', 'bias:proxy', 'bias:fair'].filter((k) => s.done[k]).length / 3), tag: 'Module 7', mins: 40 },
    { id: 'future', route: 'future-me', title: 'Future Me', blurb: 'The energy cost of your AI habit, which tasks stay human, and a job for 2035.', icon: 'bolt', progress: Math.min(1, ['future:energy', 'future:jobs', 'reflect:career'].filter((k) => s.done[k]).length / 3), tag: 'Module 8', mins: 40 },
    { id: 'build', route: 'build-with-ai', title: 'App Studio', blurb: 'Plan a mini-app, write the prompt that builds it, then fix the bugs.', icon: 'build', progress: Math.min(1, ['build:spec', 'build:app', 'build:fix'].filter((k) => s.done[k]).length / 3), tag: 'Module 9', mins: 80 },
    { id: 'log', route: 'ai-log', title: 'The AI Use Log', blurb: 'The coursework rules, the judgement calls, and a log that writes your references.', icon: 'factcheck', progress: Math.min(1, ['log:learn', 'log:decide', 'log:entry'].filter((k) => s.done[k]).length / 3), tag: 'Module 10', mins: 40 },
    { id: 'aor', route: 'ai-or-real', title: 'AI or Real?', blurb: "Today's five rounds: can you tell a human from a machine?", icon: 'spotter', progress: Math.min(1, aor / 5), tag: 'Daily', mins: 5 },
    { id: 'biz', route: 'business', title: 'Launch a €200 business', blurb: 'Idea, real customer tests, budget, brand, website prompt and a 60-second pitch.', icon: 'founder', progress: Math.min(1, count(s, 'biz:') / 6), tag: 'Project', mins: 0 },
  ]
}

export function skillScores(s: State) {
  const d = (k: string) => (s.done[k] ? 1 : 0)
  return {
    prompting: Math.min(1, (d('launch:prompt') * 2 + count(s, 'gym:') * 2 + d('biz:site')) / 8),
    research: Math.min(1, (d('launch:research') * 2 + count(s, 'hunt:') * 2 + d('lm:mars')) / 7),
    build: Math.min(1, (d('launch:build') * 2 + d('biz:site') * 2 + count(s, 'brain:') + count(s, 'lm:') + count(s, 'build:') * 2) / 10),
    image: Math.min(1, (d('launch:image') * 2 + d('biz:brand') * 2 + count(s, 'aor:') * 0.5) / 6),
    factcheck: Math.min(1, (d('launch:factcheck') * 2 + count(s, 'hunt:') * 2 + count(s, 'aor:') * 0.5) / 8),
  } as Record<string, number>
}

export function Radar({ scores, size = 280, labels = true }: { scores: Record<string, number>; size?: number; labels?: boolean }) {
  const c = size / 2, R = size / 2 - (labels ? 48 : 12)
  const pt = (i: number, r: number) => [c + Math.sin((i / 5) * 2 * Math.PI) * r, c - Math.cos((i / 5) * 2 * Math.PI) * r]
  const poly = (f: (i: number) => number) => SKILLS.map((_, i) => pt(i, R * f(i)).join(',')).join(' ')
  return (
    <svg viewBox={`0 0 ${size} ${size}`} style={{ width: '100%', maxWidth: size, display: 'block', margin: '0 auto', overflow: 'visible' }} role="img" aria-label="Skill profile across the five workshop skills">
      {[0.25, 0.5, 0.75, 1].map((k) => (
        <polygon key={k} points={poly(() => k)} fill="none" stroke="var(--line)" strokeWidth="1" />
      ))}
      {SKILLS.map((_, i) => {
        const [x, y] = pt(i, R)
        return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="var(--line)" />
      })}
      <polygon points={poly((i) => Math.max(0.06, scores[SKILLS[i].id] ?? 0))} fill="rgba(123,63,228,.28)" stroke="#7b3fe4" strokeWidth="2" strokeLinejoin="round" style={{ transition: 'all 1s' }}>
        <animate attributeName="opacity" from="0" to="1" dur=".9s" />
      </polygon>
      {SKILLS.map((sk, i) => {
        const [x, y] = pt(i, R * Math.max(0.06, scores[sk.id] ?? 0))
        return <circle key={sk.id} cx={x} cy={y} r="4" fill="#7b3fe4" />
      })}
      {labels &&
        SKILLS.map((sk, i) => {
          const [x, y] = pt(i, R + 26)
          return (
            <text key={sk.id} x={x} y={y + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor" fontFamily="Manrope, sans-serif">
              {sk.short.split(' ')[0]} {Math.round((scores[sk.id] ?? 0) * 100)}%
            </text>
          )
        })}
    </svg>
  )
}

export default function StudentHome() {
  const s = useStore((x) => x)
  const labs = labsFor(s)
  const next = labs.find((a) => a.progress < 1) ?? (s.done['boss:win']
    ? { id: 'expo', route: 'expo', title: 'The Expo wall', blurb: "Every lab done. See every team's pitch and invest your pretend €300.", icon: 'founder', progress: 0, tag: 'Project', mins: 20 }
    : { id: 'boss', route: 'boss', title: 'The final boss', blurb: 'Every lab done. Twelve timed questions from all 11 modules. Beat The Deepfake.', icon: 'boss', progress: 0, tag: 'Final challenge', mins: 10 })
  const { lvl, into, need } = level(s.xp)
  const hour = new Date().getHours()
  const hi = hour < 12 ? 'Maidin mhaith' : hour < 18 ? 'Dia duit' : 'Tráthnóna maith'
  const scores = skillScores(s)

  return (
    <>
      <section className="hero grain">
        <NeuralField density={0.9} />
        <div className="wrap" style={{ paddingBlock: 'clamp(36px, 6vw, 72px)' }}>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 440px), 1fr))', gap: 32, alignItems: 'center' }}>
            <div className="reveal">
              <div className="label">{hi}, {s.name || 'there'}</div>
              <div className="row" style={{ gap: 26, marginTop: 18, flexWrap: 'nowrap' }}>
                <Ring value={into / need} size={128} stroke={9} track="rgba(123,63,228,.2)">
                  <div>
                    <div className="tiny muted">Level</div>
                    <div className="serif goldtext" style={{ fontSize: 52, lineHeight: 0.9 }}>{lvl}</div>
                  </div>
                </Ring>
                <div>
                  <div className="tiny muted" style={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.08em' }}>Rank</div>
                  <h1 style={{ margin: '4px 0 0' }}>{rank(lvl)}</h1>
                  <p className="small muted" style={{ margin: '8px 0 0' }}>{need - into} XP to level {lvl + 1}: <b style={{ color: 'var(--ink)' }}>{rank(lvl + 1)}</b></p>
                </div>
              </div>
              <div className="home-stats" style={{ marginTop: 28 }}>
                {[
                  [s.xp, 'XP earned'],
                  [s.badges.length, 'medals'],
                  [streak(s.streakDays), 'day streak'],
                  [xpToday(s), 'XP today'],
                  [Object.keys(s.reflections ?? {}).length, 'reflections'],
                ].map(([n, l]) => (
                  <div key={l as string}>
                    <div className="serif" style={{ fontSize: 36, lineHeight: 1, color: 'var(--cream)' }}>
                      <CountUp to={n as number} />
                    </div>
                    <div className="tiny muted">{l}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ position: 'relative' }}>
            <div className="hide-sm" style={{ position: 'absolute', right: 26, top: -62, zIndex: 2 }} title={s.xp ? `${need - into} XP to ${rank(lvl + 1)}` : 'Start here!'}>
              <Robot size={62} />
            </div>
            <Tilt href={`#${next.route}`} className="reveal" style={{ borderRadius: 24, padding: 'clamp(22px, 3vw, 34px)', background: 'rgba(255,255,255,.8)', border: '2px solid var(--ink)', boxShadow: '6px 6px 0 var(--ink), 0 30px 60px -30px rgba(90,40,180,.6)', backdropFilter: 'blur(8px)', color: 'var(--ink)', animationDelay: '.15s' }}>
              <div className="row spread">
                <span className="pill line">{next.progress > 0 ? 'Continue where you left off' : 'Up next'}</span>
                <span className="tiny muted">{next.tag} · {next.mins ? `${next.mins} min` : '4 to 6 weeks'}</span>
              </div>
              <div className="row" style={{ marginTop: 22, gap: 18, flexWrap: 'nowrap', alignItems: 'flex-start' }}>
                <div style={{ width: 64, height: 64, borderRadius: 18, background: 'var(--goldgrad)', color: '#15121f', display: 'grid', placeItems: 'center', flex: 'none' }}>
                  <Icon id={next.icon} size={32} />
                </div>
                <div>
                  <h2 style={{ margin: 0 }}>{next.title}</h2>
                  <p className="muted" style={{ margin: '6px 0 0' }}>{next.blurb}</p>
                </div>
              </div>
              <div className="bar" style={{ marginTop: 22 }}>
                <i style={{ width: `${next.progress * 100}%` }} />
              </div>
              <div className="row spread" style={{ marginTop: 18 }}>
                <span className="small muted">{Math.round(next.progress * 100)}% complete</span>
                <span className="btn btn-gold btn-sm">
                  {next.progress > 0 ? 'Continue' : 'Start'} <Icon id="arrow" size={16} />
                </span>
              </div>
            </Tilt>
            </div>
          </div>
        </div>
      </section>

      <Tour />
      <section className="wrap" style={{ paddingTop: 28 }}>
        {s.nudge && (
          <div className="card lime row spread" role="status" style={{ marginBottom: 16, animation: 'pop2 .4s both' }}>
            <span className="row" style={{ gap: 12, flexWrap: 'nowrap' }}>
              <span style={{ fontSize: 24 }} aria-hidden="true">👋</span>
              <span><b>Your teacher sent you a nudge.</b> {s.nudge.text}</span>
            </span>
            <button className="btn-sm" onClick={() => { setState(() => ({ nudge: null })); void seenNudge() }}>Thanks</button>
          </div>
        )}
        <EventBanner />
      </section>
      <section className="wrap section" style={{ paddingBottom: 0, paddingTop: 28 }}>
        <div className="grid g2" style={{ alignItems: 'start' }}>
          <div className="stack">
            <Reveal>
              <DailyQuests />
            </Reveal>
            {!s.confidence?.start && (
              <Reveal delay={40}>
                <ConfidenceCheck phase="start" />
              </Reveal>
            )}
            <Reveal delay={60}>
              <DailyRecall />
            </Reveal>
          </div>
          <div className="stack">
            <Reveal delay={60}>
              <ClassQuest />
            </Reveal>
            <Reveal delay={120}>
              <League />
            </Reveal>
          </div>
        </div>
      </section>

      <section className="wrap section" style={{ paddingBottom: 0 }}>
        <Reveal className="row spread">
          <div>
            <div className="label">Your journey</div>
            <h2 style={{ marginTop: 8, marginBottom: 0 }}>The Fundamentals</h2>
          </div>
          <a href="#modules" className="btn btn-ghost btn-sm">
            All modules <Icon id="arrow" size={16} />
          </a>
        </Reveal>
        <Journey s={s} />
      </section>

      <section className="wrap section">
        <div className="label">Your labs</div>
        <div className="grid g3 lab-rail" style={{ marginTop: 14 }}>
          {labs.map((a, i) => (
            <Reveal key={a.id} delay={(i % 3) * 90}>
              <Tilt href={`#${a.route}`} className={`card ${i % 3 === 1 ? 'navy on-navy' : ''}`} style={{ height: '100%', minHeight: 230, display: 'flex', flexDirection: 'column' }}>
                <div className="thumb">
                  <LabScene kind={a.id as SceneKind} width={210} />
                </div>
                <div className="row spread">
                  <span className={`pill ${i % 3 === 1 ? 'line' : ''}`}>{a.tag}</span>
                  <Ring value={a.progress} size={42} stroke={4} track={i % 3 === 1 ? 'rgba(123,63,228,.22)' : 'var(--line)'}>
                    <Icon id={a.progress >= 1 ? 'check' : a.icon} size={18} style={{ color: 'var(--gold)' }} />
                  </Ring>
                </div>
                <h3 style={{ marginTop: 18, fontSize: 25 }}>{a.title}</h3>
                <p className="muted small" style={{ flex: 1 }}>{a.blurb}</p>
                <div className="row spread small" style={{ fontWeight: 700 }}>
                  <span className="muted">{a.mins ? `${a.mins} min` : '4 to 6 weeks'}</span>
                  <span style={{ color: 'var(--gold-deep)' }} className="row">
                    {a.progress >= 1 ? 'Replay' : a.progress > 0 ? 'Continue' : 'Start'} <Icon id="arrow" size={16} />
                  </span>
                </div>
              </Tilt>
            </Reveal>
          ))}
          <Reveal delay={180}>
            <Tilt href="#pulse" className="card gold" style={{ height: '100%', minHeight: 230, display: 'flex', flexDirection: 'column' }}>
              <div className="row spread">
                <span className="pill navy">AI Pulse · {PULSE.month}</span>
                <Icon id="bolt" size={26} />
              </div>
              <h3 style={{ marginTop: 18, fontSize: 25 }}>{PULSE.title}</h3>
              <p className="small" style={{ flex: 1, opacity: 0.85 }}>What changed in AI this month, what it means for you, and a quick quiz.</p>
              <span className="row small" style={{ fontWeight: 800 }}>
                Read the drop <Icon id="arrow" size={16} />
              </span>
            </Tilt>
          </Reveal>
        </div>
      </section>

      <section className="wrap">
        <div className="grid g2" style={{ alignItems: 'start' }}>
          <Reveal className="card">
            <div className="label">Skill profile</div>
            <h2 style={{ marginTop: 8 }}>The five workshop skills</h2>
            <p className="small muted">Grows as you complete labs, projects and reflections.</p>
            <Radar scores={scores} />
          </Reveal>
          <Reveal delay={120} className="card">
            <div className="row spread">
              <div>
                <div className="label">Medal cabinet</div>
                <h2 style={{ marginTop: 8 }}>
                  <CountUp to={s.badges.length} /> of {ALL_BADGES.length} earned
                </h2>
              </div>
            </div>
            <Medals />
          </Reveal>
        </div>
      </section>
    </>
  )
}

function Journey({ s }: { s: State }) {
  const labs = labsFor(s)
  const prog = (route?: string) => labs.find((l) => l.route === route)?.progress ?? -1
  return (
    <div className="scroll" style={{ marginTop: 22, scrollSnapType: 'x mandatory', paddingBottom: 12 }}>
      <ol style={{ listStyle: 'none', margin: 0, padding: '8px 4px', display: 'flex', gap: 0, minWidth: 'max-content' }}>
        {MODULES.map((m, i) => {
          const p = prog(m.route)
          const state = p >= 1 ? 'done' : p > 0 ? 'going' : m.route ? 'open' : 'locked'
          return (
            <li key={m.n} style={{ scrollSnapAlign: 'start', width: 170, position: 'relative' }}>
              {i < MODULES.length - 1 && <span aria-hidden="true" style={{ position: 'absolute', top: 27, left: 56, right: -2, height: 2, background: state === 'done' ? 'var(--goldgrad)' : 'var(--line)' }} />}
              <a href={m.route ? `#${m.route}` : undefined} style={{ textDecoration: 'none', display: 'block', paddingRight: 16, cursor: m.route ? 'pointer' : 'default' }} aria-disabled={!m.route}>
                <span style={{ width: 56, height: 56, borderRadius: '50%', display: 'grid', placeItems: 'center', position: 'relative', zIndex: 1, background: state === 'done' ? 'var(--goldgrad)' : state === 'locked' ? 'var(--paper2)' : 'var(--navy)', color: state === 'done' ? '#15121f' : state === 'locked' ? 'var(--muted)' : 'var(--gold-hi)', boxShadow: state === 'going' ? '0 0 0 4px rgba(123,63,228,.35)' : state === 'open' ? '0 0 0 1px var(--gold)' : 'none', fontFamily: 'var(--serif)', fontSize: 22 }}>
                  {state === 'done' ? <Icon id="check" size={24} stroke={2.4} /> : state === 'locked' ? <Icon id="lock" size={20} /> : m.n}
                </span>
                <div style={{ marginTop: 12, fontWeight: 700, fontSize: 14.5, color: state === 'locked' ? 'var(--muted)' : 'var(--ink)' }}>{m.title}</div>
                <div className="tiny muted">{state === 'locked' ? 'Opens in the pilot' : m.activity}</div>
              </a>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
