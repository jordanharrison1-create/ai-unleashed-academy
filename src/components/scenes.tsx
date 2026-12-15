import type { CSSProperties, ReactNode } from 'react'
import { useStore } from '../store'

/**
 * Animated illustrations in the style of the TY workshop deck: a glowing neon laptop whose
 * screen shows a tiny live demo of each lab, plus Spark, the Academy's robot guide.
 * Pure SVG + CSS, so they're crisp at any size, cost almost nothing, and respect reduced motion.
 */

export type SceneKind = 'launch' | 'brain' | 'lm' | 'gym' | 'hunt' | 'aor' | 'biz' | 'pulse' | 'teacher' | 'bias' | 'log' | 'whatis' | 'future' | 'build'

const LIME = '#d8f65a'
const VIOLET = '#a77bff'
const PURPLE = '#7b3fe4'
const SKY = '#8fd0ff'
const PEACH = '#ffb59e'

function Laptop({ children, id }: { children: ReactNode; id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`scr-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2c1460" />
          <stop offset="1" stopColor="#140829" />
        </linearGradient>
        <linearGradient id={`base-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#efe6ff" />
          <stop offset="1" stopColor="#bfa6f2" />
        </linearGradient>
        <clipPath id={`clip-${id}`}>
          <rect x="42" y="26" width="236" height="144" rx="8" />
        </clipPath>
      </defs>
      <rect x="30" y="14" width="260" height="168" rx="16" fill="#1d0e3c" stroke={VIOLET} strokeWidth="3" className="sc-glowline" />
      <rect x="42" y="26" width="236" height="144" rx="8" fill={`url(#scr-${id})`} />
      <g clipPath={`url(#clip-${id})`}>{children}</g>
      <path d="M8 184 H312 L300 200 Q298 204 292 204 H28 Q22 204 20 200 Z" fill={`url(#base-${id})`} />
      <rect x="132" y="184" width="56" height="5" rx="2.5" fill="#a98be6" />
    </>
  )
}

