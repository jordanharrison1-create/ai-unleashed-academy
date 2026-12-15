import { VIDEOS } from '../data/content'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { PageHead } from '../components/ui'
import { award, complete, setState, useStore, type BusinessState } from '../store'

const PRODUCTS = ['hand-poured candles', 'custom phone cases', 'revision flashcards', 'upcycled tote bags', 'dog treats', 'hot chocolate kits', 'GAA club keyrings', 'plant cuttings', 'friendship bracelets', 'study playlists and planners']
const CUSTOMERS = ['first years', 'parents at the Christmas market', 'local sports clubs', 'teachers', 'dog owners in town', 'Leaving Cert students', 'grandparents', 'tourists in summer']
const PALETTES = [
  ['#7b3fe4', '#d8f65a', '#ffffff'],
  ['#0f5257', '#f2b134', '#fff8e7'],
  ['#c23b3b', '#ffd6c9', '#2b1a1a'],
  ['#1d3557', '#a8dadc', '#f1faee'],
  ['#2b2b2b', '#ff6fb5', '#ffffff'],
]
const STEPS = [
  { id: 'idea', label: 'Idea' },
  { id: 'test', label: 'Test it' },
  { id: 'budget', label: '€200 budget' },
  { id: 'brand', label: 'Brand' },
  { id: 'site', label: 'Website prompt' },
  { id: 'pitch', label: '60-second pitch' },
]

const upd = (patch: Partial<BusinessState>) => setState((s) => ({ business: { ...s.business, ...patch } }))

export default function Business() {
  const b = useStore((s) => s.business)
  const done = useStore((s) => s.done)
  const [at, setAt] = useState(() => Math.max(0, STEPS.findIndex((s) => !done[`biz:${s.id}`])))
  const nDone = STEPS.filter((s) => done[`biz:${s.id}`]).length

  return (
    <>
      <PageHead scene="biz" video={VIDEOS.biz} kicker="Project 1 · 4 to 6 weeks" title={<>Launch a <em className="goldtext">€200</em> business</>}>
        <p style={{ maxWidth: 640 }}>
          Picks up right where the workshop left off. Use AI as your co-founder to go from idea to pitch. Everything saves as you
          go and becomes a TY portfolio piece.
        </p>
        <div className="row" style={{ gap: 6 }}>
          {STEPS.map((s, i) => (
            <button key={s.id} className={`btn-sm ${i === at ? '' : 'btn-ghost'}`} onClick={() => setAt(i)}>
              {done[`biz:${s.id}`] ? '✓ ' : `${i + 1}. `}
              {s.label}
            </button>
          ))}
          <span className="pill">{nDone} of {STEPS.length} done</span>
        </div>
      </PageHead>

      <section className="wrap grid section" style={{ paddingBottom: 0, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', alignItems: 'start' }}>
        <div className="card stack" key={at} style={{ animation: 'rise .45s ease both' }}>
          {at === 0 && <Idea b={b} next={() => setAt(1)} />}
          {at === 1 && <TestIt b={b} next={() => setAt(2)} />}
          {at === 2 && <Budget b={b} next={() => setAt(3)} />}
          {at === 3 && <Brand b={b} next={() => setAt(4)} />}
          {at === 4 && <Site b={b} next={() => setAt(5)} />}
          {at === 5 && <Pitch b={b} />}
        </div>
        <div style={{ position: 'sticky', top: 90 }}>
          <PitchCard b={b} />
        </div>
      </section>
    </>
  )
}

const totalOf = (b: BusinessState) => b.budget.reduce((a, x) => a + x.amount, 0)
const breakEven = (b: BusinessState) => (b.price > b.unitCost ? Math.ceil(totalOf(b) / (b.price - b.unitCost)) : Infinity)

function Idea({ b, next }: { b: BusinessState; next: () => void }) {
  const [spinning, setSpinning] = useState(false)
  const spin = () => {
    setSpinning(true)
    let n = 0
    const t = setInterval(() => {
      upd({ idea: PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)], customer: CUSTOMERS[Math.floor(Math.random() * CUSTOMERS.length)] })
      if (++n > 12) {
        clearInterval(t)
        setSpinning(false)
      }
    }, 70)
  }
  const ok = b.idea.trim().length > 2 && b.customer.trim().length > 2
  return (
    <>
      <h2>1. What will you sell, and to whom?</h2>
      <p>Stuck? Spin the idea machine, then make the idea your own. The best businesses solve a real problem for a specific group.</p>
      <button className="btn-gold" onClick={spin} disabled={spinning} style={{ alignSelf: 'start' }}>
        {spinning ? 'Spinning…' : 'Spin the idea machine'}
      </button>
      <div>
        <label htmlFor="idea">We will sell…</label>
        <input id="idea" value={b.idea} onChange={(e) => upd({ idea: e.target.value })} placeholder="e.g. hand-poured candles" />
      </div>
      <div>
        <label htmlFor="cust">…to</label>
        <input id="cust" value={b.customer} onChange={(e) => upd({ customer: e.target.value })} placeholder="e.g. parents at the Christmas market" />
      </div>
      <div className="feedback good small">
        <b>Your next prompt (your teacher can run it through the school-safe AI):</b> "We're TY students with €200. We want to sell {b.idea || '[your idea]'} to {b.customer || '[your customers]'}. List 5 problems these customers have that our product could solve. Keep each to one line. Don't suggest anything that needs a licence."
      </div>
      <button disabled={!ok} onClick={() => { complete('biz:idea', 40, '€200 project: chose an idea'); next() }}>Save idea →</button>
    </>
  )
}

