import { useState } from 'react'
import { Icon, PageHead, Reveal } from '../components/ui'
import { GLOSSARY } from '../data/content'
import { complete } from '../store'

export default function Glossary() {
  const [q, setQ] = useState('')
  const [flip, setFlip] = useState<Record<string, boolean>>({})
  const list = GLOSSARY.filter((g) => (g.en + ' ' + (g.ga ?? '') + ' ' + g.def).toLowerCase().includes(q.toLowerCase()))
  const seen = Object.keys(flip).length
  return (
    <>
      <PageHead scene="launch" kicker="Gluais · Glossary" title={<>Speak <em className="goldtext">AI</em></>}>
        <p style={{ maxWidth: 620, fontSize: 18 }}>
          The words you'll meet across the Academy, in plain English, with Irish terms where we have them. Tap a card to flip it.
        </p>
        <div style={{ maxWidth: 460, marginTop: 18 }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search, e.g. bias, sonraí, prompt" aria-label="Search the glossary" />
        </div>
      </PageHead>
      <section className="wrap section">
        <div className="row spread" style={{ marginBottom: 14 }}>
          <span className="pill">{list.length} terms</span>
          <span className="small muted">{seen} flipped{seen >= 8 ? ' · word nerd!' : ''}</span>
        </div>
        <div className="grid g3">
          {list.map((g, i) => {
            const on = flip[g.en]
            return (
              <Reveal key={g.en} delay={(i % 6) * 50}>
                <button
                  className={`flip ${on ? 'on' : ''}`}
                  onClick={() => {
                    setFlip({ ...flip, [g.en]: !on })
                    if (Object.keys(flip).length + 1 >= 8) complete('glossary:8', 30, 'Flipped 8 glossary cards')
                  }}
                  aria-pressed={!!on}
                >
                  <span className="face front" style={{ background: ['var(--mint)', 'var(--sky)', 'var(--peach)', 'var(--lav)'][i % 4] }}>
                    <b className="serif" style={{ fontSize: 24, lineHeight: 1.05 }}>{g.en}</b>
                    {g.ga && <span className="hand" style={{ fontSize: 26, color: 'var(--purple)' }}>{g.ga}</span>}
                    <span className="tiny muted" style={{ marginTop: 'auto' }}>Tap to flip</span>
                  </span>
                  <span className="face back">
                    <span style={{ fontSize: 16, lineHeight: 1.5 }}>{g.def}</span>
                    {g.route && (
                      <a href={`#${g.route}`} onClick={(e) => e.stopPropagation()} className="small" style={{ marginTop: 'auto', color: 'var(--lime)', fontWeight: 800, display: 'flex', gap: 6, alignItems: 'center' }}>
                        See it in action <Icon id="arrow" size={14} />
                      </a>
                    )}
                  </span>
                </button>
              </Reveal>
            )
          })}
        </div>
        <p className="tiny muted" style={{ marginTop: 16 }}>Irish terms are a first draft and are being checked against téarma.ie. Full Irish-language modules are planned after the pilot.</p>
      </section>
    </>
  )
}