function Screen({ kind }: { kind: SceneKind }) {
  switch (kind) {
    case 'launch':
      return (
        <g>
          <rect x="58" y="44" width="204" height="30" rx="15" fill="#fff" />
          <rect x="72" y="55" width="120" height="8" rx="4" fill="#cbbfe8" className="sc-type" />
          <rect x="196" y="52" width="3" height="14" fill={PURPLE} className="sc-blink" />
          <circle cx="246" cy="59" r="10" fill={PURPLE} className="sc-pulse" />
          <path d="M242 59 h8 M247 55 l4 4 -4 4" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} className="sc-pop" style={{ animationDelay: `${0.4 + i * 0.35}s` } as CSSProperties}>
              <rect x={58 + i * 42} y="92" width="34" height="34" rx="9" fill={[LIME, SKY, PEACH, '#d9c6ff', '#b6f0c9'][i]} />
              <circle cx={75 + i * 42} cy="109" r="6" fill="#1d0e3c" opacity=".75" />
            </g>
          ))}
          <rect x="58" y="138" width="150" height="7" rx="3.5" fill={VIOLET} opacity=".55" />
          <rect x="58" y="151" width="104" height="7" rx="3.5" fill={VIOLET} opacity=".35" />
        </g>
      )
    case 'brain': {
      const L = [[70, [60, 98, 136]], [160, [48, 80, 112, 144]], [250, [76, 120]]] as const
      return (
        <g>
          {L[0][1].map((y1) => L[1][1].map((y2) => <line key={`${y1}-${y2}`} x1={L[0][0]} y1={y1} x2={L[1][0]} y2={y2} stroke={VIOLET} strokeOpacity=".35" strokeWidth="1.5" />))}
          {L[1][1].map((y1) => L[2][1].map((y2) => <line key={`b${y1}-${y2}`} x1={L[1][0]} y1={y1} x2={L[2][0]} y2={y2} stroke={VIOLET} strokeOpacity=".35" strokeWidth="1.5" />))}
          {[[70, 98, 160, 80, 0], [160, 80, 250, 76, 0.6], [70, 60, 160, 112, 1.2], [160, 112, 250, 120, 1.8], [70, 136, 160, 144, 0.9], [160, 48, 250, 76, 1.5]].map(([a, b, c, d, delay], i) => (
            <line key={i} x1={a} y1={b} x2={c} y2={d} stroke={LIME} strokeWidth="3" strokeLinecap="round" pathLength={100} strokeDasharray="14 86" className="sc-flow" style={{ animationDelay: `${delay}s` }} />
          ))}
          {L.map(([x, ys], li) => ys.map((y, k) => <circle key={`${li}-${k}`} cx={x} cy={y} r={li === 2 ? 11 : 8} fill={li === 2 ? (k === 0 ? LIME : '#3a1d73') : '#fff'} stroke={VIOLET} strokeWidth="2" className={li === 2 && k === 0 ? 'sc-pulse' : 'sc-node'} style={{ animationDelay: `${(li * 4 + k) * 0.15}s` }} />))}
          <text x="234" y="104" fill={LIME} fontSize="11" fontWeight="800" fontFamily="Manrope, sans-serif">94%</text>
          <text x="48" y="40" fill="#cbbfe8" fontSize="10" fontWeight="700" fontFamily="Manrope, sans-serif">INPUT</text>
          <text x="226" y="40" fill="#cbbfe8" fontSize="10" fontWeight="700" fontFamily="Manrope, sans-serif">GUESS</text>
        </g>
      )
    }
    case 'lm':
      return (
        <g fontFamily="Montserrat, sans-serif" fontWeight="900" fontStyle="italic">
          <text x="58" y="58" fill="#fff" fontSize="17">THE CAT SAT ON THE</text>
          <rect x="58" y="66" width="12" height="3" fill={LIME} className="sc-blink" />
          {[
            ['mat', 0.62, LIME],
            ['sofa', 0.21, SKY],
            ['moon', 0.04, PEACH],
          ].map(([w, p, c], i) => (
            <g key={w as string}>
              <text x="58" y={100 + i * 26} fill="#fff" fontSize="13" fontStyle="normal" fontWeight="800">{w as string}</text>
              <rect x="110" y={90 + i * 26} width="150" height="12" rx="6" fill="#ffffff18" />
              <rect x="110" y={90 + i * 26} width={150 * (p as number)} height="12" rx="6" fill={c as string} className="sc-grow" style={{ animationDelay: `${i * 0.25}s` }} />
            </g>
          ))}
        </g>
      )
    case 'gym':
      return (
        <g>
          {[
            ['GOAL', LIME],
            ['FORMAT', SKY],
            ['WARNINGS', PEACH],
            ['CONTEXT', '#d9c6ff'],
          ].map(([t, c], i) => (
            <g key={t}>
              <text x="58" y={52 + i * 30} fill="#cbbfe8" fontSize="9.5" fontWeight="800" fontFamily="Manrope, sans-serif">{t}</text>
              <rect x="58" y={57 + i * 30} width="140" height="10" rx="5" fill="#ffffff14" />
              <rect x="58" y={57 + i * 30} width="140" height="10" rx="5" fill={c} className="sc-grow" style={{ animationDelay: `${i * 0.45}s` }} />
            </g>
          ))}
          <circle cx="240" cy="98" r="28" fill="none" stroke="#ffffff1c" strokeWidth="8" />
          <circle cx="240" cy="98" r="28" fill="none" stroke={LIME} strokeWidth="8" strokeLinecap="round" pathLength={100} strokeDasharray="100 100" className="sc-ring" transform="rotate(-90 240 98)" />
          <text x="240" y="106" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="900" fontStyle="italic" fontFamily="Montserrat, sans-serif">A+</text>
        </g>
      )
    case 'hunt':
      return (
        <g>
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x="58" y={44 + i * 24} width={[190, 160, 200, 140, 180][i]} height="9" rx="4.5" fill={i === 2 ? '#ff6b5a' : '#ffffff30'} className={i === 2 ? 'sc-flag' : undefined} />
          ))}
          <g className="sc-scan">
            <circle cx="0" cy="0" r="22" fill="#ffffff10" stroke={LIME} strokeWidth="4" />
            <line x1="15" y1="15" x2="30" y2="30" stroke={LIME} strokeWidth="6" strokeLinecap="round" />
          </g>
          <g className="sc-pop" style={{ animationDelay: '1.6s' }}>
            <circle cx="258" cy="96" r="11" fill="#ff6b5a" />
            <text x="258" y="101" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="900" fontFamily="Manrope, sans-serif">!</text>
          </g>
        </g>
      )
    case 'aor':
      return (
        <g>
          <g className="sc-tiltL">
            <rect x="62" y="40" width="88" height="112" rx="10" fill="#fff" />
            <rect x="70" y="48" width="72" height="62" rx="6" fill={SKY} />
            <circle cx="96" cy="72" r="10" fill="#ffd34d" />
            <path d="M70 110 L95 88 L112 100 L142 80 V110 Z" fill="#4f9a1c" />
            <rect x="70" y="120" width="60" height="6" rx="3" fill="#cbbfe8" />
            <rect x="70" y="132" width="40" height="6" rx="3" fill="#cbbfe8" />
          </g>
          <g className="sc-tiltR">
            <rect x="170" y="40" width="88" height="112" rx="10" fill="#fff" />
            <rect x="178" y="48" width="72" height="62" rx="6" fill="#d9c6ff" />
            <circle cx="204" cy="72" r="10" fill="#ffd34d" />
            <path d="M178 110 L203 88 L220 100 L250 80 V110 Z" fill={PURPLE} />
            <rect x="178" y="120" width="60" height="6" rx="3" fill="#cbbfe8" />
            <rect x="178" y="132" width="40" height="6" rx="3" fill="#cbbfe8" />
          </g>
          <g className="sc-stamp">
            <rect x="186" y="66" width="58" height="30" rx="6" fill="none" stroke="#ff4d6a" strokeWidth="4" transform="rotate(-12 215 81)" />
            <text x="215" y="89" textAnchor="middle" fill="#ff4d6a" fontSize="20" fontWeight="900" fontStyle="italic" fontFamily="Montserrat, sans-serif" transform="rotate(-12 215 81)">AI!</text>
          </g>
        </g>
      )
    case 'biz':
      return (
        <g>
          {[30, 48, 40, 70, 92].map((h, i) => (
            <rect key={i} x={64 + i * 30} y={156 - h} width="20" height={h} rx="5" fill={i === 4 ? LIME : VIOLET} className="sc-bar" style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
          <path d="M66 128 L104 112 L134 118 L164 92 L200 62" stroke={LIME} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={100} strokeDasharray="100" className="sc-draw" />
          <g className="sc-coin">
            <circle cx="244" cy="62" r="18" fill="#ffd34d" stroke="#e0a91c" strokeWidth="3" />
            <text x="244" y="69" textAnchor="middle" fill="#8a5a00" fontSize="18" fontWeight="900" fontFamily="Manrope, sans-serif">€</text>
          </g>
          <text x="226" y="120" fill="#fff" fontSize="20" fontWeight="900" fontStyle="italic" fontFamily="Montserrat, sans-serif">200</text>
        </g>
      )
    case 'pulse':
      return (
        <g>
          {[0, 1, 2].map((i) => (
            <circle key={i} cx="96" cy="92" r="16" fill="none" stroke={LIME} strokeWidth="3" className="sc-wave" style={{ animationDelay: `${i * 0.8}s` }} />
          ))}
          <circle cx="96" cy="92" r="10" fill={LIME} />
          <g className="sc-ticker">
            {['VOICE CLONES', 'NEW MODELS', 'AI IN SCHOOLS', 'DEEPFAKES', 'VOICE CLONES', 'NEW MODELS'].map((t, i) => (
              <g key={i}>
                <rect x={150 + i * 120} y="140" width="110" height="20" rx="10" fill="#ffffff18" />
                <text x={205 + i * 120} y="154" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="800" fontFamily="Manrope, sans-serif">{t}</text>
              </g>
            ))}
          </g>
          <rect x="150" y="56" width="110" height="10" rx="5" fill="#fff" />
          <rect x="150" y="74" width="90" height="8" rx="4" fill="#ffffff50" />
          <rect x="150" y="90" width="100" height="8" rx="4" fill="#ffffff50" />
          <rect x="150" y="106" width="60" height="8" rx="4" fill={VIOLET} />
        </g>
      )
    case 'bias':
      return (
        <g>
          <line x1="160" y1="44" x2="160" y2="150" stroke="#cbbfe8" strokeWidth="5" strokeLinecap="round" />
          <path d="M136 156 H184" stroke="#cbbfe8" strokeWidth="6" strokeLinecap="round" />
          <circle cx="160" cy="44" r="6" fill={LIME} />
          <g className="sc-scale">
            <line x1="84" y1="56" x2="236" y2="56" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
            <path d="M84 56 L66 96 H102 Z" fill="none" stroke="#cbbfe8" strokeWidth="2" />
            <path d="M236 56 L218 96 H254 Z" fill="none" stroke="#cbbfe8" strokeWidth="2" />
            <ellipse cx="84" cy="98" rx="22" ry="6" fill={VIOLET} />
            <ellipse cx="236" cy="98" rx="22" ry="6" fill={PEACH} />
            {[0, 1, 2].map((k) => (
              <circle key={k} cx={74 + k * 10} cy={88} r="6" fill={VIOLET} />
            ))}
            <circle cx="236" cy="88" r="6" fill={PEACH} />
          </g>
          <g className="sc-pop" style={{ animationDelay: '1.4s' }}>
            <rect x="196" y="120" width="68" height="24" rx="8" fill={LIME} />
            <text x="230" y="137" textAnchor="middle" fill="#15121f" fontSize="12" fontWeight="900" fontStyle="italic" fontFamily="Montserrat, sans-serif">FAIR?</text>
          </g>
        </g>
      )
    case 'whatis':
      return (
        <g>
          {[...Array(24)].map((_, i) => {
            const x = 64 + (i % 8) * 27, y = 50 + Math.floor(i / 8) * 34
            const hit = [1, 4, 6, 9, 12, 15, 17, 20, 22].includes(i)
            return <circle key={i} cx={x} cy={y} r={hit ? 7 : 5} fill={hit ? LIME : '#cbbfe8'} opacity={hit ? 1 : 0.45} className={hit ? 'sc-node' : ''} style={{ animationDelay: `${(i % 5) * 0.3}s` } as CSSProperties} />
          })}
          <path d="M91 50 L172 84 L145 118 L226 152" stroke={LIME} strokeWidth="2.5" fill="none" strokeDasharray="6 6" className="sc-flow" opacity=".8" />
          <g className="sc-scan">
            <circle cx="0" cy="0" r="22" fill="#ffffff22" stroke="#fff" strokeWidth="4" />
            <line x1="16" y1="16" x2="34" y2="34" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
          </g>
        </g>
      )
    case 'future':
      return (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={70 + i * 46} y={150 - (i + 1) * 22} width="30" height={(i + 1) * 22} rx="5" fill={[SKY, PEACH, VIOLET, LIME][i]} className="sc-bar" style={{ animationDelay: `${i * 0.25}s`, transformOrigin: `0 150px` } as CSSProperties} />
          ))}
          <path d="M72 120 Q140 60 250 46" stroke="#fff" strokeWidth="3" fill="none" strokeDasharray="100" className="sc-draw" />
          <g className="sc-pop" style={{ animationDelay: '1s' }}>
            <circle cx="250" cy="46" r="12" fill={LIME} />
            <path d="M244 46 l4 4 8 -8" stroke="#15121f" strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
        </g>
      )
    case 'build':
      return (
        <g>
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x="58" y={48 + i * 18} width={[90, 60, 76, 50, 84][i]} height="7" rx="3.5" fill={i === 2 ? LIME : VIOLET} opacity={i === 2 ? 1 : 0.6} className="sc-grow" style={{ animationDelay: `${i * 0.25}s` } as CSSProperties} />
          ))}
          <path d="M160 96 h18 m-6 -6 l6 6 -6 6" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" className="sc-blink" />
          <rect x="196" y="40" width="62" height="118" rx="12" fill="#fff" />
          <rect x="204" y="52" width="40" height="7" rx="3.5" fill={PURPLE} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x="204" y={68 + i * 22} width="46" height="16" rx="6" fill={[LIME, '#efe6ff', '#efe6ff'][i]} className="sc-pop" style={{ animationDelay: `${0.8 + i * 0.3}s` } as CSSProperties} />
          ))}
          <rect x="204" y="136" width="46" height="12" rx="6" fill={PURPLE} className="sc-pulse" />
        </g>
      )
    case 'log':
      return (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x="62" y={40 + i * 30} width="22" height="22" rx="6" fill="#ffffff18" stroke={VIOLET} strokeWidth="2" />
              <path d={`M67 ${51 + i * 30} l5 5 9 -10`} stroke={LIME} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={100} strokeDasharray="100" className="sc-tick" style={{ animationDelay: `${i * 0.5}s` }} />
              <rect x="96" y={46 + i * 30} width={[130, 110, 150, 90][i]} height="9" rx="4.5" fill="#ffffff40" />
            </g>
          ))}
          <g className="sc-pop" style={{ animationDelay: '2.2s' }}>
            <rect x="196" y="132" width="70" height="26" rx="8" fill="#fff" />
            <text x="231" y="150" textAnchor="middle" fill={PURPLE} fontSize="12" fontWeight="900" fontFamily="Manrope, sans-serif">(AI, 2026)</text>
          </g>
        </g>
      )
    case 'teacher':
      return (
        <g>
          {Array.from({ length: 6 }).map((_, r) =>
            Array.from({ length: 8 }).map((_, c) => (
              <rect key={`${r}-${c}`} x={56 + c * 27} y={38 + r * 21} width="22" height="16" rx="4" fill={[LIME, VIOLET, '#ffffff22', SKY][(r * 3 + c * 5) % 4]} className="sc-cell" style={{ animationDelay: `${((r * 8 + c) * 0.137) % 3}s` }} />
            )),
          )}
        </g>
      )
  }
}

