import type { ReactNode } from 'react'
import { ALL_BADGES } from '../data/content'
import { level, useStore, useToasts } from '../store'

type MascotMood = 'happy' | 'think' | 'wow'

/** Friendly robot mascot, in the spirit of the workshop deck. */
export function Mascot({ size = 140, mood = 'happy', className = '' }: { size?: number; mood?: MascotMood; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" className={className} role="img" aria-label="AI Unleashed robot">
      <line x1="80" y1="30" x2="80" y2="12" stroke="#3b1f6e" strokeWidth="5" strokeLinecap="round" />
      <path d="M84 0 L72 14 L80 14 L74 26 L90 10 L82 10 L88 0 Z" fill="#d8f65a" stroke="#3b1f6e" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="22" y="30" width="116" height="92" rx="34" fill="#8d63e8" stroke="#3b1f6e" strokeWidth="5" />
      <rect x="36" y="46" width="88" height="56" rx="24" fill="#f4efff" stroke="#3b1f6e" strokeWidth="4" />
      {mood === 'think' ? (
        <>
          <path d="M54 72 q8 -8 16 0" stroke="#22113f" strokeWidth="5" fill="none" strokeLinecap="round" />
          <circle className="eye" cx="106" cy="70" r="7" fill="#22113f" />
        </>
      ) : (
        <>
          <ellipse className="eye" cx="62" cy="70" rx="7" ry={mood === 'wow' ? 10 : 8} fill="#22113f" />
          <ellipse className="eye" cx="98" cy="70" rx="7" ry={mood === 'wow' ? 10 : 8} fill="#22113f" />
        </>
      )}
      {mood === 'wow' ? (
        <ellipse cx="80" cy="91" rx="7" ry="6" fill="#22113f" />
      ) : (
        <path d="M68 88 q12 10 24 0" stroke="#22113f" strokeWidth="5" fill="none" strokeLinecap="round" />
      )}
      <circle cx="48" cy="86" r="6" fill="#d8f65a" />
      <circle cx="112" cy="86" r="6" fill="#d8f65a" />
      <rect x="8" y="64" width="16" height="28" rx="8" fill="#d8f65a" stroke="#3b1f6e" strokeWidth="4" />
      <rect x="136" y="64" width="16" height="28" rx="8" fill="#d8f65a" stroke="#3b1f6e" strokeWidth="4" />
      <rect x="54" y="122" width="52" height="26" rx="12" fill="#8d63e8" stroke="#3b1f6e" strokeWidth="5" />
    </svg>
  )
}

/** Brain + lightning logo mark */
export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="14" fill="#6b3fd1" />
      <path d="M17 13c-4 0-7 3-7 7 0 1 .2 2 .6 2.8C9 24 8 26 8 28c0 3.5 2.6 6.4 6 6.9.6 2.4 2.8 4.1 5.3 4.1 1.8 0 3.4-.9 4.4-2.2V15.5C22.8 14 21 13 19 13h-2z" fill="#cdb9f7" />
      <path d="M31 13c4 0 7 3 7 7 0 1-.2 2-.6 2.8 1.6 1.2 2.6 3.2 2.6 5.2 0 3.5-2.6 6.4-6 6.9-.6 2.4-2.8 4.1-5.3 4.1-1.8 0-3.4-.9-4.4-2.2V15.5C25.2 14 27 13 29 13h2z" fill="#e7dcff" />
      <path d="M27 9 L18 26 L24 26 L20 40 L31 21 L25 21 L29 9 Z" fill="#d8f65a" stroke="#22113f" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  )
}

const ICONS: Record<string, string> = {
  prompting: 'M5 6h14v9H10l-5 4z',
  research: 'M10 4a6 6 0 104.5 10l4.5 4.5 1.4-1.4-4.5-4.5A6 6 0 0010 4zm0 2a4 4 0 110 8 4 4 0 010-8z',
  build: 'M4 5h16v14H4zM4 9h16M8 13h4M8 16h7',
  image: 'M4 5h16v14H4zM7 16l4-5 3 3 2-2 3 4M15 8.5a1.5 1.5 0 103 0 1.5 1.5 0 00-3 0',
  factcheck: 'M5 12l4 4 10-10',
  brain: 'M12 5c-2-2-6-1-6 2-2 0-3 2-2 4-1 2 0 4 2 4 0 3 4 4 6 2 2 2 6 1 6-2 2 0 3-2 2-4 1-2 0-4-2-4 0-3-4-4-6-2zM12 5v14',
  spotter: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z',
  founder: 'M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z',
}

export function BadgeIcon({ id, size = 28 }: { id: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[id] ?? ICONS.founder} />
    </svg>
  )
}

export function Badges({ ids, compact = false }: { ids?: string[]; compact?: boolean }) {
  const earned = useStore((s) => s.badges)
  const list = ALL_BADGES.filter((b) => !ids || ids.includes(b.id))
  return (
    <div className="grid" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${compact ? 76 : 92}px, 1fr))` }}>
      {list.map((b) => {
        const on = earned.includes(b.id)
        return (
          <div key={b.id} className={`badge ${on ? '' : 'off'}`} title={on ? `${b.name}: earned` : `${b.name}: not yet earned`}>
            <div className="disc" style={{ background: b.colour }}>
              <BadgeIcon id={b.id} />
            </div>
            <span>{b.name}</span>
          </div>
        )
      })}
    </div>
  )
}

export function XPChip() {
  const xp = useStore((s) => s.xp)
  const { lvl, into, need } = level(xp)
  return (
    <div className="xpchip" title={`${into} of ${need} XP to level ${lvl + 1}`}>
      <span className="lv">{lvl}</span>
      <span>{xp} XP</span>
      <span className="bar" style={{ width: 54, height: 8 }}>
        <i style={{ width: `${(into / need) * 100}%` }} />
      </span>
    </div>
  )
}

export function Toasts() {
  const t = useToasts()
  return (
    <div className="toasts" aria-live="polite">
      {t.map((x) => (
        <div key={x.id} className={`toast ${x.kind}`}>
          {x.kind === 'badge' && <BadgeIcon id="founder" size={20} />}
          {x.text}
        </div>
      ))}
    </div>
  )
}

export function StepDots({ n, at, done }: { n: number; at: number; done: number }) {
  return (
    <div className="steps" aria-label={`Step ${at + 1} of ${n}`}>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className={i < done ? 'done' : i === at ? 'on' : ''} />
      ))}
    </div>
  )
}

export function PageHead({ kicker, title, children, mood = 'happy' }: { kicker: string; title: ReactNode; children?: ReactNode; mood?: MascotMood }) {
  return (
    <section className="band lilac">
      <div className="wrap row" style={{ gap: 24, flexWrap: 'nowrap', alignItems: 'center' }}>
        <div style={{ flex: 1 }}>
          <a href="#home" className="small muted" style={{ textDecoration: 'none' }}>
            ← Back to my dashboard
          </a>
          <div style={{ margin: '12px 0 10px' }}>
            <span className="pill purple">{kicker}</span>
          </div>
          <h1>{title}</h1>
          {children}
        </div>
        <Mascot size={130} mood={mood} className="float hide-sm" />
      </div>
    </section>
  )
}
