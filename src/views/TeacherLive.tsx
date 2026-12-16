import { useCallback, useEffect, useState } from 'react'
import { Icon, Reveal } from '../components/ui'
import { useBackend, type AiLogRow, type RosterEntry } from '../api/client'
import { createClass, exportStudentUrl, getAiLog, getRoster, removeStudent, setActiveClass } from '../api/sync'
import { withDefaults, type State } from '../store'

// The live side of the teacher dashboard: real classes, real students, real AI activity.
// Only shown when the portal runs with its server and a teacher is signed in.

export function useTeacherLive() {
  const b = useBackend((x) => x)
  const signedIn = b.status === 'online' && b.me?.user?.kind === 'teacher'
  const cls = signedIn ? b.classes.find((c) => c.id === b.activeClass) ?? null : null
  const [roster, setRoster] = useState<RosterEntry[] | null>(null)
  const reload = useCallback(() => {
    if (!cls) return setRoster(null)
    getRoster(cls.id).then(setRoster).catch(() => null)
  }, [cls?.id]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    reload()
    if (!cls) return
    const t = setInterval(reload, 20_000)
    return () => clearInterval(t)
  }, [reload, cls])
  return { online: b.status === 'online', signedIn, cls, roster, reload, config: b.config }
}

export function lastSeenLabel(t: number | null) {
  if (!t) return 'Not yet'
  const mins = (Date.now() - t) / 60_000
  const d = new Date(t)
  const now = new Date()
  if (mins < 10) return 'Now'
  if (d.toDateString() === now.toDateString()) return 'Today'
  const days = Math.floor((now.setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 86_400_000)
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  return 'Last week'
}

export const rosterState = (r: RosterEntry): State => withDefaults({ ...(r.state as Partial<State>), name: r.name })

/** Class picker, code and "new class", or a prompt to sign in. */
export function LiveClassBar() {
  const b = useBackend((x) => x)
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  if (b.status !== 'online') return null
  if (b.me?.user?.kind !== 'teacher')
    return (
      <div className="wrap" style={{ paddingTop: 16 }}>
        <div className="card lime row spread">
          <span><b>You're looking at the demo class.</b> Sign in with your school account to set up your real class.</span>
          <a className="btn btn-sm" href="#welcome">Teacher sign-in</a>
        </div>
      </div>
    )
  const make = async () => {
    setBusy(true)
    try {
      await createClass(name || 'TY Group A')
      setName('')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="wrap" style={{ paddingTop: 16 }}>
      <div className="card row spread" style={{ gap: 12 }}>
        {b.classes.length ? (
          <label className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>
            <b className="small">Class</b>
            <select value={b.activeClass ?? ''} onChange={(e) => setActiveClass(e.target.value)} style={{ minWidth: 180 }}>
              {b.classes.map((c) => (
                <option key={c.id} value={c.id}>{c.name} · {c.code}</option>
              ))}
            </select>
          </label>
        ) : (
          <span><b>Welcome, {b.me.user.name.split(' ')[0]}.</b> Make your first class to get a join code for your students.</span>
        )}
        <div className="row" style={{ gap: 8 }}>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New class name" maxLength={40} style={{ width: 190 }} aria-label="New class name" />
          <button className="btn-sm btn-gold" onClick={() => void make()} disabled={busy}>{busy ? 'Making…' : 'New class'}</button>
        </div>
      </div>
    </div>
  )
}

/** Roster admin: comeback codes, GDPR export and delete. */
export function ManageStudents({ classId, roster, reload }: { classId: string; roster: RosterEntry[]; reload: () => void }) {
  const [confirm, setConfirm] = useState<string | null>(null)
  return (
    <Reveal className="card">
      <div className="row spread">
        <div className="label">Students and their data</div>
        <Icon id="shield" size={22} style={{ color: 'var(--gold)' }} />
      </div>
      <p className="small muted" style={{ marginTop: 6 }}>
        Only a first name is stored. A student who changes device types the class code, their name and their comeback code. Data is deleted automatically after the school year. Use Export for a data access request and Remove for an erasure request.
      </p>
      {roster.length === 0 ? (
        <p className="small"><b>No students yet.</b> Share your class code and they'll appear here as they join.</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="small" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left' }}><th>Name</th><th>Joined with</th><th>Comeback code</th><th>Last seen</th><th /></tr>
            </thead>
            <tbody>
              {roster.map((r) => (
                <tr key={r.id} style={{ borderTop: '1px solid var(--line)' }}>
                  <td style={{ padding: '8px 6px' }}><b>{r.name}</b></td>
                  <td>{r.signIn === 'code' ? 'Class code' : r.signIn === 'google' ? 'Google' : 'Microsoft'}</td>
                  <td style={{ letterSpacing: '.08em', fontWeight: 700 }}>{r.comeback}</td>
                  <td>{lastSeenLabel(r.lastSeen)}</td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <a className="btn-sm btn-ghost btn" href={exportStudentUrl(classId, r.id)} download>Export</a>{' '}
                    {confirm === r.id ? (
                      <button className="btn-sm" style={{ background: '#b0533f', color: '#fff' }} onClick={() => void removeStudent(classId, r.id).then(() => { setConfirm(null); reload() })}>Delete for good</button>
                    ) : (
                      <button className="btn-sm btn-ghost" onClick={() => setConfirm(r.id)}>Remove</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Reveal>
  )
}

const FLAG_LABEL: Record<string, string> = { 'self-harm': 'Wellbeing concern', explicit: 'Blocked: explicit', dangerous: 'Blocked: unsafe', 'personal-data': 'Personal details removed', bullying: 'Possible unkindness' }

/** Every live AI exchange in the class, with safety flags first. */
export function AiActivity({ classId }: { classId: string }) {
  const [log, setLog] = useState<AiLogRow[] | null>(null)
  useEffect(() => {
    const load = () => getAiLog(classId).then(setLog).catch(() => null)
    load()
    const t = setInterval(load, 30_000)
    return () => clearInterval(t)
  }, [classId])
  const flagged = (log ?? []).filter((l) => l.flags.length)
  return (
    <Reveal className="card">
      <div className="row spread">
        <div className="label">Live AI activity</div>
        {flagged.length > 0 && <span className="pill" style={{ background: '#ffe0d4' }}>{flagged.length} flagged</span>}
      </div>
      <p className="small muted" style={{ marginTop: 6 }}>Every prompt sent through the school-safe gateway, with personal details already removed. Wellbeing concerns never reach the AI: the student is shown Childline and Text About It straight away. Follow up in line with your school's child safeguarding statement.</p>
      {!log ? <p className="small muted">Loading…</p> : log.length === 0 ? <p className="small">No live AI use yet. Switch on <b>Live AI answers</b> in Safety controls when you're ready.</p> : (
        <div className="stack" style={{ maxHeight: 420, overflowY: 'auto', gap: 10 }}>
          {[...flagged, ...log.filter((l) => !l.flags.length)].slice(0, 60).map((l) => (
            <div key={l.id} className="card flat" style={{ padding: 12, boxShadow: l.flags.includes('self-harm') ? 'inset 0 0 0 2px #b0533f' : undefined }}>
              <div className="row spread small"><b>{l.name ?? 'Removed student'}</b><span className="muted">{new Date(l.created_at).toLocaleString('en-IE', { weekday: 'short', hour: '2-digit', minute: '2-digit' })} · {l.feature}</span></div>
              {l.flags.length > 0 && <div className="row" style={{ gap: 6, marginTop: 6 }}>{l.flags.map((f) => <span key={f} className="pill tiny" style={{ background: f === 'self-harm' ? '#ffd6cc' : '#fff3c4' }}>{FLAG_LABEL[f] ?? f}</span>)}</div>}
              <p className="small" style={{ margin: '6px 0 0' }}><b>Prompt:</b> {l.prompt}</p>
              <p className="small muted" style={{ margin: '4px 0 0', whiteSpace: 'pre-wrap' }}>{l.reply.slice(0, 280)}{l.reply.length > 280 ? '…' : ''}</p>
            </div>
          ))}
        </div>
      )}
    </Reveal>
  )
}
