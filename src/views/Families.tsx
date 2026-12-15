import { useState } from 'react'
import { Icon, PageHead, Reveal } from '../components/ui'
import { Robot, Speech } from '../components/scenes'

/** Printable packs for parents/guardians and for school staff. Builds trust, which is what principals need before a pilot. */

const LEARN = [
  ['What AI really is', 'Pattern-spotting and prediction, not magic and not a mind.'],
  ['Prompting well', 'Goal, Return Format, Warnings, Context Dump: the workshop formula.'],
  ['Checking the truth', 'Find, Check, Judge, Cite, Reference. Spotting hallucinations and fakes.'],
  ['Fairness and the planet', 'Why AI can be biased, and what it costs in energy.'],
  ['Honesty in school', 'The exam rules on AI, and keeping an AI Use Log.'],
]
const SAFE = [
  ['No outside accounts', 'Students never sign up to ChatGPT or similar tools through the Academy. The digital age of consent in Ireland is 16.'],
  ['A school-safe gateway', 'Every AI feature runs through a filtered gateway the school controls, set up so student data is never used to train AI models.'],
  ['Teacher-led', 'Teachers see progress and can review what students asked. Nothing is public.'],
  ['Minimal data', 'A first name and progress. No photos leave the device: the webcam lab runs entirely in the browser.'],
]
const TALK = [
  'Show me something you made with AI this week. How did you check it was right?',
  'Can you find a photo online today that might be AI-generated? What gives it away?',
  'Which job in our family could AI help with, and which part should stay human?',
  "When is using AI for homework fine, and when is it cheating? Where's the line?",
  'Ask a chatbot something you already know a lot about. Did it get anything wrong?',
]
const STAFF = [
  ['AI predicts, it does not know', 'Chatbots generate the most likely words. They can be fluent and wrong at the same time.'],
  ['Check before you trust', 'Treat AI output as a first draft from a confident stranger. Verify facts against a real source.'],
  ['Protect student data', 'Never paste names, grades or personal details into a public AI tool.'],
  ['Coursework rules', 'SEC guidance: AI material must be referenced and agreed in advance, or it is treated as plagiarism.'],
  ['Model good use', 'Show students how you use AI to plan and where you choose not to. They copy what they see.'],
]

export default function Families() {
  const [tab, setTab] = useState<'parents' | 'staff'>('parents')
  const [msg, setMsg] = useState('')
  const print = () => {
    try {
      window.print()
    } catch {
      setMsg('Printing is blocked in this preview. It works once the portal is hosted.')
    }
  }
  return (
    <>
      <PageHead kicker="For parents, guardians and staff" title={<>AI, explained for <em className="goldtext">the grown-ups</em></>} aside={
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6 }} className="hide-sm">
          <Robot size={120} mood="happy" />
          <Speech style={{ marginBottom: 80 }}>One page each. Print it, share it, stick it on the fridge.</Speech>
        </div>
      }>
        <p style={{ maxWidth: 620, fontSize: 18 }}>
          What students learn in the Academy, how it keeps them safe, and easy ways to keep the conversation going at home and in the staffroom.
        </p>
        <div className="row no-print" style={{ gap: 8, marginTop: 20 }} role="tablist">
          {(['parents', 'staff'] as const).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} className="btn-sm" onClick={() => setTab(t)} style={{ background: tab === t ? '#d8f65a' : undefined, color: tab === t ? '#15121f' : undefined, boxShadow: tab === t ? 'inset 0 0 0 2px #15121f' : undefined }}>
              {t === 'parents' ? 'Parent & guardian pack' : 'Staff starter'}
            </button>
          ))}
          <button className="btn-ghost btn-sm" onClick={print}>
            Print this page
          </button>
        </div>
        {msg && <p className="small">{msg}</p>}
      </PageHead>
      {tab === 'parents' ? (
        <section className="wrap section stack" style={{ gap: 28 }}>
          <div className="grid g2" style={{ alignItems: 'start' }}>
            <Reveal className="card stack">
              <div className="label">What your child learns</div>
              {LEARN.map(([h, t], i) => (
                <div key={h} style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 12 }}>
                  <span className="serif goldtext" style={{ fontSize: 28, lineHeight: 1 }}>{i + 1}</span>
                  <div><b>{h}.</b> {t}</div>
                </div>
              ))}
            </Reveal>
            <Reveal className="card lime stack" delay={100}>
              <div className="label">How we keep them safe</div>
              {SAFE.map(([h, t]) => (
                <div key={h} style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 10 }}>
                  <Icon id="check" size={20} stroke={2.6} />
                  <div><b>{h}.</b> {t}</div>
                </div>
              ))}
            </Reveal>
          </div>
          <Reveal className="card">
            <div className="label">Five dinner-table questions</div>
            <h2 style={{ marginTop: 8 }}>Keep the conversation going at home</h2>
            <div className="grid g2" style={{ marginTop: 10 }}>
              {TALK.map((t, i) => (
                <div key={i} className="note" style={{ fontSize: 21, transform: `rotate(${i % 2 ? 0.6 : -0.6}deg)` }}>{t}</div>
              ))}
            </div>
          </Reveal>
          <Reveal className="card sky">
            <div className="label">Family challenge</div>
            <h2 style={{ marginTop: 8 }}>Play AI or Real? together</h2>
            <p style={{ margin: 0 }}>
              Your child gets five new rounds every day. Ask them to play one round with you and explain how they decided.
            </p>
          </Reveal>
        </section>
      ) : (
        <section className="wrap section stack" style={{ gap: 28 }}>
          <div className="grid g2" style={{ alignItems: 'start' }}>
            <Reveal className="card stack">
              <div className="label">AI literacy in 10 minutes</div>
              <h2 style={{ margin: 0 }}>Five things every teacher should know</h2>
              {STAFF.map(([h, t], i) => (
                <div key={h} style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 12 }}>
                  <span className="serif goldtext" style={{ fontSize: 28, lineHeight: 1 }}>{i + 1}</span>
                  <div><b>{h}.</b> {t}</div>
                </div>
              ))}
            </Reveal>
            <div className="stack">
              <Reveal className="card lime">
                <div className="label">Fits the national guidance</div>
                <p style={{ margin: '10px 0 0' }}>
                  The Department of Education's Guidance on AI in Schools (October 2025) asks schools to build AI literacy, protect student data and keep humans in charge. The Academy is built around all three, and maps to the UNESCO AI competency framework and the EU-OECD AI Literacy Framework.
                </p>
              </Reveal>
              <Reveal className="card peach" delay={100}>
                <div className="label">No AI experience needed</div>
                <p style={{ margin: '10px 0 0' }}>
                  Every lab has a ready-to-run cover lesson with slides and a teacher script, so any colleague can take the class, even a substitute teacher.
                </p>
                <a className="btn btn-sm" href="#teacher" style={{ marginTop: 12 }}>Open the teacher dashboard <Icon id="arrow" size={14} /></a>
              </Reveal>
              <Reveal className="card sky" delay={200}>
                <div className="label">Staffroom challenge</div>
                <p style={{ margin: '10px 0 0' }}>Ask a chatbot about something you teach and know inside out. Note every error. Share the best one at the next staff meeting. It's the fastest way to see why fact-checking matters.</p>
              </Reveal>
            </div>
          </div>
        </section>
      )}
    </>
  )
}
