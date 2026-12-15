import { useState } from 'react'
import { PageHead, Reveal } from '../components/ui'
import { Robot, Speech } from '../components/scenes'
import { defaultBusiness, complete, useStore, type BusinessState } from '../store'
import { LogoMark } from './Business'

/** Class Expo wall: every team's pitch card, plus "Dragons' Den" style investing with €300 of pretend money. */

type Stall = { b: BusinessState; team: string; raised: number }
const mk = (name: string, tagline: string, idea: string, customer: string, price: number, unitCost: number, palette: number, shape: number, hook: string): BusinessState => ({
  ...defaultBusiness, name, tagline, idea, customer, price, unitCost, palette, shape,
  pitch: { hook, problem: '', solution: '', ask: '' },
})
const SAMPLE: Stall[] = [
  { team: 'Aoife, Cian, Niamh', raised: 700, b: mk('Wild Atlantic Wax', 'Ireland in a jar', 'hand-poured candles that smell like Irish places', 'parents buying Christmas presents', 6, 2.5, 1, 0, 'Ever smelled Connemara in your bedroom?') },
  { team: 'Oisín, Darragh', raised: 500, b: mk('Paws Café', 'Treats your dog would queue for', 'home-baked dog biscuits', 'dog owners at the Saturday market', 4, 1.2, 4, 3, 'Your dog deserves better than supermarket biscuits.') },
  { team: 'Róisín, Zofia, Matei', raised: 900, b: mk('Second Stitch', 'Old hoodies, new life', 'upcycled hoodies with hand-printed designs', 'students who care about fast fashion', 18, 7, 2, 1, 'The greenest hoodie is one that already exists.') },
  { team: 'Seán, Eoin', raised: 300, b: mk('Focail', 'Stickers as gaeilge', 'funny Irish-language laptop stickers', 'secondary students and Irish teachers', 2, 0.4, 3, 2, 'Cúpla focal, maximum craic.') },
  { team: 'Grace, Ava, Tadhg', raised: 600, b: mk('Stand Up', 'Your phone, at eye level', 'laser-cut wooden phone stands', 'students studying on video calls', 8, 3, 0, 1, 'Your neck called. It wants a break.') },
]
const TOKENS = 3
const TOKEN = 100

