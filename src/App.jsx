import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import Boot from './components/Boot'
import Desktop from './components/Desktop'
import MobileShell from './components/MobileShell'
import Toasts from './components/Toasts'
import ScreenSaver from './components/ScreenSaver'
import Lock from './components/Lock'
import SiriOrb from './components/SiriOrb'
import { useSystem } from './system/store'
import { sounds } from './system/sounds'
import { countVisit, logEvent } from './system/backend'
import { APPS } from './apps/registry'

const Recruiter = lazy(() => import('./components/Recruiter'))
const BSOD = lazy(() => import('./components/BSOD'))
const Spotlight = lazy(() => import('./components/Spotlight'))
const Konami = lazy(() => import('./components/Konami'))

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']
const useIsMobile = () => {
  const q = '(max-width: 767px), (max-height: 500px) and (pointer: coarse)'
  const [m, setM] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const f = () => setM(mq.matches)
    mq.addEventListener('change', f)
    return () => mq.removeEventListener('change', f)
  }, [])
  return m
}

export default function App() {
  const sys = useSystem()
  const { state, open, ui, toast } = sys
  const { settings } = state
  const params = new URLSearchParams(location.search)
  const [phase, setPhase] = useState(params.has('recruiter') || params.has('skipboot') ? 'desktop' : 'boot')
  const [visitors, setVisitors] = useState(0)
  const [off, setOff] = useState(false)
  const [locked, setLocked] = useState(false)
  const [idle, setIdle] = useState(false)
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
  const isMobile = useIsMobile()
  const konamiPos = useRef(0)

  useEffect(() => {
    countVisit().then(setVisitors)
    logEvent('visit')
    if (params.has('recruiter')) ui({ recruiter: true })
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const f = () => setSystemDark(mq.matches)
    mq.addEventListener('change', f)
    return () => mq.removeEventListener('change', f)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Theme
  const dark = settings.theme === 'dark' || (settings.theme === 'auto' && systemDark)
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document.documentElement.style.setProperty('--accent', settings.accent)
    document.documentElement.classList.toggle('lg-lens', !!window.chrome && !isMobile)
    document.documentElement.classList.toggle('custom-cursor', settings.customCursor && !isMobile)
  }, [dark, settings.accent, settings.customCursor, isMobile])

  // Liquid Glass intensity (Settings → Appearance)
  useEffect(() => {
    const r = document.documentElement.style
    const f = (settings.glassFrost ?? 55) / 100
    const clear = settings.glassStyle === 'clear'
    r.setProperty('--lgm', ((0.2 + f * 1.2) * (clear ? 0.5 : 1)).toFixed(3))
    r.setProperty('--lgblur', `${Math.round(5 + f * 20)}px`)
    r.setProperty('--lgsat', `${Math.round(150 + f * 70)}%`)
    const disp = document.querySelector('#lg-lens feDisplacementMap')
    if (disp) disp.setAttribute('scale', String(Math.round(((settings.glassLens ?? 60) / 100) * 56)))
  }, [settings.glassFrost, settings.glassStyle, settings.glassLens])

  // After boot: deep link + gentle welcome + joke popups
  useEffect(() => {
    if (phase !== 'desktop') return
    sessionStorage.setItem('tos.booted', '1')
    const app = params.get('app')
    if (app && APPS[app]) setTimeout(() => open(app), 300)
    else if (!isMobile) setTimeout(() => open('about'), 500)
    const t1 = setTimeout(() => toast('Welcome 👋', `Try the AI assistant, or say "open projects" with the mic.`), 1600)
    const t2 = setTimeout(() => toast('🔋 Battery Low', "5% remaining. Just kidding, it's a website. But Tanisha's energy is at 100%.", { app: 'settings' }), 180000)
    return () => [t1, t2].forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  // Keyboard: spotlight, hidden files, konami, escape
  useEffect(() => {
    const onKey = (e) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key
      konamiPos.current = k === KONAMI[konamiPos.current] ? konamiPos.current + 1 : k === KONAMI[0] ? 1 : 0
      if (konamiPos.current === KONAMI.length) {
        konamiPos.current = 0
        ui({ konami: true })
        sounds.success()
      }
      const mod = e.metaKey || e.ctrlKey
      if (mod && (k === 'k' || e.code === 'Space')) {
        e.preventDefault()
        ui({ spotlight: !sys.get().ui.spotlight })
      }
      if (mod && e.shiftKey && (k === '.' || k === '>')) {
        e.preventDefault()
        sys.dispatch({ type: 'hidden' })
        toast('Finder', sys.get().showHidden ? 'Hidden files are hidden again.' : 'Hidden files are now visible. 👀 Check Finder.', { app: 'finder' })
      }
      if (k === 'Escape') {
        const st = sys.get()
        if (st.space !== null && !Object.values(st.ui).some((v) => v === true)) sys.dispatch({ type: 'space', id: null })
        ui({ spotlight: false, cc: false, widgets: false, launchpad: false, menu: null, ctx: null, quicklook: null })
      }
      // Mac-style shortcuts. Browsers keep Ctrl/Cmd+W, Q and Tab for themselves, so Alt works too.
      const st = sys.get()
      const vis = st.windows.filter((w) => !w.minimized).sort((a, b) => b.z - a.z)
      const topWin = vis[0]
      if (e.key === 'F3' || (e.ctrlKey && e.key === 'ArrowUp')) { e.preventDefault(); ui({ mission: !st.ui.mission, launchpad: false }) }
      if (e.key === 'F4') { e.preventDefault(); ui({ launchpad: !st.ui.launchpad, mission: false }) }
      if ((e.altKey || e.metaKey) && !e.shiftKey && k === 'w' && topWin) { e.preventDefault(); sys.dispatch({ type: 'close', id: topWin.id }) }
      if ((e.altKey || e.metaKey) && !e.shiftKey && k === 'q' && topWin) { e.preventDefault(); sys.dispatch({ type: 'closeApp', app: topWin.app }) }
      if ((e.altKey || e.metaKey) && !e.shiftKey && k === 'm' && topWin) { e.preventDefault(); sys.dispatch({ type: 'minimize', id: topWin.id }) }
      if (e.altKey && e.key === 'Tab') {
        e.preventDefault()
        const all = [...st.windows].sort((a, b) => b.z - a.z)
        const next = all[e.shiftKey ? all.length - 1 : 1]
        if (next) sys.dispatch({ type: 'focus', id: next.id })
      }
      if (e.ctrlKey && e.altKey && topWin && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        e.preventDefault()
        const left = e.key === 'ArrowLeft'
        sys.dispatch({ type: 'snap', id: topWin.id, rect: { x: left ? 0 : innerWidth / 2, y: 28, w: innerWidth / 2, h: innerHeight - 36 } })
      }
      if (e.ctrlKey && !e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        const spaces = [null, ...st.windows.filter((w) => w.full).map((w) => w.id)]
        if (spaces.length > 1) {
          e.preventDefault()
          const i = spaces.indexOf(st.space)
          sys.dispatch({ type: 'space', id: spaces[(i + (e.key === 'ArrowRight' ? 1 : -1) + spaces.length) % spaces.length] })
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sys, ui, toast])

  // Swipe in from the right edge: Notification Center. Two-finger swipe up on the desktop: Mission Control.
  useEffect(() => {
    let sx = null
    const down = (e) => { sx = e.clientX > innerWidth - 14 ? e.clientX : null }
    const move = (e) => { if (sx !== null && sx - e.clientX > 50) { sx = null; ui({ widgets: true }) } }
    const up = () => { sx = null }
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    return () => { window.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up) }
  }, [ui])

  // Click sounds
  useEffect(() => {
    const f = (e) => {
      if (settings.uiSounds && settings.clickSounds && e.target.closest?.('button, .dock-item, .desk-icon, .app-tile, a')) sounds.click()
    }
    window.addEventListener('pointerdown', f)
    return () => window.removeEventListener('pointerdown', f)
  }, [settings.uiSounds, settings.clickSounds])

  // Screen saver after 60s idle
  useEffect(() => {
    if (phase !== 'desktop' || !settings.screensaver) return
    let t
    const reset = () => {
      clearTimeout(t)
      t = setTimeout(() => setIdle(true), 60000)
    }
    const evs = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart']
    evs.forEach((e) => window.addEventListener(e, reset, { passive: true }))
    reset()
    return () => {
      clearTimeout(t)
      evs.forEach((e) => window.removeEventListener(e, reset))
    }
  }, [phase, settings.screensaver])

  useEffect(() => {
    const f = () => setIdle(true)
    const lock = () => { sounds.lock(); setLocked(true) }
    const shut = () => {
      sys.dispatch({ type: 'closeAll' })
      sys.ui({ cc: false, widgets: false, menu: null, spotlight: false })
      setLocked(false)
      setOff(true)
      setPhase('boot')
    }
    window.addEventListener('tos:screensaver', f)
    window.addEventListener('tos:lock', lock)
    window.addEventListener('tos:shutdown', shut)
    return () => {
      window.removeEventListener('tos:screensaver', f)
      window.removeEventListener('tos:lock', lock)
      window.removeEventListener('tos:shutdown', shut)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Wi-Fi joke
  const firstWifi = useRef(true)
  useEffect(() => {
    if (firstWifi.current) return void (firstWifi.current = false)
    if (!settings.wifi) toast('📡 Wi-Fi turned off', "Don't worry, this portfolio runs on pure vibes. (Safari might sulk though.)", { app: 'settings' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.wifi])

  return (
    <div className={'os' + (isMobile ? ' is-mobile' : '')}>
      {phase === 'boot' ? (
        <Boot quick={!!sessionStorage.getItem('tos.booted') || off} startOff={off} visitors={visitors} onDone={() => { setOff(false); setPhase('desktop') }} />
      ) : isMobile ? (
        <MobileShell visitors={visitors} />
      ) : (
        <Desktop visitors={visitors} />
      )}
      {locked && phase === 'desktop' && (
        <Lock
          visitors={visitors}
          onUnlock={() => setLocked(false)}
          onSleep={() => { setLocked(false); setIdle(true) }}
          onRestart={() => { sessionStorage.removeItem('tos.booted'); location.reload() }}
          onShutDown={() => window.dispatchEvent(new Event('tos:shutdown'))}
        />
      )}
      <Toasts />
      {phase === 'desktop' && !locked && !state.ui.recruiter && <SiriOrb phone={isMobile} />}
      <Suspense fallback={null}>
        {state.ui.spotlight && <Spotlight />}
        {state.ui.recruiter && <Recruiter onClose={() => ui({ recruiter: false })} />}
        {state.ui.bsod && <BSOD onDone={() => ui({ bsod: false })} />}
        {state.ui.konami && <Konami onDone={() => ui({ konami: false })} />}
      </Suspense>
      {idle && <ScreenSaver onWake={() => setIdle(false)} />}
      <div className="brightness" style={{ opacity: (100 - settings.brightness) / 125 }} />
      {settings.nightShift && <div className="nightshift" />}
    </div>
  )
}
