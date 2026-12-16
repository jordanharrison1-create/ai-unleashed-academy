import { useMemo, useState } from 'react'
import { Icon, Mark, PageHead, Reveal } from '../components/ui'
import { MODULES } from '../data/content'
import { useBackend } from '../api/client'
import { createClass } from '../api/sync'

/** Teacher class setup: a class code, a dated term plan that skips the usual breaks, and a join poster to print. */

// Usual 2027 spring-term breaks. Schools vary, so the page says to check.
const BREAKS: [string, string, string][] = [
  ['2027-02-15', '2027-02-19', 'February mid-term'],
  ['2027-03-22', '2027-04-02', 'Easter holidays'],
]

function code(name: string) {
  let h = 7
  for (const c of name.trim().toUpperCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = ''
  for (let i = 0; i < 4; i++) {
    out += A[h % A.length]
    h = Math.floor(h / A.length) + i * 977
  }
  return `UNL-${out}`
}

const fmt = (d: Date) => d.toLocaleDateString('en-IE', { weekday: 'short', day: 'numeric', month: 'short' })

export default function ClassSetup() {
  const b = useBackend((x) => x)
  const teacherIn = b.status === 'online' && b.me?.user?.kind === 'teacher'
  const realCls = teacherIn ? b.classes.find((c) => c.id === b.activeClass) ?? null : null
  const [name, setName] = useState(realCls?.name ?? 'TY Group A')
  const [saving, setSaving] = useState(false)
  const [start, setStart] = useState('2027-01-11')
  const [perWeek, setPerWeek] = useState(1)
  const [project, setProject] = useState(true)
  const [msg, setMsg] = useState('')
  // A signed-in teacher's class has a real code from the server; the demo makes one up from the name.
  const isReal = !!realCls && realCls.name === name
  const classCode = isReal ? realCls!.code : code(name || 'class')
  const save = async () => {
    setSaving(true)
    try {
      await createClass(name || 'My class')
      setMsg('')
    } catch (e) {
      setMsg((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const plan = useMemo(() => {
    const items = MODULES.map((m) => ({ title: m.title, tag: `Module ${m.n}`, lab: m.activity, lessons: Math.max(1, Math.round(m.minutes / 40)) }))
    if (project) items.push({ title: '€200 business project', tag: 'Project', lab: 'Idea, budget, brand, pitch', lessons: 3 })
    items.push({ title: 'Showcase and portfolio', tag: 'Finale', lab: 'Print portfolios and certificates', lessons: 1 })
    // Lesson slots: weekly from the start date (Mon, plus Thu when twice a week), skipping breaks
    const slots: Date[] = []
    const d = new Date(start + 'T12:00:00')
    const inBreak = (x: Date) => BREAKS.some(([a, b]) => x >= new Date(a + 'T00:00:00') && x <= new Date(b + 'T23:59:59'))
    const need = items.reduce((a, x) => a + x.lessons, 0)
    let guard = 0
    while (slots.length < need && guard++ < 400) {
      const day = d.getDay()
      const ok = perWeek === 1 ? day === 1 : day === 1 || day === 4
      if (ok && !inBreak(d)) slots.push(new Date(d))
      d.setDate(d.getDate() + 1)
    }
    let k = 0
    return items.map((x) => {
      const from = slots[k]
      const to = slots[k + x.lessons - 1]
      k += x.lessons
      return { ...x, from, to }
    })
  }, [start, perWeek, project])
  const last = plan[plan.length - 1]?.to

  const print = () => {
    try {
      window.print()
    } catch {
      setMsg('Printing is blocked in this preview. It works once the portal is hosted.')
    }
  }

  return (
    <>
      <PageHead kicker="Teacher · Class setup" title={<>Set up your class in <em className="goldtext">two minutes</em></>}>
        <p style={{ maxWidth: 620, fontSize: 18 }}>
          Name your class, pick when you start, and the Academy builds a dated plan for the term and a join code for your students. No student emails or passwords needed.
        </p>
      </PageHead>
      <section className="wrap section grid g2" style={{ alignItems: 'start' }}>
        <div className="stack">
          <div className="card stack no-print">
            <div className="label">Your class</div>
            <label className="stack" style={{ gap: 6 }}>
              <b>Class name</b>
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={30} />
            </label>
            <label className="stack" style={{ gap: 6 }}>
              <b>First lesson</b>
              <input type="date" value={start} onChange={(e) => e.target.value && setStart(e.target.value)} />
            </label>
            <div>
              <b>AI lessons per week</b>
              <div className="row" style={{ gap: 8, marginTop: 8 }}>
                {[1, 2].map((n) => (
                  <button key={n} className="btn-sm" aria-pressed={perWeek === n} onClick={() => setPerWeek(n)} style={{ background: perWeek === n ? '#d8f65a' : undefined, color: perWeek === n ? '#15121f' : undefined, boxShadow: perWeek === n ? 'inset 0 0 0 2px #15121f' : undefined }}>
                    {n === 1 ? 'Once a week' : 'Twice a week'}
                  </button>
                ))}
              </div>
            </div>
            <label style={{ display: 'grid', gridTemplateColumns: '22px 1fr', gap: 10, alignItems: 'center', fontWeight: 600 }}>
              <input type="checkbox" checked={project} onChange={(e) => setProject(e.target.checked)} style={{ width: 22, height: 22, minHeight: 0, padding: 0, margin: 0, accentColor: '#7b3fe4' }} />
              Include the €200 business project (3 lessons)
            </label>
          </div>
          <Reveal className="card" style={{ background: 'var(--navy)', color: '#fff', textAlign: 'center' }}>
            <Mark size={56} style={{ margin: '0 auto' }} />
            <div className="tiny" style={{ letterSpacing: '.16em', textTransform: 'uppercase', fontWeight: 800, color: '#d8f65a', marginTop: 8 }}>Join {name || 'your class'}</div>
            <div className="serif" style={{ fontSize: 'clamp(40px, 6vw, 60px)', lineHeight: 1.05, marginTop: 6, letterSpacing: '.04em' }}>{classCode}</div>
            <ol style={{ textAlign: 'left', maxWidth: 360, margin: '14px auto 0', lineHeight: 1.7 }}>
              <li>Open the AI Unleashed Academy</li>
              <li>Type this <b>class code</b> on the welcome screen</li>
              <li>Use your first name only</li>
            </ol>
            {teacherIn && !isReal ? (
              <button className="btn-gold no-print" style={{ marginTop: 14 }} onClick={() => void save()} disabled={saving}>
                {saving ? 'Creating…' : 'Create this class and get its real code'}
              </button>
            ) : (
              <button className="btn-gold no-print" style={{ marginTop: 14 }} onClick={print}>
                Print the join poster and plan
              </button>
            )}
            {!teacherIn && <p className="tiny no-print" style={{ color: 'var(--soft)', marginTop: 8 }}>Demo code. Teachers who sign in get a real code students can join with.</p>}
            {msg && <p className="small" style={{ color: 'var(--soft)' }}>{msg}</p>}
          </Reveal>
        </div>
        <Reveal className="card">
          <div className="row spread">
            <div>
              <div className="label">Term plan</div>
              <h2 style={{ marginTop: 8 }}>{plan.reduce((a, x) => a + x.lessons, 0)} lessons{last ? `, finishing ${fmt(last)}` : ''}</h2>
            </div>
          </div>
          <div style={{ display: 'grid', gap: 6, marginTop: 10 }}>
            {plan.map((x, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '112px minmax(0,1fr)', gap: 12, alignItems: 'center', padding: '8px 10px', borderRadius: 12, background: i % 2 ? 'transparent' : 'rgba(123,63,228,.06)' }}>
                <span className="small" style={{ fontWeight: 800 }}>
                  {x.from ? fmt(x.from) : '—'}
                  {x.to && x.from && x.to.getTime() !== x.from.getTime() ? <span className="muted" style={{ display: 'block', fontWeight: 600 }}>to {fmt(x.to)}</span> : null}
                </span>
                <span>
                  <span className="pill" style={{ marginRight: 6 }}>{x.tag}</span>
                  <b>{x.title}</b>
                  <span className="small muted" style={{ display: 'block' }}>{x.lab}{x.lessons > 1 ? ` · ${x.lessons} lessons` : ''}</span>
                </span>
              </div>
            ))}
          </div>
          <p className="tiny muted" style={{ marginTop: 10 }}>
            <Icon id="check" size={12} /> Skips the usual February mid-term and Easter holidays. Check your own school calendar.
          </p>
        </Reveal>
      </section>
    </>
  )
}
