import { Icon, PageHead, Reveal, Ring } from '../components/ui'
import { LabScene, type SceneKind } from '../components/scenes'
import { MODULES } from '../data/content'
import { useStore } from '../store'
import { labsFor } from './StudentHome'

const SCENE: Record<string, SceneKind> = {
  launch: 'launch', 'what-is-ai': 'whatis', 'build-a-brain': 'brain', 'language-model': 'lm', 'prompt-gym': 'gym', 'hallucination-hunt': 'hunt',
  'ai-or-real': 'aor', 'bias-detective': 'bias', 'future-me': 'future', 'build-with-ai': 'build', 'ai-log': 'log',
}

// Three chapters, following the UNESCO student framework's arc: understand it, use it well, live with it.
const CHAPTERS: { title: string; blurb: string; mods: number[]; tone: string }[] = [
  { title: 'How AI works', blurb: 'Patterns, data and prediction: the ideas behind every AI tool.', mods: [1, 2, 3], tone: 'lav' },
  { title: 'Using AI well', blurb: 'Prompt it, check it, build with it, and do it honestly.', mods: [0, 4, 5, 9, 10], tone: 'lime' },
  { title: 'AI and the world', blurb: 'Fakes, fairness, the planet and your future.', mods: [6, 7, 8], tone: 'sky' },
]

