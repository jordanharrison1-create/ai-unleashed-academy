import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { setState, useStore, type Settings } from '../store'

/** Applies the student's accessibility settings to the whole page. Mounted once. */
export function useApplySettings() {
  const st = useStore((s) => s.settings)
  useEffect(() => {
    const d = document.documentElement
    d.style.setProperty('--zoom', String((st?.size ?? 100) / 100))
    d.dataset.font = st?.font ?? 'default'
    d.dataset.contrast = st?.contrast ? 'on' : 'off'
    d.dataset.motion = st?.motion === false ? 'off' : 'on'
  }, [st])
}

function speakPage(onEnd: () => void) {
  const synth = window.speechSynthesis
  if (!synth) return false
  synth.cancel()
  const main = document.querySelector('main')
  if (!main) return false
  const parts = [...main.querySelectorAll('h1, h2, h3, p, li, .speech, .choice')]
    .filter((el) => (el as HTMLElement).offsetParent !== null)
    .map((el) => (el.textContent || '').replace(/\s+/g, ' ').trim())
    .filter((t) => t.length > 1)
  const text = parts.join('. ').slice(0, 6000)
  const u = new SpeechSynthesisUtterance(text)
  const v = synth.getVoices().find((x) => x.lang === 'en-IE') || synth.getVoices().find((x) => x.lang.startsWith('en-GB')) || null
  if (v) u.voice = v
  u.rate = 0.98
  u.onend = onEnd
  synth.speak(u)
  return true
}

export function SettingsButton() {
  const [open, setOpen] = useState(false)
  const st = useStore((s) => s.settings) ?? { size: 100, font: 'default', contrast: false, motion: true }
  const [talking, setTalking] = useState(false)
  const upd = (p: Partial<Settings>) => setState((s) => ({ settings: { ...(s.settings ?? st), ...p } }))
  useEffect(() => () => window.speechSynthesis?.cancel(), [])
  const read = () => {
    if (talking) {
      window.speechSynthesis?.cancel()
      setTalking(false)
      return
    }
    setTalking(speakPage(() => setTalking(false)))
  }
  return (
    <>
      <button className="a11y-btn" onClick={() => setOpen(true)} aria-label="Reading and display settings" title="Reading and display settings">
        Aa
      </button>
      {open &&
        createPortal(
          <div className="a11y-wrap" onClick={() => setOpen(false)}>
            <div className="a11y-panel" role="dialog" aria-label="Reading and display settings" onClick={(e) => e.stopPropagation()}>
              <div className="row spread" style={{ flexWrap: 'nowrap' }}>
                <h2 style={{ margin: 0, fontSize: 21 }}>Make it work for you</h2>
                <button className="btn-sm btn-ghost" onClick={() => setOpen(false)} aria-label="Close settings">
                  ✕
                </button>
              </div>
              <button className="btn-gold" onClick={read} style={{ width: '100%', marginTop: 16 }}>
                {talking ? '■ Stop reading' : '▶ Read this page aloud'}
              </button>
              <div style={{ marginTop: 18 }}>
                <label htmlFor="tsz">Text size · {st.size}%</label>
                <input id="tsz" type="range" min={90} max={140} step={10} value={st.size} onChange={(e) => upd({ size: +e.target.value })} />
              </div>
              {[
                ['Easy-read font (Lexend)', 'Wider letters, often easier for dyslexic readers', st.font === 'lexend', () => upd({ font: st.font === 'lexend' ? 'default' : 'lexend' })],
                ['High contrast', 'Darker text and stronger outlines', st.contrast, () => upd({ contrast: !st.contrast })],
                ['Animations', 'Turn off moving backgrounds and effects', st.motion !== false, () => upd({ motion: st.motion === false })],
              ].map(([h, t, on, fn]) => (
                <div key={h as string} className="row spread" style={{ marginTop: 14, flexWrap: 'nowrap' }}>
                  <div>
                    <div style={{ fontWeight: 800 }}>{h as string}</div>
                    <div className="tiny muted">{t as string}</div>
                  </div>
                  <button className={`switch ${on ? 'on' : ''}`} aria-pressed={on as boolean} aria-label={h as string} onClick={fn as () => void} />
                </div>
              ))}
              <p className="tiny muted" style={{ marginTop: 16, marginBottom: 0 }}>Saved on this device. Read-aloud uses your browser's own voice, so nothing is sent anywhere.</p>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
