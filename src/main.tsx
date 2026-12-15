import { createRoot } from 'react-dom/client'
import { useEffect, useState, type ReactNode } from 'react'
import './styles.css'
import { Logo, Toasts, XPChip } from './components/ui'
import { useStore } from './store'
import Welcome from './views/Welcome'
import StudentHome from './views/StudentHome'
import Launch from './views/Launch'
import PromptGym from './views/PromptGym'
import BuildABrain from './views/BuildABrain'
import AiOrReal from './views/AiOrReal'
import Business from './views/Business'
import Teacher from './views/Teacher'
import Pulse from './views/Pulse'

// Hash routing (#prompt-gym etc.) so links work in any host, including previews.
function useRoute() {
  const get = () => location.hash.replace(/^#/, '') || ''
  const [r, setR] = useState(get)
  useEffect(() => {
    const on = () => {
      setR(get())
      window.scrollTo({ top: 0 })
    }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return r
}

const STUDENT_NAV = [
  ['home', 'Dashboard'],
  ['launch', 'Launch'],
  ['build-a-brain', 'Build a Brain'],
  ['prompt-gym', 'Prompt Gym'],
  ['ai-or-real', 'AI or Real?'],
  ['business', '€200 Business'],
]

function Shell({ route, children }: { route: string; children: ReactNode }) {
  const role = useStore((s) => s.role)
  const nav = role === 'teacher' ? [['teacher', 'Class dashboard'], ...STUDENT_NAV.slice(1)] : STUDENT_NAV
  return (
    <>
      <header className="top">
        <div className="wrap">
          <a className="brand" href={role === 'teacher' ? '#teacher' : '#home'}>
            <Logo />
            <span>
              AI Unleashed Academy
              <small>{role === 'teacher' ? 'Teacher view' : 'Student view'} · prototype</small>
            </span>
          </a>
          <nav className="nav" aria-label="Main">
            {nav.map(([k, v]) => (
              <a key={k} href={`#${k}`} className={route === k ? 'on' : ''}>
                {v}
              </a>
            ))}
          </nav>
          {role === 'student' && <XPChip />}
        </div>
      </header>
      <main>{children}</main>
      <footer className="wrap tiny muted" style={{ paddingTop: 40, paddingBottom: 60 }}>
        AI Unleashed Academy prototype, December 2026. Progress is saved in this browser only. Every AI feature runs through the
        school-safe gateway, so students never need accounts on outside AI tools. <a href="#welcome">Switch between student and teacher view</a>
      </footer>
      <Toasts />
    </>
  )
}

function App() {
  const route = useRoute()
  const role = useStore((s) => s.role)
  if (!role || route === 'welcome')
    return (
      <>
        <Welcome />
        <Toasts />
      </>
    )
  const views: Record<string, ReactNode> = {
    home: <StudentHome />,
    launch: <Launch />,
    'prompt-gym': <PromptGym />,
    'build-a-brain': <BuildABrain />,
    'ai-or-real': <AiOrReal />,
    business: <Business />,
    teacher: <Teacher />,
    pulse: <Pulse />,
  }
  const fallback = role === 'teacher' ? 'teacher' : 'home'
  const key = views[route] ? route : fallback
  return <Shell route={key}>{views[key]}</Shell>
}

createRoot(document.getElementById('root')!).render(<App />)