/** Neon laptop with a live mini demo on screen. */
export function LabScene({ kind, width = 320, style, className = '' }: { kind: SceneKind; width?: number | string; style?: CSSProperties; className?: string }) {
  return (
    <svg viewBox="0 0 320 210" width={width} role="img" aria-label="" className={`scene ${className}`} style={{ display: 'block', overflow: 'visible', ...style }}>
      <Laptop id={kind}>
        <Screen kind={kind} />
      </Laptop>
      <g className="sc-spark" stroke={LIME} strokeWidth="5" strokeLinecap="round">
        <path d="M296 14 L306 2" />
        <path d="M304 30 L318 26" />
        <path d="M284 8 L286 -6" />
      </g>
    </svg>
  )
}

/** Spark: the Academy's robot guide. Blinks, bobs, waves; mood changes the eyes. */
/** Spark's unlockable looks. Students earn them by levelling up and pick them on their portfolio page. */
export const SPARK_COLOURS: { id: string; name: string; hi: string; lo: string; edge: string; lvl: number }[] = [
  { id: 'lilac', name: 'Lilac', hi: '#ffffff', lo: '#dccdf7', edge: '#cbb7f3', lvl: 1 },
  { id: 'mint', name: 'Mint', hi: '#ffffff', lo: '#c9f2dc', edge: '#9fdcbc', lvl: 2 },
  { id: 'sky', name: 'Sky', hi: '#ffffff', lo: '#c8e6ff', edge: '#9ccbf2', lvl: 3 },
  { id: 'peach', name: 'Peach', hi: '#fffaf6', lo: '#ffd6c8', edge: '#f2b39f', lvl: 4 },
  { id: 'gold', name: 'Gold', hi: '#fffbe6', lo: '#f5dc7a', edge: '#d9b640', lvl: 6 },
  { id: 'neon', name: 'Neon', hi: '#f3ffc2', lo: '#c4ee3a', edge: '#97c214', lvl: 9 },
]
export const SPARK_GEAR: { id: string; name: string; lvl: number }[] = [
  { id: 'none', name: 'Nothing', lvl: 1 },
  { id: 'scarf', name: 'GAA scarf', lvl: 2 },
  { id: 'cap', name: 'TY cap', lvl: 3 },
  { id: 'headphones', name: 'Headphones', lvl: 4 },
  { id: 'glasses', name: 'Smart glasses', lvl: 5 },
  { id: 'crown', name: 'Crown', lvl: 8 },
]

