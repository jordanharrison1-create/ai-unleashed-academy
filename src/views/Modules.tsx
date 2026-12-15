import { Icon, PageHead, Reveal, Ring } from '../components/ui'
import { MODULES } from '../data/content'
import { useStore } from '../store'
import { labsFor } from './StudentHome'

const PREVIEW: Record<number, string> = {
  1: 'Sort 20 everyday apps into "AI" and "not AI", then design a one-line test for spotting AI in the wild.',
  8: 'Map the jobs AI will change in your town, calculate the energy cost of a chatbot conversation, and build a career card for a job that does not exist yet.',
  9: 'Describe a mini-app in plain English, build it with an AI app builder through the school-safe gateway, then test it on a classmate and improve it.',
}

export default function Modules() {
  const s = useStore((x) => x)
  const labs = labsFor(s)
  return (
    <>
      <PageHead kicker="Strand 1 · Fundamentals" title={<>Ideas about AI that <em className="goldtext">won't go out of date</em></>}>
        <p style={{ maxWidth: 640, fontSize: 18 }}>
          Eleven modules, each built around one big idea and one hands-on lab. They follow the four areas of UNESCO's AI competency framework for students: human-centred mindset, ethics, AI techniques and system design.
        </p>
      </PageHead>
      <section className="wrap section">
        <div style={{ display: 'grid', gap: 14 }}>
          {MODULES.map((m, i) => {
            const p = labsFor(s).find((l) => l.route === m.route)?.progress ?? 0
            const open = !!m.route
            const body = (
              <div className="card" style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr) auto', gap: 'clamp(14px, 3vw, 32px)', alignItems: 'center', opacity: open ? 1 : 0.72, transition: 'transform .3s, box-shadow .3s' }}>
                <div className="serif goldtext" style={{ fontSize: 'clamp(44px, 6vw, 72px)', lineHeight: 0.9, width: '1.3em', textAlign: 'center' }}>{m.n}</div>
                <div>
                  <div className="row" style={{ gap: 8 }}>
                    <h3 style={{ margin: 0 }}>{m.title}</h3>
                    {!open && <span className="pill">Opens in the pilot</span>}
                  </div>
                  <p className="muted" style={{ margin: '6px 0 0' }}>
                    <em>{m.idea}.</em> Lab: {m.activity} · {m.minutes} min
                  </p>
                  {!open && PREVIEW[m.n] && <p className="small" style={{ margin: '8px 0 0', borderLeft: '3px solid var(--lime-deep)', paddingLeft: 10 }}>{PREVIEW[m.n]}</p>}
                </div>
                {open ? (
                  <Ring value={p} size={54} stroke={5}>
                    <Icon id={p >= 1 ? 'check' : 'play'} size={18} style={{ color: 'var(--gold-deep)' }} />
                  </Ring>
                ) : (
                  <Icon id="lock" size={22} style={{ color: 'var(--muted)' }} />
                )}
              </div>
            )
            return (
              <Reveal key={m.n} delay={Math.min(i, 5) * 60}>
                {open ? (
                  <a href={`#${m.route}`} style={{ textDecoration: 'none', display: 'block' }} className="modlink">
                    {body}
                  </a>
                ) : (
                  body
                )}
              </Reveal>
            )
          })}
        </div>
        <div className="row spread" style={{ marginTop: 16 }}>
          <p className="small muted" style={{ margin: 0 }}>{labs.length} labs are playable in this prototype. The remaining modules are written for the pilot.</p>
          <a href="#glossary" className="btn btn-ghost btn-sm">
            Glossary · Gluais <Icon id="arrow" size={14} />
          </a>
        </div>
      </section>
      <style>{'.modlink:hover .card{transform:translateX(6px);box-shadow:0 0 0 1px var(--gold),var(--shadow)}'}</style>
    </>
  )
}