export default function Modules() {
  const s = useStore((x) => x)
  const labs = labsFor(s)
  const prog = (route?: string) => labs.find((l) => l.route === route)?.progress ?? 0
  const doneN = MODULES.filter((m) => prog(m.route) >= 1).length
  const next = MODULES.find((m) => prog(m.route) < 1)
  return (
    <>
      <PageHead kicker="Strand 1 · Fundamentals" title={<>Ideas about AI that <em className="goldtext">won't go out of date</em></>}>
        <p style={{ maxWidth: 640, fontSize: 18 }}>
          Eleven modules, each built around one big idea and one hands-on lab. Do them in any order. Finish all eleven for your Certificate in AI Fundamentals.
        </p>
        <div className="row" style={{ gap: 14, marginTop: 18 }}>
          <Ring value={doneN / MODULES.length} size={64} stroke={6}>
            <span className="tiny" style={{ fontWeight: 900 }}>{doneN}/11</span>
          </Ring>
          {next?.route && (
            <a className="btn btn-gold" href={`#${next.route}`}>
              {doneN ? 'Continue' : 'Start'} with Module {next.n}: {next.activity} <Icon id="arrow" size={16} />
            </a>
          )}
        </div>
      </PageHead>
      <section className="wrap section stack" style={{ gap: 40 }}>
        {CHAPTERS.map((ch, ci) => (
          <div key={ch.title}>
            <Reveal className="row spread" style={{ alignItems: 'end', marginBottom: 14 }}>
              <div>
                <div className="label">Chapter {ci + 1}</div>
                <h2 style={{ margin: '8px 0 0' }}>{ch.title}</h2>
              </div>
              <p className="muted" style={{ margin: 0, maxWidth: 420 }}>{ch.blurb}</p>
            </Reveal>
            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: 16 }}>
              {ch.mods.map((n, i) => {
                const m = MODULES.find((x) => x.n === n)!
                const p = prog(m.route)
                return (
                  <Reveal key={n} delay={i * 70}>
                    <a href={`#${m.route}`} className={`card modcard ${ch.tone}`} style={{ display: 'grid', gap: 10, textDecoration: 'none', color: 'inherit', height: '100%', padding: 0, overflow: 'hidden' }}>
                      <div style={{ background: 'linear-gradient(160deg, #2c1460, #140829)', padding: '14px 14px 6px', position: 'relative' }}>
                        <LabScene kind={SCENE[m.route ?? ''] ?? 'launch'} width="100%" />
                        <span className="serif" style={{ position: 'absolute', top: 10, left: 14, fontSize: 34, lineHeight: 1, background: '#d8f65a', color: '#15121f', padding: '2px 10px', borderRadius: 8, transform: 'rotate(-4deg)' }}>{n}</span>
                        {p >= 1 && <span className="pill" style={{ position: 'absolute', top: 12, right: 12, background: '#d8f65a', color: '#15121f' }}>✓ Done</span>}
                      </div>
                      <div style={{ padding: '4px 18px 18px', display: 'grid', gap: 6 }}>
                        <h3 style={{ margin: 0 }}>{m.title}</h3>
                        <p className="small" style={{ margin: 0 }}><em>{m.idea}.</em></p>
                        <div className="row spread" style={{ marginTop: 6 }}>
                          <span className="small muted">Lab: <b>{m.activity}</b> · {m.minutes} min</span>
                          <span className="small" style={{ fontWeight: 800 }}>{p >= 1 ? 'Replay' : p > 0 ? 'Continue' : 'Start'} →</span>
                        </div>
                        <div className="bar" style={{ height: 6 }}><i style={{ width: `${p * 100}%` }} /></div>
                      </div>
                    </a>
                  </Reveal>
                )
              })}
            </div>
          </div>
        ))}
        <div>
          <Reveal className="row spread" style={{ alignItems: 'end', marginBottom: 14 }}>
            <div>
              <div className="label">The project</div>
              <h2 style={{ margin: '8px 0 0' }}>Put it all to work</h2>
            </div>
            <p className="muted" style={{ margin: 0, maxWidth: 420 }}>Every skill, one real business. Runs alongside the modules and ends at the Expo.</p>
          </Reveal>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: 16 }}>
            {([['business', 'biz', 'P1', 'Launch a €200 business', 'Idea, real customer tests, budget, brand, website prompt and a 60-second pitch.', '4 to 6 weeks'], ['expo', 'future', 'Expo', 'The Expo wall', "See every team's pitch, invest €300 of pretend money and find the class favourite.", '20 min'], ['boss', 'hunt', 'Boss', 'The final boss', 'Twelve timed questions from all 11 modules. Three hearts. Beat The Deepfake.', '10 min']] as const).map(([route, scene, tag, title, blurb, mins], i) => (
              <Reveal key={route} delay={i * 70}>
                <a href={`#${route}`} className="card modcard peach" style={{ display: 'grid', gap: 10, textDecoration: 'none', color: 'inherit', height: '100%', padding: 0, overflow: 'hidden' }}>
                  <div style={{ background: 'linear-gradient(160deg, #2c1460, #140829)', padding: '14px 14px 6px', position: 'relative' }}>
                    <LabScene kind={scene} width="100%" />
                    <span className="serif" style={{ position: 'absolute', top: 10, left: 14, fontSize: 28, lineHeight: 1, background: '#d8f65a', color: '#15121f', padding: '2px 10px', borderRadius: 8, transform: 'rotate(-4deg)' }}>{tag}</span>
                  </div>
                  <div style={{ padding: '4px 18px 18px', display: 'grid', gap: 6 }}>
                    <h3 style={{ margin: 0 }}>{title}</h3>
                    <p className="small" style={{ margin: 0 }}>{blurb}</p>
                    <div className="row spread" style={{ marginTop: 6 }}>
                      <span className="small muted">{mins}</span>
                      <span className="small" style={{ fontWeight: 800 }}>Open →</span>
                    </div>
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
        <div className="row spread">
          <p className="small muted" style={{ margin: 0 }}>Mapped to the UNESCO AI competency framework for students and the EU-OECD AI Literacy Framework. Teachers can see the full coverage matrix.</p>
          <a href="#glossary" className="btn btn-ghost btn-sm">
            Glossary · Gluais <Icon id="arrow" size={14} />
          </a>
        </div>
      </section>
      <style>{'.modcard{transition:transform .3s, box-shadow .3s}.modcard:hover{transform:translateY(-6px);box-shadow:0 0 0 2px #15121f,var(--shadow)}'}</style>
    </>
  )
}