export default function Expo() {
  const me = useStore((s) => s.business)
  const myName = useStore((s) => s.name)
  const done = useStore((s) => !!s.done['expo:invest'])
  const [inv, setInv] = useState<number[]>([])
  const mine: Stall | null = me.name ? { team: `${myName || 'You'} (your team)`, raised: 0, b: me } : null
  const stalls = mine ? [mine, ...SAMPLE] : SAMPLE
  const left = TOKENS - inv.length
  const invest = (i: number) => {
    if (left <= 0 || (mine && i === 0)) return
    const n = [...inv, i]
    setInv(n)
    if (n.length === TOKENS && !done) complete('expo:invest', 30, 'Expo: you invested all €300')
  }
  const total = (i: number) => stalls[i].raised + inv.filter((x) => x === i).length * TOKEN
  const order = stalls.map((_, i) => i).sort((a, b) => total(b) - total(a))
  const margin = (b: BusinessState) => b.price - b.unitCost
  return (
    <>
      <PageHead kicker="Project · Unleashed Expo" title={<>The <em className="goldtext">Expo</em> wall</>} aside={
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6 }} className="hide-sm">
          <Robot size={120} mood="wow" />
          <Speech style={{ marginBottom: 80 }}>You're the investor now. Spend it wisely.</Speech>
        </div>
      }>
        <p style={{ maxWidth: 620, fontSize: 18 }}>
          Every team's €200 business, side by side. You have <b>€{TOKENS * TOKEN}</b> of pretend money to invest in €{TOKEN} chunks. You can't invest in your own team. Back the ideas you think would really sell.
        </p>
        <div className="row" style={{ gap: 8, marginTop: 14 }} aria-live="polite">
          {Array.from({ length: TOKENS }, (_, i) => (
            <span key={i} className="pill" style={{ background: i < left ? '#d8f65a' : 'rgba(21,18,31,.08)', color: '#15121f', fontWeight: 800, transition: 'all .3s' }}>€{TOKEN}</span>
          ))}
          <span className="small" style={{ fontWeight: 700 }}>{left ? `${left} left to invest` : 'All invested. See the leaderboard.'}</span>
        </div>
      </PageHead>
      <section className="wrap section">
        {!mine && (
          <div className="card lime" style={{ marginBottom: 20 }}>
            <b>Your team isn't on the wall yet.</b> Give your business a name in the <a href="#business">€200 project</a> and your pitch card appears here.
          </div>
        )}
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: 18 }}>
          {stalls.map((s, i) => {
            const own = !!mine && i === 0
            const mineN = inv.filter((x) => x === i).length
            return (
              <Reveal key={s.b.name + i} delay={i * 70} className={`card ${own ? 'navy on-navy' : ''}`} style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
                <div className="row" style={{ gap: 12, flexWrap: 'nowrap' }}>
                  <LogoMark b={s.b} size={64} />
                  <div style={{ minWidth: 0 }}>
                    <b style={{ fontSize: 19, display: 'block' }}>{s.b.name}</b>
                    <span className="small" style={{ opacity: 0.75 }}>{s.b.tagline}</span>
                  </div>
                </div>
                {s.b.pitch.hook && <p className="hand" style={{ fontSize: 22, margin: 0, lineHeight: 1.2 }}>"{s.b.pitch.hook}"</p>}
                <p className="small" style={{ margin: 0 }}>{s.b.idea ? <>Selling <b>{s.b.idea}</b>{s.b.customer ? <> to {s.b.customer}</> : null}.</> : 'Idea coming soon.'}</p>
                <div className="row" style={{ gap: 6 }}>
                  <span className="pill">€{s.b.price.toFixed(2)} each</span>
                  <span className="pill">€{margin(s.b).toFixed(2)} profit per sale</span>
                </div>
                <div className="row spread" style={{ marginTop: 4 }}>
                  <span className="tiny" style={{ opacity: 0.75 }}>{s.team}</span>
                  {own ? (
                    <span className="tiny" style={{ fontWeight: 800, color: 'var(--gold-hi)' }}>Your stall</span>
                  ) : (
                    <button className="btn-sm" onClick={() => invest(i)} disabled={left <= 0} style={mineN ? { background: '#d8f65a', color: '#15121f', boxShadow: 'inset 0 0 0 2px #15121f' } : undefined}>
                      {mineN ? `Invested €${mineN * TOKEN}` : `Invest €${TOKEN}`}
                    </button>
                  )}
                </div>
              </Reveal>
            )
          })}
        </div>
        <Reveal className="card" style={{ marginTop: 24 }}>
          <div className="label">Investment leaderboard</div>
          <h2 style={{ marginTop: 8 }}>Where the class put its money</h2>
          <div style={{ display: 'grid', gap: 10, marginTop: 10 }}>
            {order.map((i, r) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '28px minmax(0, 160px) 1fr 64px', gap: 10, alignItems: 'center' }}>
                <b className="serif">{r + 1}</b>
                <span className="small" style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{stalls[i].b.name}</span>
                <div style={{ height: 14, borderRadius: 99, background: 'rgba(21,18,31,.08)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${(total(i) / Math.max(1, total(order[0]))) * 100}%`, background: r === 0 ? 'linear-gradient(90deg,#7b3fe4,#d8f65a)' : '#b9a3ef', borderRadius: 99, transition: 'width .6s cubic-bezier(.2,.8,.2,1)' }} />
                </div>
                <b className="small" style={{ textAlign: 'right' }}>€{total(i)}</b>
              </div>
            ))}
          </div>
          <p className="tiny muted" style={{ marginTop: 12 }}>Sample classmates for the demo. In the pilot each class runs its own Expo wall, and the best teams pitch live at the Unleashed Expo in May.</p>
        </Reveal>
      </section>
    </>
  )
}