function Gear({ id }: { id: string }) {
  switch (id) {
    case 'scarf':
      return (
        <g>
          <rect x="40" y="108" width="80" height="14" rx="7" fill="#7b3fe4" />
          <rect x="52" y="108" width="10" height="14" fill={LIME} />
          <rect x="74" y="108" width="10" height="14" fill={LIME} />
          <rect x="96" y="108" width="10" height="14" fill={LIME} />
          <rect x="98" y="116" width="14" height="30" rx="5" fill="#7b3fe4" transform="rotate(-12 105 116)" />
        </g>
      )
    case 'cap':
      return (
        <g>
          <path d="M34 40 Q80 2 126 40 Z" fill="#7b3fe4" />
          <path d="M100 36 Q130 30 150 40 Q128 46 100 42 Z" fill="#5a26b8" />
          <circle cx="80" cy="16" r="4" fill={LIME} />
          <text x="72" y="34" fill={LIME} fontSize="13" fontWeight="900" fontStyle="italic" fontFamily="Montserrat, sans-serif">TY</text>
        </g>
      )
    case 'headphones':
      return (
        <g>
          <path d="M22 70 Q22 8 80 8 Q138 8 138 70" stroke="#15121f" strokeWidth="7" fill="none" strokeLinecap="round" />
          <rect x="10" y="56" width="20" height="36" rx="9" fill="#7b3fe4" stroke="#15121f" strokeWidth="2" />
          <rect x="130" y="56" width="20" height="36" rx="9" fill="#7b3fe4" stroke="#15121f" strokeWidth="2" />
        </g>
      )
    case 'glasses':
      return (
        <g fill="none" stroke={LIME} strokeWidth="4">
          <rect x="44" y="56" width="34" height="28" rx="10" />
          <rect x="82" y="56" width="34" height="28" rx="10" />
          <path d="M78 66 h4" />
          <path d="M50 62 l8 -4" stroke="#fff" strokeWidth="2.5" opacity=".7" />
        </g>
      )
    case 'crown':
      return (
        <g>
          <path d="M50 30 L54 6 L68 20 L80 0 L92 20 L106 6 L110 30 Z" fill="#f5c518" stroke="#b8860b" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="80" cy="22" r="4" fill="#e0603f" />
          <circle cx="64" cy="25" r="3" fill={SKY} />
          <circle cx="96" cy="25" r="3" fill={SKY} />
        </g>
      )
    default:
      return null
  }
}