const QUESTIONS: { q: string; good: boolean; why: string }[] = [
  { q: 'Would you buy this?', good: false, why: 'People say yes to be nice. A polite yes is not a sale.' },
  { q: 'When did you last buy something like this, and what did you pay?', good: true, why: 'Real past behaviour beats guesses about the future.' },
  { q: "Don't you think this is a great idea?", good: false, why: 'A leading question. You will only hear what you want to hear.' },
  { q: "What's the most annoying thing about getting this now?", good: true, why: 'You learn the real problem, which shapes your product.' },
]

function TestIt({ b, next }: { b: BusinessState; next: () => void }) {
  const sv = b.survey ?? { a: ['', '', '', '', ''], notes: ['', '', '', '', ''] }
  const [qa, setQa] = useState<Record<number, boolean>>({})
  const set = (i: number, k: 'a' | 'notes', v: string) => upd({ survey: { ...sv, [k]: sv[k].map((x, j) => (j === i ? v : x)) } })
  const yes = sv.a.filter((x) => x === 'yes').length
  const maybe = sv.a.filter((x) => x === 'maybe').length
  const asked = sv.a.filter(Boolean).length
  const verdict = asked < 5 ? null : yes >= 3 ? 'go' : yes + maybe >= 3 ? 'tweak' : 'rethink'
  return (
    <>
      <h2>2. Test it on real people</h2>
      <p>Before you spend a cent, talk to five people who could be your customers ({b.customer || 'your customers'}). Most new businesses fail because nobody wanted the thing. Find out now, for free.</p>
      <div className="label">Good question or bad question?</div>
      <div style={{ display: 'grid', gap: 6 }}>
        {QUESTIONS.map((x, i) => (
          <div key={i} className="row spread" style={{ gap: 8, flexWrap: 'nowrap', padding: '8px 10px', borderRadius: 10, background: i in qa ? (qa[i] === x.good ? 'rgba(79,154,28,.12)' : 'rgba(224,96,63,.12)') : 'var(--paper2)' }}>
            <span className="small" style={{ fontWeight: 600 }}>
              "{x.q}"{i in qa && <span className="muted" style={{ display: 'block', fontWeight: 400 }}>{x.why}</span>}
            </span>
            {!(i in qa) && (
              <span className="row" style={{ gap: 4, flexWrap: 'nowrap' }}>
                <button className="btn-sm" onClick={() => setQa((c) => ({ ...c, [i]: true }))}>Good</button>
                <button className="btn-sm" onClick={() => setQa((c) => ({ ...c, [i]: false }))}>Bad</button>
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="label" style={{ marginTop: 6 }}>Your five conversations</div>
      <div style={{ display: 'grid', gap: 8 }}>
        {sv.a.map((v, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: 'auto auto minmax(0,1fr)', gap: 8, alignItems: 'center' }}>
            <b className="small">#{i + 1}</b>
            <select aria-label={`Person ${i + 1}: would they buy at €${b.price}?`} value={v} onChange={(e) => set(i, 'a', e.target.value)} style={{ minHeight: 40 }}>
              <option value="">Would buy at €{b.price}?</option>
              <option value="yes">Yes, for real</option>
              <option value="maybe">Maybe</option>
              <option value="no">No</option>
            </select>
            <input aria-label={`What person ${i + 1} said`} value={sv.notes[i]} onChange={(e) => set(i, 'notes', e.target.value)} placeholder="What did they say? (no names)" />
          </div>
        ))}
      </div>
      {verdict && (
        <div className={`feedback ${verdict === 'go' ? 'good' : 'bad'}`}>
          <b>{yes} yes, {maybe} maybe, {5 - yes - maybe} no.</b>{' '}
          {verdict === 'go' ? 'Real demand. Go and plan your budget.' : verdict === 'tweak' ? 'Interest, but not sold. Read their notes: change the price, the product or who you sell to, then ask again.' : 'Not yet. That is a great result: you just saved €200. Go back to your idea and try a new angle.'}
        </div>
      )}
      <button disabled={asked < 5} onClick={() => { complete('biz:test', 40, `€200 project: tested the idea on 5 people (${yes} yes)`); next() }}>
        {asked < 5 ? `Record all 5 (${asked} so far)` : 'Save results →'}
      </button>
    </>
  )
}

function Budget({ b, next }: { b: BusinessState; next: () => void }) {
  const total = totalOf(b)
  const over = total > 200
  const be = breakEven(b)
  const setItem = (id: string, patch: Partial<{ label: string; amount: number }>) => upd({ budget: b.budget.map((x) => (x.id === id ? { ...x, ...patch } : x)) })
  return (
    <>
      <h2>3. Spend your €200</h2>
      <div className="card flat" style={{ background: over ? 'color-mix(in srgb, var(--bad) 12%, var(--paper))' : undefined }}>
        <div className="row spread">
          <b className="serif" style={{ fontSize: 34, color: over ? 'var(--bad)' : 'var(--ink)' }}>€{total}</b>
          <span className="small" style={{ fontWeight: 600 }}>{over ? `€${total - 200} over budget!` : `€${200 - total} left`}</span>
        </div>
        <div className="bar" style={{ height: 16 }}>
          <i style={{ width: `${Math.min(100, (total / 200) * 100)}%`, background: over ? 'var(--bad)' : 'var(--gold)' }} />
        </div>
      </div>
      {b.budget.map((x) => (
        <div key={x.id} className="grid" style={{ gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr) 48px 36px', gap: 10, alignItems: 'center' }}>
          <input aria-label="Budget item" value={x.label} onChange={(e) => setItem(x.id, { label: e.target.value })} />
          <input aria-label={`Amount for ${x.label}`} type="range" min={0} max={150} step={5} value={x.amount} onChange={(e) => setItem(x.id, { amount: +e.target.value })} style={{ padding: 0, border: 0, accentColor: '#7b3fe4' }} />
          <b>€{x.amount}</b>
          <button className="btn-sm btn-ghost" aria-label={`Remove ${x.label}`} onClick={() => upd({ budget: b.budget.filter((y) => y.id !== x.id) })} style={{ padding: 0, minHeight: 32, width: 32 }}>✕</button>
        </div>
      ))}
      <button className="btn-ghost btn-sm" style={{ alignSelf: 'start' }} onClick={() => upd({ budget: [...b.budget, { id: String(Date.now()), label: 'New item', amount: 0 }] })}>
        + Add item
      </button>
      <h3 style={{ marginTop: 8 }}>Will you make money?</h3>
      <div className="grid g2">
        <div>
          <label htmlFor="price">Selling price per item (€)</label>
          <input id="price" type="number" min={0} step={0.5} value={b.price} onChange={(e) => upd({ price: +e.target.value })} />
        </div>
        <div>
          <label htmlFor="uc">Cost to make each one (€)</label>
          <input id="uc" type="number" min={0} step={0.5} value={b.unitCost} onChange={(e) => upd({ unitCost: +e.target.value })} />
        </div>
      </div>
      <div className="feedback good">
        {Number.isFinite(be) ? (
          <>You make <b>€{(b.price - b.unitCost).toFixed(2)}</b> on each sale. Sell <b>{be}</b> to get your €{total} back. Everything after that is profit.</>
        ) : (
          <>Your price is lower than your cost, so every sale loses money. Raise the price or find cheaper materials.</>
        )}
      </div>
      {Number.isFinite(be) && total > 0 && <WhatIf total={total} margin={b.price - b.unitCost} be={be} />}
      <button disabled={over || total === 0 || !Number.isFinite(be)} onClick={() => { complete('biz:budget', 40, `€200 project: budget plan saved (€${total} of €200)`); next() }}>
        Lock in budget →
      </button>
    </>
  )
}

function WhatIf({ total, margin, be }: { total: number; margin: number; be: number }) {
  const max = Math.max(20, Math.ceil((be * 2) / 10) * 10)
  const [units, setUnits] = useState(Math.min(max, Math.round(be * 1.5)))
  const profit = units * margin - total
  const W = 520, H = 160, pad = 10
  const lo = -total, hi = max * margin - total
  const y = (v: number) => pad + ((hi - v) / (hi - lo || 1)) * (H - pad * 2)
  const x = (u: number) => (u / max) * W
  return (
    <div className="card sky" style={{ padding: 18 }}>
      <div className="label">What if?</div>
      <label htmlFor="units" style={{ display: 'block', marginTop: 10 }}>If you sell <b>{units}</b>…</label>
      <input id="units" type="range" min={0} max={max} value={units} onChange={(e) => setUnits(+e.target.value)} style={{ padding: 0, border: 0, accentColor: '#7b3fe4', width: '100%' }} />
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', marginTop: 6 }} role="img" aria-label={`Profit chart. Break even at ${be} sales.`}>
        <line x1={0} x2={W} y1={y(0)} y2={y(0)} stroke="#15121f" strokeOpacity=".35" strokeDasharray="4 4" />
        <polygon points={`${x(0)},${y(0)} ${x(be)},${y(0)} ${x(0)},${y(lo)}`} fill="#ff6b6b" fillOpacity=".25" />
        <polygon points={`${x(be)},${y(0)} ${x(max)},${y(0)} ${x(max)},${y(hi)}`} fill="#7ccf5a" fillOpacity=".3" />
        <line x1={x(0)} y1={y(lo)} x2={x(max)} y2={y(hi)} stroke="#7b3fe4" strokeWidth="3" />
        <circle cx={x(units)} cy={y(units * margin - total)} r="7" fill="#d8f65a" stroke="#15121f" strokeWidth="2" style={{ transition: 'cx .2s, cy .2s' }} />
        <text x={x(be) + 6} y={y(0) - 6} fontSize="12" fontWeight="700" fill="#15121f">Break even: {be}</text>
      </svg>
      <p style={{ margin: '8px 0 0', fontSize: 17 }}>
        {profit >= 0 ? <>You make <b style={{ color: '#2c7a2c' }}>€{profit.toFixed(0)} profit</b>.</> : <>You're still <b style={{ color: 'var(--bad)' }}>€{(-profit).toFixed(0)} down</b>. Sell {Math.max(0, be - units)} more to break even.</>}
      </p>
      <p className="tiny muted" style={{ margin: '4px 0 0' }}>Real businesses plan for the worst case. Would you still be OK if you only sold half?</p>
    </div>
  )
}

export function LogoMark({ b, size = 96 }: { b: BusinessState; size?: number }) {
  const [c1, c2, c3] = PALETTES[b.palette]
  const initials = (b.name || 'My Biz').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()
  const shapes = [
    <circle key="c" cx="50" cy="50" r="46" fill={c1} />,
    <rect key="r" x="4" y="4" width="92" height="92" rx="22" fill={c1} />,
    <path key="h" d="M50 4 L92 28 L92 72 L50 96 L8 72 L8 28 Z" fill={c1} />,
    <path key="b" d="M50 6 C80 6 94 22 94 50 C94 80 76 94 50 94 C22 94 6 78 6 50 C6 20 24 6 50 6 Z" fill={c1} transform="rotate(12 50 50)" />,
  ]
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-label={`${b.name || 'Business'} logo`}>
      {shapes[b.shape]}
      <circle cx="74" cy="26" r="9" fill={c2} />
      <text x="50" y="62" textAnchor="middle" fontSize="34" fontFamily="Fraunces, serif" fill={c3}>
        {initials}
      </text>
    </svg>
  )
}

function Brand({ b, next }: { b: BusinessState; next: () => void }) {
  const ok = b.name.trim().length > 1
  return (
    <>
      <h2>4. Build your brand</h2>
      <p>In the workshop, a pencil sketch became a brand. Here you set the rules an image AI will follow: name, line, colours and shape.</p>
      <div className="grid g2">
        <div>
          <label htmlFor="bn">Business name</label>
          <input id="bn" value={b.name} maxLength={24} onChange={(e) => upd({ name: e.target.value })} placeholder="Try the Prompt Gym challenge for ideas" />
        </div>
        <div>
          <label htmlFor="tl">Tagline</label>
          <input id="tl" value={b.tagline} maxLength={48} onChange={(e) => upd({ tagline: e.target.value })} placeholder="Short and memorable" />
        </div>
      </div>
      <div>
        <label>Colour palette</label>
        <div className="row">
          {PALETTES.map((p, i) => (
            <button key={i} aria-label={`Palette ${i + 1}`} onClick={() => upd({ palette: i })} style={{ padding: 4, background: 'transparent', boxShadow: b.palette === i ? 'inset 0 0 0 3px var(--gold)' : 'inset 0 0 0 2px var(--line)', borderRadius: 14 }}>
              {p.map((c) => (
                <i key={c} style={{ width: 24, height: 32, background: c, display: 'inline-block', borderRadius: 6, border: '1px solid rgba(0,0,0,.1)' }} />
              ))}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label>Logo shape</label>
        <div className="row">
          {[0, 1, 2, 3].map((i) => (
            <button key={i} aria-label={`Shape ${i + 1}`} onClick={() => upd({ shape: i })} style={{ padding: 4, background: 'transparent', boxShadow: b.shape === i ? 'inset 0 0 0 3px var(--gold)' : 'inset 0 0 0 2px var(--line)', borderRadius: 14 }}>
              <LogoMark b={{ ...b, shape: i }} size={52} />
            </button>
          ))}
        </div>
      </div>
      <button disabled={!ok} onClick={() => { complete('biz:brand', 40, '€200 project: brand created'); next() }}>Save brand →</button>
    </>
  )
}

function Site({ b, next }: { b: BusinessState; next: () => void }) {
  const [copied, setCopied] = useState(false)
  const [c1, c2] = PALETTES[b.palette]
  const prompt = `GOAL: Build a one-page website for "${b.name || 'our business'}", a student business selling ${b.idea || 'our product'}.

RETURN FORMAT: A single page with a hero section showing the tagline "${b.tagline || '…'}", 3 product cards with prices (€${b.price.toFixed(2)} each), a short "Our story" section and an order form. Use ${c1} and ${c2} as the main colours.

WARNINGS: No login, no online payments (we take cash at school), no stock photos of people. Keep all text under 150 words. Make it work well on phones.

CONTEXT DUMP: We are Transition Year students in Ireland with a €200 budget. Our customers are ${b.customer || 'local people'}. We want it to feel friendly, local and trustworthy.`
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(prompt)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }
  return (
    <>
      <h2>5. Your website prompt</h2>
      <p>We wrote it with the four parts from Prompt Gym, using everything you've saved. Your teacher can paste it into a website builder like Lovable to generate your site.</p>
      <div className="grid g2" style={{ alignItems: 'start' }}>
        <pre className="card flat" style={{ whiteSpace: 'pre-wrap', font: '13px/1.6 ui-monospace, monospace', margin: 0 }}>{prompt}</pre>
        <SitePreview b={b} />
      </div>
      <div className="row">
        <button className="btn-ghost" onClick={copy}>{copied ? 'Copied' : 'Copy prompt'}</button>
        <button onClick={() => { complete('biz:site', 40, '€200 project: website prompt ready'); next() }}>Done →</button>
      </div>
      <p className="tiny muted" style={{ margin: 0 }}>Students under 16 don't sign up to outside AI tools. The teacher runs the builder, or it runs through the school-safe gateway.</p>
    </>
  )
}

function SitePreview({ b }: { b: BusinessState }) {
  const [c1, c2, c3] = PALETTES[b.palette]
  const dark = (h: string) => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 140 }
  const ink = dark(c3) ? '#fff' : '#15121f'
  const name = b.name || 'Your business'
  return (
    <div aria-label="Website preview" style={{ borderRadius: 16, overflow: 'hidden', boxShadow: '0 14px 40px rgba(40,20,90,.22)', border: '1px solid rgba(21,18,31,.15)', background: c3, color: ink, animation: 'rise .5s ease both' }}>
      <div className="row" style={{ gap: 6, padding: '8px 12px', background: '#e9e4f5', flexWrap: 'nowrap' }}>
        {['#ff6b6b', '#ffc24b', '#7ccf5a'].map((c) => <i key={c} style={{ width: 10, height: 10, borderRadius: 99, background: c }} />)}
        <span className="tiny" style={{ marginLeft: 8, background: '#fff', borderRadius: 99, padding: '2px 10px', color: '#6b6385', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{name.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'yourbusiness'}.ie</span>
      </div>
      <div style={{ background: c1, color: dark(c1) ? '#fff' : '#15121f', padding: '22px 18px' }}>
        <div className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>
          <LogoMark b={b} size={40} />
          <b style={{ fontSize: 20 }}>{name}</b>
        </div>
        <p style={{ margin: '10px 0 12px', fontSize: 15, opacity: 0.9 }}>{b.tagline || 'Your tagline goes here'}</p>
        <span style={{ display: 'inline-block', background: c2, color: dark(c2) ? '#fff' : '#15121f', borderRadius: 99, padding: '6px 14px', fontWeight: 800, fontSize: 13 }}>Order now</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, padding: 14 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ borderRadius: 10, background: dark(c3) ? 'rgba(255,255,255,.08)' : '#fff', boxShadow: '0 1px 0 rgba(0,0,0,.08)', padding: 8, animation: `rise .5s ${0.1 + i * 0.08}s ease both` }}>
            <div style={{ height: 42, borderRadius: 8, background: `linear-gradient(135deg, ${c1}, ${c2})`, opacity: 0.85 }} />
            <div className="tiny" style={{ fontWeight: 700, marginTop: 6 }}>Item {i + 1}</div>
            <div className="tiny">€{b.price.toFixed(2)}</div>
          </div>
        ))}
      </div>
      <div style={{ padding: '0 14px 14px' }}>
        <div className="tiny" style={{ fontWeight: 800 }}>Our story</div>
        <div className="tiny" style={{ opacity: 0.75 }}>TY students selling {b.idea || 'something brilliant'} to {b.customer || 'people like you'}.</div>
      </div>
      <div className="tiny" style={{ textAlign: 'center', padding: 6, background: 'rgba(0,0,0,.06)' }}>A rough preview. The real builder will make its own version.</div>
    </div>
  )
}

function Pitch({ b }: { b: BusinessState }) {
  const p = b.pitch
  const set = (k: keyof typeof p, v: string) => upd({ pitch: { ...p, [k]: v } })
  const text = [p.hook, p.problem, p.solution, p.ask].filter(Boolean).join(' ')
  const words = text.split(/\s+/).filter(Boolean).length
  const secs = Math.round((words / 150) * 60)
  const [prompter, setPrompter] = useState(false)
  const fields: [keyof typeof p, string, string][] = [
    ['hook', 'Hook (grab them in 5 seconds)', 'Ever smelled the Wild Atlantic Way… in your bedroom?'],
    ['problem', 'The problem', 'Christmas presents for parents are always the same boring stuff.'],
    ['solution', 'Your solution', 'We hand-pour candles that smell like Irish places, for €6.'],
    ['ask', 'The ask', 'Find us at the Christmas market on the 14th. First 20 get a free mini candle.'],
  ]
  return (
    <>
      <h2>6. Your 60-second pitch</h2>
      {fields.map(([k, l, ph]) => (
        <div key={k}>
          <label htmlFor={`p-${k}`}>{l}</label>
          <textarea id={`p-${k}`} rows={2} style={{ minHeight: 64 }} value={p[k]} placeholder={ph} onChange={(e) => set(k, e.target.value)} />
        </div>
      ))}
      <div className="card flat">
        <div className="row spread small" style={{ fontWeight: 600 }}>
          <span>{words} words · about {secs} seconds out loud</span>
          <span style={{ color: secs > 60 ? 'var(--bad)' : secs >= 40 ? 'var(--good)' : 'var(--muted)' }}>{secs > 60 ? 'Too long, cut it down' : secs >= 40 ? 'Perfect length' : 'Aim for 40 to 60 seconds'}</span>
        </div>
        <div className="bar" style={{ marginTop: 6 }}>
          <i style={{ width: `${Math.min(100, (secs / 60) * 100)}%`, background: secs > 60 ? 'var(--bad)' : 'var(--gold)' }} />
        </div>
      </div>
      <div className="row">
        <button className="btn-ghost" disabled={words < 10} onClick={() => setPrompter(true)}>Practise with teleprompter</button>
        <button disabled={secs < 20 || secs > 75} onClick={() => { complete('biz:pitch', 80, '€200 project: pitch finished'); award('founder', 'Founder') }}>
          Finish my pitch
        </button>
        <a className="btn btn-gold" href="#expo">See the class Expo wall →</a>
      </div>
      {prompter && createPortal(<Teleprompter text={text} close={() => setPrompter(false)} />, document.body)}
    </>
  )
}

function Teleprompter({ text, close }: { text: string; close: () => void }) {
  const box = useRef<HTMLDivElement>(null)
  const [t, setT] = useState(0)
  useEffect(() => {
    const start = performance.now()
    let raf = 0
    const loop = (now: number) => {
      const el = box.current
      const s = (now - start) / 1000
      setT(s)
      if (el) el.scrollTop = (s / 60) * (el.scrollHeight - el.clientHeight) * 1.05
      if (s < 63) raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])
  return (
    <div className="cover" role="dialog" aria-label="Teleprompter">
      <div className="row spread" style={{ padding: 16 }}>
        <span className="serif" style={{ fontSize: 28, color: t > 60 ? '#ff8a80' : 'var(--gold)' }}>{Math.max(0, 60 - Math.floor(t))}s</span>
        <button className="btn-gold" onClick={close}>Close</button>
      </div>
      <div ref={box} style={{ overflow: 'hidden', padding: '30vh clamp(20px, 8vw, 120px)', fontSize: 'clamp(28px, 4.5vw, 52px)', lineHeight: 1.4, fontWeight: 600 }}>
        {text}
        <div style={{ height: '40vh' }} />
      </div>
      <div />
    </div>
  )
}

function PitchCard({ b }: { b: BusinessState }) {
  const [c1, c2, c3] = PALETTES[b.palette]
  const be = breakEven(b)
  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
      <div style={{ background: c1, color: c3, padding: 24, display: 'flex', gap: 16, alignItems: 'center' }}>
        <div style={{ background: '#fff', borderRadius: 20, padding: 6, flex: 'none' }}>
          <LogoMark b={b} size={84} />
        </div>
        <div>
          <h2 style={{ margin: 0, color: c3 }}>{b.name || 'Your business'}</h2>
          <p style={{ margin: 0, opacity: 0.9 }}>{b.tagline || 'Your tagline goes here'}</p>
        </div>
      </div>
      <div style={{ padding: 20 }} className="stack">
        <p className="pill" style={{ background: c2, color: '#1d0e3c' }}>Live pitch card</p>
        <p>
          <b>What:</b> {b.idea || '…'}
          <br />
          <b>For:</b> {b.customer || '…'}
        </p>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 8, textAlign: 'center' }}>
          <Fig n={`€${totalOf(b)}`} l="startup spend" />
          <Fig n={`€${b.price.toFixed(2)}`} l="price" />
          <Fig n={Number.isFinite(be) ? String(be) : '—'} l="sales to break even" />
        </div>
        {b.pitch.hook && <blockquote style={{ margin: 0, padding: '10px 14px', borderLeft: `4px solid ${c1}`, background: 'var(--paper2)', borderRadius: 8, fontStyle: 'italic' }}>"{b.pitch.hook}"</blockquote>}
        <p className="tiny muted" style={{ margin: 0 }}>This card goes into the student's TY portfolio export.</p>
      </div>
    </div>
  )
}

function Fig({ n, l }: { n: string; l: string }) {
  return (
    <div style={{ background: 'var(--paper2)', borderRadius: 12, padding: '10px 4px' }}>
      <div className="serif" style={{ fontSize: 24 }}>{n}</div>
      <div className="tiny muted">{l}</div>
    </div>
  )
}
