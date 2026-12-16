import { createRoot } from 'react-dom/client'
import { useEffect, useState, type ReactNode } from 'react'
import './styles.css'
import { Icon, Mark, Toasts, Wordmark, XPChip } from './components/ui'
import { useStore } from './store'
import { Flame, GameLayer } from './components/game'
import { SettingsButton, useApplySettings } from './components/settings'
import Welcome from './views/Welcome'
import StudentHome from './views/StudentHome'
import Modules from './views/Modules'
import Launch from './views/Launch'
import PromptGym from './views/PromptGym'
import BuildABrain from './views/BuildABrain'
import LanguageModel from './views/LanguageModel'
import HallucinationHunt from './views/HallucinationHunt'
import AiOrReal from './views/AiOrReal'
import Business from './views/Business'
import Teacher from './views/Teacher'
import Pulse from './views/Pulse'
import AiLog from './views/AiLog'
import BiasDetective from './views/BiasDetective'
import Glossary from './views/Glossary'
import Portfolio from './views/Portfolio'
import WhatIsAi from './views/WhatIsAi'
import FutureMe from './views/FutureMe'
import Families from './views/Families'
import BuildWithAi from './views/BuildWithAi'
import ClassSetup from './views/ClassSetup'
import Expo from './views/Expo'
import Boss from './views/Boss'
import { useBackend } from './api/client'
import { signOut, startBackend } from './api/sync'

