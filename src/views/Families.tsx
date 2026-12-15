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
const P_GET = [
  ['Evidence of impact', 'Every student rates their confidence at the start and end. You get the before-and-after for your board and parents.'],
  ['A portfolio per student', 'Reflections, projects and an AI Use Log, ready for TY assessment and parent-teacher meetings.'],
  ['A certificate', 'Students who finish all 11 modules earn the Certificate in AI Fundamentals.'],
  ['A showcase moment', 'Your best €200 business ideas can feature at the Unleashed Expo in May.'],
]
const P_NEED = [
  ['One teacher lead', 'No AI expertise needed. Every lab has a cover lesson and script.'],
  ['Devices you already have', 'Runs in a web browser on Chromebooks, laptops or tablets. Nothing to install.'],
  ['One or two classes a week', 'About 40 minutes each, across a term. The class setup tool builds the dated plan around your school breaks.'],
  ['No student sign-ups elsewhere', 'Students never create accounts on outside AI tools. A class code is all they need.'],
]
const P_RISK = [
  ['Data protection', 'First names and progress only. Webcam lab runs on the device. Gateway set up so student data is not used to train AI.'],
  ['Academic honesty', 'Students learn the SEC rules on AI in coursework and keep an AI Use Log, so AI use is visible, not hidden.'],
  ['Staff cover', 'Cover-teacher mode means a lesson still runs when the lead teacher is out.'],
  ['National guidance', 'Built around the Department of Education and Youth guidance on AI in schools: AI literacy, data protection, humans in charge.'],
]
const STAFF = [
  ['AI predicts, it does not know', 'Chatbots generate the most likely words. They can be fluent and wrong at the same time.'],
  ['Check before you trust', 'Treat AI output as a first draft from a confident stranger. Verify facts against a real source.'],
  ['Protect student data', 'Never paste names, grades or personal details into a public AI tool.'],
  ['Coursework rules', 'SEC guidance: AI material must be referenced and agreed in advance, or it is treated as plagiarism.'],
  ['Model good use', 'Show students how you use AI to plan and where you choose not to. They copy what they see.'],
]

export default function Families() {
  const [tab, setTab] = useState<'parents' | 'staff' | 'principal'>(() => {
    try {
      const t = sessionStorage.getItem('aiu-fam-tab')
      sessionStorage.removeItem('aiu-fam-tab')
      return t === 'principal' || t === 'staff' ? t : 'parents'
    } catch { return 'parents' }
  })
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
          {(['parents', 'staff', 'principal'] as const).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} className="btn-sm" onClick={() => setTab(t)} style={{ background: tab === t ? '#d8f65a' : undefined, color: tab === t ? '#15121f' : undefined, boxShadow: tab === t ? 'inset 0 0 0 2px #15121f' : undefined }}>
              {t === 'parents' ? 'Parent & guardian pack' : t === 'staff' ? 'Staff starter' : "Principal's brief"}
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
      ) : tab === 'principal' ? (
        <section className="wrap section stack" style={{ gap: 28 }}>
          <Reveal className="card navy on-navy grain" style={{ padding: 'clamp(22px, 4vw, 40px)' }}>
            <div className="label">Principal's brief · one page</div>
            <h2 style={{ margin: '10px 0 8px' }}>A term of AI literacy your students will <em className="goldtext">actually remember</em></h2>
            <p style={{ margin: 0, maxWidth: 760, fontSize: 18 }}>
              AI Unleashed Academy follows the AI Unleashed TY workshop with 11 hands-on modules. Students train their own AI, catch chatbots making things up, spot fakes and build a €200 business. Teachers get ready-made lessons and a live view of progress.
            </p>
          </Reveal>
          <div className="grid g3" style={{ alignItems: 'start' }}>
            {([['What the school gets', P_GET, 'lime'], ['What it asks of you', P_NEED, 'sky'], ['Risks, handled', P_RISK, 'peach']] as const).map(([h, list, tone], k) => (
              <Reveal key={h} className={`card ${tone} stack`} delay={k * 100}>
                <div className="label">{h}</div>
                {list.map(([a, b]) => (
                  <div key={a} style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 10 }}>
                    <Icon id="check" size={18} stroke={2.6} />
                    <div className="small"><b>{a}.</b> {b}</div>
                  </div>
                ))}
              </Reveal>
            ))}
          </div>
          <Reveal className="card">
            <div className="label">Pilot: January to May 2027</div>
            <h2 style={{ marginTop: 8 }}>Three steps to start</h2>
            <div className="grid g3" style={{ marginTop: 10 }}>
              {['A 20-minute call to pick the class and the timetable slot.', 'Your teacher lead creates the class in two minutes and prints the join poster.', 'Students join with the class code and start the Launch module in their first lesson.'].map((t, i) => (
                <div key={i} className="note" style={{ fontSize: 21, transform: `rotate(${i % 2 ? 0.6 : -0.6}deg)` }}><b>{i + 1}.</b> {t}</div>
              ))}
            </div>
            <p className="small muted" style={{ marginTop: 14 }}>Pilot terms are agreed with each school. Get in touch at aiunleashedireland.com.</p>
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
                  The Department of Education and Youth's guidance on AI in schools (2025) asks schools to build AI literacy, protect student data and keep humans in charge. The Academy is built around all three, and maps to the UNESCO AI competency framework and the EU-OECD AI Literacy Framework.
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
