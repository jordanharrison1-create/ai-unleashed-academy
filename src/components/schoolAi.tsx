import { useState } from 'react'
import { Icon } from './ui'
import { complete, logActivity, setState, useStore, type AiLogEntry } from '../store'

// "Open in your school's AI": the student takes a ready-made prompt to the Gemini or Copilot
// their school already licenses (signed in with their school account), then pastes the answer
// back here to judge it. It costs nothing to run, and the pasted answer and reflection land in
// their AI Use Log, so the teacher still sees what happened. ChatGPT can be added too, but it runs on the
// student's personal account, so it is a separate teacher switch with its own warning.

const TOOLS = {
  gemini: { name: 'Gemini', org: 'Google', url: 'https://gemini.google.com/app', colour: '#2f7fd8' },
  copilot: { name: 'Copilot', org: 'Microsoft', url: 'https://m365.cloud.microsoft/chat', colour: '#4f9a1c' },
  // ChatGPT uses the student's own account, not a school one: OpenAI requires parent or guardian permission under 18.
  chatgpt: { name: 'ChatGPT', org: 'OpenAI', url: 'https://chatgpt.com/', colour: '#15121f' },
} as const
type ToolId = keyof typeof TOOLS

const CHECKS = ['It did what my Goal asked', 'It used the Return Format I wanted', 'It kept to my Warnings', 'It used my Context', 'I checked one fact it gave me']

export function SchoolAiHandoff({ task, prompt, purpose, doneKey }: { task: string; prompt: string; purpose: string; doneKey: string }) {
  const toggles = useStore((s) => s.toggles)
  const tools = (Object.keys(TOOLS) as ToolId[]).filter((t) => toggles[t])
  const [tool, setTool] = useState<ToolId | null>(null)
  const [copied, setCopied] = useState<'yes' | 'no' | null>(null)
  const [output, setOutput] = useState('')
  const [ticks, setTicks] = useState<string[]>([])
  const [change, setChange] = useState('')
  const [saved, setSaved] = useState(false)
  if (!tools.length) return null

  const open = async (t: ToolId) => {
    setTool(t)
    setSaved(false)
    try {
      await navigator.clipboard.writeText(prompt)
      setCopied('yes')
    } catch {
      setCopied('no')
    }
    window.open(TOOLS[t].url, '_blank', 'noopener')
  }
  const save = () => {
    if (!tool) return
    const e: AiLogEntry = {
      id: Date.now(),
      date: new Date().toISOString(),
      tool: TOOLS[tool].name,
      purpose,
      task,
      prompt,
      output: output.trim().slice(0, 4000),
      changes: [ticks.length ? `Checked: ${ticks.join('; ')}.` : 'Nothing ticked.', change.trim()].filter(Boolean).join(' '),
    }
    setState((s) => ({ aiLog: [e, ...(s.aiLog ?? [])] }))
    if (!complete(`school-ai:${doneKey}`, 40, `Tried a prompt in ${TOOLS[tool].name} and judged the answer`)) logActivity(`Tried a prompt in ${TOOLS[tool].name} again`)
    setSaved(true)
  }

  return (
    <div className="card" style={{ marginTop: 20, boxShadow: 'inset 0 0 0 2px #d8f65a' }}>
      <div className="row spread">
        <div>
          <div className="label">Try it for real</div>
          <h3 style={{ margin: '8px 0 0' }}>Take your prompt to a real AI</h3>
        </div>
        <Icon id="bolt" size={26} style={{ color: 'var(--gold)' }} />
      </div>
      <p className="small muted" style={{ marginTop: 6 }}>
        Your teacher has switched on {tools.map((t) => TOOLS[t].name).join(tools.length > 2 ? ', ' : ' and ').replace(/, ([^,]*)$/, ' and $1')}. Copy your prompt across, see what it really does, then come back and judge it. Never paste personal details.
        {tools.some((t) => t !== 'chatgpt') && <> For Gemini and Copilot, sign in with your <b>school</b> account.</>}
        {tools.includes('chatgpt') && <> ChatGPT uses your own account: only use it if you're 13 or over and, if you're under 18, a parent or guardian has said yes.</>}
      </p>

      <div className="row" style={{ gap: 8 }}>
        {tools.map((t) => (
          <button key={t} className={tool === t ? 'btn-gold' : 'btn-ghost'} onClick={() => void open(t)} disabled={prompt.trim().length < 3}>
            1. Copy prompt and open {TOOLS[t].name}
          </button>
        ))}
      </div>
      {copied === 'yes' && <p className="tiny" style={{ margin: '8px 0 0' }}>Copied. Paste it into {tool && TOOLS[tool].name} with Ctrl+V (or ⌘V).</p>}
      {copied === 'no' && (
        <div style={{ marginTop: 8 }}>
          <p className="tiny" style={{ margin: 0 }}>Your browser blocked copying. Select this and copy it yourself:</p>
          <textarea readOnly value={prompt} rows={3} onFocus={(e) => e.target.select()} />
        </div>
      )}

      {tool && (
        <div className="stack" style={{ marginTop: 14 }}>
          <div>
            <label htmlFor="sai-out">2. Paste what {TOOLS[tool].name} said</label>
            <textarea id="sai-out" rows={5} value={output} onChange={(e) => setOutput(e.target.value)} placeholder="Paste the answer here" />
          </div>
          <div>
            <b className="small">3. Judge it</b>
            <div className="row" style={{ gap: 8, marginTop: 8 }}>
              {CHECKS.map((c) => {
                const on = ticks.includes(c)
                return (
                  <button key={c} className="btn-sm" aria-pressed={on} onClick={() => setTicks(on ? ticks.filter((x) => x !== c) : [...ticks, c])} style={{ background: on ? '#d8f65a' : undefined, color: on ? '#15121f' : undefined }}>
                    {on ? '✓ ' : ''}{c}
                  </button>
                )
              })}
            </div>
          </div>
          <div>
            <label htmlFor="sai-change">What would you change in your prompt next time?</label>
            <textarea id="sai-change" rows={2} value={change} onChange={(e) => setChange(e.target.value)} placeholder="Next time I would add…" />
          </div>
          <div className="row spread">
            <button onClick={save} disabled={output.trim().length < 10 || change.trim().length < 5 || saved}>
              {saved ? 'Saved to your AI Use Log ✓' : '4. Save to my AI Use Log'}
            </button>
            <a href="#ai-log" className="small">See your AI Use Log</a>
          </div>
        </div>
      )}
    </div>
  )
}