// Hash routing (#prompt-gym etc.) so links work in any host, including previews.
function useRoute() {
  const get = () => location.hash.replace(/^#/, '') || ''
  const [r, setR] = useState(get)
  useEffect(() => {
    const on = () => {
      setR(get())
      window.scrollTo({ top: 0 })
      // Move focus to the new page so screen readers announce it
      setTimeout(() => document.getElementById('main-content')?.focus({ preventScroll: true }), 60)
    }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return r
}

const MODULE_ROUTES = ['modules', 'launch', 'build-a-brain', 'language-model', 'prompt-gym', 'hallucination-hunt', 'ai-log', 'bias-detective', 'what-is-ai', 'future-me', 'build-with-ai']
const STUDENT_NAV: [string, string][] = [
  ['home', 'Dashboard'],
  ['modules', 'Modules'],
  ['ai-or-real', 'AI or Real?'],
  ['business', '€200 Project'],
  ['pulse', 'AI Pulse'],
  ['portfolio', 'Portfolio'],
]

const TAB_ICON: Record<string, string> = { home: 'spark', teacher: 'users', modules: 'build', 'ai-or-real': 'spotter', business: 'founder', pulse: 'bolt', portfolio: 'users' }
const TAB_SHORT: Record<string, string> = { home: 'Home', teacher: 'Class', 'ai-or-real': 'AI or Real', business: '€200', pulse: 'Pulse', portfolio: 'Me' }

function Shell({ route, children }: { route: string; children: ReactNode }) {
  const role = useStore((s) => s.role)
  const nav: [string, string][] = role === 'teacher' ? [['teacher', 'Class'], ...STUDENT_NAV.slice(1)] : STUDENT_NAV
  const active = MODULE_ROUTES.includes(route) ? 'modules' : route
  return (
    <>
      <a className="skip" href="#main-content" onClick={(e) => { e.preventDefault(); document.getElementById('main-content')?.focus() }}>
        Skip to content
      </a>
      <header className="top">
        <div className="wrap">
          <a className="brand" href={role === 'teacher' ? '#teacher' : '#home'} aria-label="AI Unleashed Academy home">
            <Mark size={46} tone="dark" />
            <Wordmark sub={`Academy · ${role === 'teacher' ? 'Teacher' : 'Student'}`} />
          </a>
          <nav className="nav" aria-label="Main">
            {nav.map(([k, v]) => (
              <a key={k} href={`#${k}`} className={active === k ? 'on' : ''} aria-current={active === k ? 'page' : undefined}>
                {v}
              </a>
            ))}
          </nav>
          {role === 'teacher' && (
            <div style={{ marginLeft: 'auto' }}>
              <SettingsButton />
            </div>
          )}
          {role === 'student' && (
            <div className="row" style={{ gap: 8, flexWrap: 'nowrap', marginLeft: 'auto' }}>
              <SettingsButton />
              <Flame />
              <XPChip />
            </div>
          )}
        </div>
      </header>
      <nav className="tabbar" aria-label="Main">
        {nav.map(([k, v]) => (
          <a key={k} href={`#${k}`} className={active === k ? 'on' : ''} aria-current={active === k ? 'page' : undefined}>
            <Icon id={TAB_ICON[k] ?? 'spark'} size={21} stroke={2} />
            {TAB_SHORT[k] ?? v}
          </a>
        ))}
      </nav>
      <main key={route} id="main-content" tabIndex={-1} className="reveal" style={{ animationDuration: '.5s', outline: 'none' }}>
        {children}
      </main>
      <footer className="on-navy grain" style={{ background: 'var(--navy)', color: 'var(--cream)', marginTop: 64 }}>
        <div className="wrap" style={{ paddingBlock: 40, display: 'grid', gridTemplateColumns: 'auto minmax(0,1fr)', gap: 24, alignItems: 'center' }}>
          <Mark size={70} />
          <div>
            <Wordmark sub="Academy · prototype for the January 2027 pilot" />
            <p className="small muted" style={{ margin: '12px 0 0', maxWidth: 760 }}>
              Every AI feature runs through the school-safe gateway, so students never need accounts on outside AI tools. <SaveNote />{' '}
              <DemoSwitch />
              <a href="/privacy" style={{ color: 'var(--gold-hi)' }}>
                Privacy
              </a>
              {' · '}
              <a href="#families" style={{ color: 'var(--gold-hi)' }}>
                For parents and staff
              </a>
            </p>
          </div>
        </div>
      </footer>
      <Toasts />
      <GameLayer />
    </>
  )
}

/** Where progress lives, and who is signed in. */
function SaveNote() {
  const b = useBackend((x) => x)
  const u = b.status === 'online' ? b.me?.user : null
  if (!u) return <>{b.status === 'online' ? 'Sign in or join a class to save progress to your school account.' : 'In this demo, progress is saved in this browser only.'}</>
  const comeback = b.me && 'comeback' in b.me ? b.me.comeback : null
  return (
    <>
      Signed in as <b>{u.name}</b>
      {u.kind === 'student' && b.me && 'class' in b.me ? <> in {b.me.class.name}. Progress saves to your class automatically.</> : '.'}
      {comeback && <> Your comeback code for another device is <b style={{ letterSpacing: '.08em' }}>{comeback}</b>.</>}{' '}
      <button className="plain" onClick={() => void signOut()} style={{ display: 'inline', minHeight: 0, padding: 0, background: 'none', boxShadow: 'none', color: 'var(--gold-hi)', textDecoration: 'underline', font: 'inherit' }}>
        Sign out
      </button>
      {' · '}
    </>
  )
}

function DemoSwitch() {
  const signedIn = useBackend((b) => b.status === 'online' && !!b.me?.user)
  if (signedIn) return null
  return (
    <>
      <a href="#welcome" style={{ color: 'var(--gold-hi)' }}>
        Switch between student and teacher view
      </a>
      {' · '}
    </>
  )
}

const TEACHER_ONLY = ['teacher', 'class-setup']

const TITLES: Record<string, string> = {
  home: 'Dashboard', modules: 'Modules', launch: 'Launch', 'prompt-gym': 'Prompt Gym', 'build-a-brain': 'Build a Brain', 'language-model': 'Be the Language Model',
  'hallucination-hunt': 'Hallucination Hunt', 'ai-or-real': 'AI or Real?', business: '€200 business', teacher: 'Teacher dashboard', pulse: 'AI Pulse', 'ai-log': 'AI Use Log',
  'bias-detective': 'Bias Detective', glossary: 'Glossary', portfolio: 'Portfolio', 'what-is-ai': 'AI Uncovered', 'future-me': 'Future Me', families: 'Parents and staff', 'build-with-ai': 'App Studio', 'class-setup': 'Class setup', expo: 'Expo wall', boss: 'Final boss',
}

function App() {
  useApplySettings()
  const route = useRoute()
  const role = useStore((s) => s.role)
  if (!role && route === 'families')
    return (
      <>
        <header className="top"><div className="wrap row spread" style={{ minHeight: 64 }}><a className="brand" href="#welcome" aria-label="AI Unleashed Academy home"><Mark size={46} tone="dark" /><Wordmark sub="Academy" /></a><a className="btn btn-sm" href="#welcome">Back to the Academy</a></div></header>
        <main id="main-content" tabIndex={-1}><Families /></main>
        <Toasts />
      </>
    )
  if (!role || route === 'welcome') {
    document.title = 'AI Unleashed Academy · AI learning for Irish schools'
    return (
      <>
        <Welcome />
        <Toasts />
      </>
    )
  }
  const views: Record<string, ReactNode> = {
    home: <StudentHome />,
    modules: <Modules />,
    launch: <Launch />,
    'prompt-gym': <PromptGym />,
    'build-a-brain': <BuildABrain />,
    'language-model': <LanguageModel />,
    'hallucination-hunt': <HallucinationHunt />,
    'ai-or-real': <AiOrReal />,
    business: <Business />,
    teacher: <Teacher />,
    pulse: <Pulse />,
    'ai-log': <AiLog />,
    'bias-detective': <BiasDetective />,
    glossary: <Glossary />,
    portfolio: <Portfolio />,
    'what-is-ai': <WhatIsAi />,
    'future-me': <FutureMe />,
    families: <Families />,
    'build-with-ai': <BuildWithAi />,
    'class-setup': <ClassSetup />,
    expo: <Expo />,
    boss: <Boss />,
  }
  const fallback = role === 'teacher' ? 'teacher' : 'home'
  // Students never see the teacher pages, even by typing the address
  const key = views[route] && !(role === 'student' && TEACHER_ONLY.includes(route)) ? route : fallback
  document.title = `${TITLES[key] ?? 'Dashboard'} · AI Unleashed Academy`
  return <Shell route={key}>{views[key]}</Shell>
}

void startBackend()
createRoot(document.getElementById('root')!).render(<App />)

// Installable web app: cache the shell so the portal opens fast and works on patchy school Wi-Fi.
if ('serviceWorker' in navigator && location.protocol === 'https:' && import.meta.env.PROD)
  addEventListener('load', () => void navigator.serviceWorker.register('/sw.js').catch(() => null))
