import { useState } from 'react'
import { complete, today, useStore } from '../store'
import { mixOrder } from './ui'

/** Daily recall: one quick question from a module you've already done. Retrieval practice, spaced over days, is one of the best-evidenced ways to make learning stick. */
const BANK: { mod: string; key: string; q: string; a: string[]; c: number; why: string }[] = [
  { mod: 'Module 1', key: 'what:', q: 'What is the one-line test for whether something is AI?', a: ['It has a screen', 'It learned from examples and makes a guess', 'It talks to you'], c: 1, why: 'Learned from data + makes a prediction = AI.' },
  { mod: 'Module 1', key: 'what:', q: 'Why did the learned scam filter beat hand-written rules?', a: ['It weighed clues together', 'It read every message aloud', 'It was faster'], c: 0, why: 'Clues matter in combination. Weights capture that; yes/no rules can\'t.' },
  { mod: 'Module 2', key: 'brain:', q: '"Garbage in, garbage out" means…', a: ['AI deletes bad data', 'Bad examples make a confidently wrong model', 'AI is rubbish'], c: 1, why: 'A model only knows its examples.' },
  { mod: 'Module 3', key: 'lm:', q: 'What does a chatbot do, one word at a time?', a: ['Looks the answer up', 'Predicts the likeliest next word', 'Copies Wikipedia'], c: 1, why: 'Prediction, not lookup. That\'s why it can sound sure and be wrong.' },
  { mod: 'Module 3', key: 'lm:', q: 'Turning the temperature up makes a chatbot…', a: ['More creative and more error-prone', 'Faster', 'More accurate'], c: 0, why: 'Higher temperature = more risky word choices.' },
  { mod: 'Module 4', key: 'gym:', q: 'The four parts of a great prompt are Goal, Return Format, Warnings and…', a: ['Context Dump', 'Keywords', 'Emojis'], c: 0, why: 'Context Dump: who you are and what the AI needs to know.' },
  { mod: 'Module 5', key: 'hunt:', q: 'Where do hallucinations most often hide?', a: ['In greetings', 'In dates, numbers and names', 'In full stops'], c: 1, why: 'Specific details are easy to get almost right.' },
  { mod: 'Module 5', key: 'hunt:', q: 'Put these in order: Check, Find, Judge…', a: ['Find, Check, Judge', 'Judge, Find, Check', 'Check, Judge, Find'], c: 0, why: 'Find, Check, Judge, Cite, Reference.' },
  { mod: 'Module 6', key: 'aor:', q: 'A strong sign that writing is human is…', a: ['Polite, balanced phrasing', 'Specific, surprising detail', 'Words like "tapestry" and "journey"'], c: 1, why: 'AI defaults to safe, generic phrasing.' },
  { mod: 'Module 7', key: 'bias:', q: 'Hiding the "school" column did not fix the hiring robot because…', a: ['The club column acted as a proxy', 'It was switched off', 'Robots can\'t be fixed'], c: 0, why: 'A proxy lets the model rebuild what you hid.' },
  { mod: 'Module 8', key: 'future:', q: 'Which uses the most energy?', a: ['A chatbot question', 'An AI image', 'A short AI video'], c: 2, why: 'Video generation is far hungrier than text.' },
  { mod: 'Module 9', key: 'build:', q: 'The best bug report prompt…', a: ['"Fix it."', 'Says what you see, what you expected, and what not to change', 'Asks for a full rebuild'], c: 1, why: 'Specific in, specific fix out.' },
  { mod: 'Module 10', key: 'log:', q: 'AI-written text in coursework that is not referenced counts as…', a: ['Fine', 'Plagiarism', 'Extra credit'], c: 1, why: 'Reference it, and agree AI use with your teacher first.' },
]

function hash(s: string) {
  let h = 0
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return h
}

export function DailyRecall() {
  const done = useStore((s) => s.done)
  const day = today()
  const keys = Object.keys(done)
  const pool = BANK.filter((b) => keys.some((k) => k.startsWith(b.key)))
  const list = pool.length ? pool : BANK.slice(0, 2)
  const item = list[hash(day) % list.length]
  const doneKey = `recall:${day}`
  const [pick, setPick] = useState<number | null>(done[doneKey] ? item.c : null)
  const choose = (i: number) => {
    if (pick !== null) return
    setPick(i)
    complete(doneKey, i === item.c ? 15 : 5, i === item.c ? 'Daily recall: remembered it' : 'Daily recall: had a go')
  }
  return (
    <div className="card sky">
      <div className="row spread">
        <div className="label">Daily recall · {item.mod}</div>
        <span className="xpbadge">+15 XP</span>
      </div>
      <p style={{ fontWeight: 800, fontSize: 18, margin: '12px 0 10px' }}>{item.q}</p>
      <div style={{ display: 'grid', gap: 6 }}>
        {mixOrder(item.a.length, item.q).map((i) => [i, item.a[i]] as const).map(([i, a]) => (
          <button key={i} className={`choice ${pick !== null ? (i === item.c ? 'right' : i === pick ? 'wrong' : '') : ''}`} disabled={pick !== null} onClick={() => choose(i)} style={{ display: 'block', width: '100%', textAlign: 'left' }}>
            {a}
          </button>
        ))}
      </div>
      {pick !== null && <p className="small" style={{ margin: '10px 0 0' }}><b>{pick === item.c ? 'Nailed it.' : 'Good try.'}</b> {item.why}</p>}
      <p className="tiny muted" style={{ margin: '8px 0 0' }}>One question a day from what you've already done. Remembering is what makes it stick.</p>
    </div>
  )
}