export function Robot({ size = 140, mood = 'happy', wave = true, style, className = '', colour, gear }: { size?: number; mood?: 'happy' | 'think' | 'wow'; wave?: boolean; style?: CSSProperties; className?: string; colour?: string; gear?: string }) {
  const mine = useStore((s) => s.spark)
  const c = SPARK_COLOURS.find((x) => x.id === (colour ?? mine?.colour)) ?? SPARK_COLOURS[0]
  const g = gear ?? mine?.gear ?? 'none'
  const body = `url(#rb-body-${c.id})`
  return (
    <svg viewBox="0 0 160 180" width={size} height={(size * 180) / 160} aria-hidden="true" className={`robot ${className}`} style={{ display: 'block', overflow: 'visible', ...style }}>
      <defs>
        <radialGradient id={`rb-body-${c.id}`} cx=".35" cy=".3" r=".9">
          <stop offset="0" stopColor={c.hi} />
          <stop offset="1" stopColor={c.lo} />
        </radialGradient>
        <radialGradient id="rb-eye" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#e6d6ff" />
          <stop offset=".5" stopColor="#a77bff" />
          <stop offset="1" stopColor="#7b3fe4" />
        </radialGradient>
      </defs>
      <ellipse cx="80" cy="172" rx="40" ry="6" fill="#7b3fe4" opacity=".18" className="rb-shadow" />
      <g className="rb-bob">
        {g !== 'crown' && g !== 'cap' && (
          <>
            <line x1="80" y1="26" x2="80" y2="10" stroke="#bfa6f2" strokeWidth="4" strokeLinecap="round" />
            <circle cx="80" cy="9" r="7" fill={LIME} className="rb-bulb" />
          </>
        )}
        <rect x="46" y="112" width="68" height="46" rx="20" fill={body} stroke={c.edge} strokeWidth="2" />
        <circle cx="80" cy="134" r="8" fill="#7b3fe4" opacity=".85" />
        <path d="M77 128 l-3 7 h6 l-3 7" stroke={LIME} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="34" y="118" width="14" height="30" rx="7" fill={body} stroke={c.edge} strokeWidth="2" />
        <g className={wave ? 'rb-wave' : undefined}>
          <rect x="112" y="92" width="14" height="32" rx="7" fill={body} stroke={c.edge} strokeWidth="2" />
        </g>
        <rect x="22" y="24" width="116" height="94" rx="40" fill={body} stroke={c.edge} strokeWidth="2" />
        <rect x="36" y="44" width="88" height="54" rx="27" fill="#1d0e3c" />
        <g className="rb-eyes">
          {mood === 'think' ? (
            <>
              <path d="M54 72 h16 M90 72 h16" stroke="url(#rb-eye)" strokeWidth="7" strokeLinecap="round" />
            </>
          ) : mood === 'wow' ? (
            <>
              <circle cx="62" cy="70" r="10" fill="url(#rb-eye)" />
              <circle cx="98" cy="70" r="10" fill="url(#rb-eye)" />
            </>
          ) : (
            <>
              <path d="M52 76 Q62 60 72 76" stroke="url(#rb-eye)" strokeWidth="7" fill="none" strokeLinecap="round" />
              <path d="M88 76 Q98 60 108 76" stroke="url(#rb-eye)" strokeWidth="7" fill="none" strokeLinecap="round" />
            </>
          )}
        </g>
        <circle cx="44" cy="96" r="5" fill="#ffb5c8" opacity=".6" />
        <circle cx="116" cy="96" r="5" fill="#ffb5c8" opacity=".6" />
        <Gear id={g} />
      </g>
    </svg>
  )
}

/** A speech bubble for Spark. */
export function Speech({ children, style, right, up }: { children: ReactNode; style?: CSSProperties; right?: boolean; up?: boolean }) {
  return (
    <div className={`speech ${right ? 'r' : ''} ${up ? 'up' : ''}`} style={style}>
      {children}
    </div>
  )
}
