import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Wifi, WifiOff, BatteryMedium, ChevronLeft, Share, Mic, BriefcaseBusiness, Search } from 'lucide-react'
import AppBoundary from './AppBoundary'
import Wallpaper from './Wallpaper'
import AppIcon from './AppIcon'
import QuickLook from './QuickLook'
import MobileControlCenter from './MobileControlCenter'
import { WidgetStack } from './Widgets'
import NowPlaying from './NowPlaying'
import { useMedia } from '../system/media'
import { Clock, useVoice } from './MenuBar'
import { APPS, getComponent } from '../apps/registry'
import { shareLink, useSystem } from '../system/store'

const HOME = ['about', 'projects', 'timeline', 'certificates', 'photos', 'music', 'youtube', 'spotify', 'notes', 'calendar', 'store', 'guestbook', 'resume', 'paint', 'camera', 'cards', 'snakes', 'activity', 'terminal', 'trash', 'finder']
const DOCK = ['assistant', 'safari', 'mail', 'settings']
const ROW_H = 98 // height of one icon row (icon + label + gap)
const HERO_H = 126

export default function MobileShell({ visitors }) {
  const sys = useSystem()
  const { state, open, dispatch, ui, toast } = sys
  const [cc, setCc] = useState(false)
  const { listening, run } = useVoice()
  const top = state.windows.reduce((m, w) => (!w.minimized && w.z > (m?.z || 0) ? w : m), null)
  // Safari is kept alive in the background (minimized, not closed) so YouTube / Spotify keep playing
  const leave = (w) => dispatch({ type: w.app === 'safari' ? 'minimize' : 'close', id: w.id })
  const shown = state.windows.filter((w) => w.id === top?.id || w.app === 'safari')
  const np = useMedia()

  // iOS-style pager: [Today widgets] [Home page 1] [Home page 2 ...] with dots, icons never run under the dock.
  const pagesRef = useRef(null)
  const [H, setH] = useState(560)
  const [page, setPage] = useState(1)
  useLayoutEffect(() => {
    const el = pagesRef.current
    if (!el) return
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => setH(el.clientHeight)) : null
    ro?.observe(el)
    setH(el.clientHeight)
    el.scrollLeft = el.clientWidth // start on Home, Today is one swipe to the left
    return () => ro?.disconnect()
  }, [])
  const rows1 = Math.max(1, Math.floor((H - HERO_H - (np ? 84 : 0) - 24) / ROW_H))
  const rowsN = Math.max(1, Math.floor((H - 24) / ROW_H))
  const pages = []
  let i = 0
  pages.push(HOME.slice(i, (i += rows1 * 4)))
  while (i < HOME.length) pages.push(HOME.slice(i, (i += rowsN * 4)))
  const onScroll = (e) => setPage(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))
  const goTo = (n) => pagesRef.current?.scrollTo({ left: n * pagesRef.current.clientWidth, behavior: 'smooth' })

  // swipe up on the home bar, or swipe right from the left edge, to leave an app (iOS gestures)
  const swipe = useRef(null)
  const down = (e) => { swipe.current = { x: e.clientX, y: e.clientY } }
  const up = (e) => {
    const s0 = swipe.current; swipe.current = null
    if (!s0 || !top) return
    const dx = e.clientX - s0.x, dy = e.clientY - s0.y
    if (dy < -50 && Math.abs(dx) < 80) leave(top)
    else if (s0.x < 28 && dx > 70 && Math.abs(dy) < 60) leave(top)
  }
  // swipe down from the top-right of the status bar opens Control Center
  const stDown = useRef(null)
  const statusDown = (e) => { stDown.current = { x: e.clientX, y: e.clientY } }
  const statusUp = (e) => {
    const s0 = stDown.current; stDown.current = null
    if (!s0) return
    const dy = e.clientY - s0.y
    if (dy > 24 || (Math.abs(dy) < 6 && Math.abs(e.clientX - s0.x) < 6)) setCc((v) => !v)
  }
  useEffect(() => { if (top) setCc(false) }, [top?.id])
  // swipe up anywhere on the Control Center page to close it
  const ccS = useRef(null)
  const ccDown = (e) => { ccS.current = { y: e.clientY, x: e.clientX, t: e.target } }
  const ccUp = (e) => {
    const s0 = ccS.current; ccS.current = null
    if (s0 && !s0.t.closest?.('input') && s0.y - e.clientY > 70 && Math.abs(e.clientX - s0.x) < 90) setCc(false)
  }

  return (
    <div className={'mobile' + (cc ? ' cc-open' : '')}>
      <Wallpaper />
      <div className="m-status" onPointerDown={statusDown} onPointerUp={statusUp}>
        <b><Clock format="time" /></b>
        <span>{state.settings.wifi ? <Wifi size={14} /> : <WifiOff size={14} />} <BatteryMedium size={18} /></span>
      </div>

      <div className="m-pages" ref={pagesRef} onScroll={onScroll}>
        <section className="m-page m-today">
          <h2>Today</h2>
          <div className="m-widgets"><NowPlaying variant="mobile" /><WidgetStack visitors={visitors} /></div>
        </section>
        {pages.map((ids, n) => (
          <section className="m-page" key={n}>
            {n === 0 && (
              <div className="m-hero glass">
                <div>
                  <b>Hi, I'm Tanisha 👋</b>
                  <small>Tap an app to explore</small>
                </div>
                <div className="m-hero-btns">
                  <button onClick={() => ui({ recruiter: true })}><BriefcaseBusiness size={15} /> Recruiter</button>
                  <button className={listening ? 'listening' : ''} onClick={run} aria-label="Voice command"><Mic size={15} /></button>
                  <button onClick={() => ui({ spotlight: true })} aria-label="Search"><Search size={15} /></button>
                </div>
              </div>
            )}
            {n === 0 && <NowPlaying variant="mobile" />}
            <div className="m-grid">
              {ids.map((id) => (
                <button key={id} className="app-tile" onClick={() => open(id)}>
                  <AppIcon id={id} size={58} />
                  <span>{APPS[id].title}</span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="m-dots" aria-hidden="true">
        {[0, ...pages.map((_, n) => n + 1)].map((n) => <i key={n} className={n === page ? 'on' : ''} onClick={() => goTo(n)} />)}
      </div>

      <div className="m-dock glass">
        {DOCK.map((id) => (
          <button key={id} className="app-tile" onClick={() => open(id)} aria-label={APPS[id].title}>
            <AppIcon id={id} size={56} />
          </button>
        ))}
      </div>

      {/* one keyed list, so Safari is never remounted when it moves to the background */}
      {shown.map((w) => {
        const isTop = w.id === top?.id
        const C = getComponent(w.app)
        return (
          <div className={`m-app app-${w.app}${isTop ? '' : ' m-app-bg'}`} key={w.id} aria-hidden={!isTop} onPointerDown={isTop ? down : undefined} onPointerUp={isTop ? up : undefined}>
            <div className="m-app-bar">
              <button onClick={() => leave(w)}><ChevronLeft size={20} /> Home</button>
              <b>{w.app === 'finder' && w.props?.path ? w.props.path : w.title}</b>
              <button onClick={async () => toast('Link copied 🔗', await shareLink(w.props?.path === 'Projects' ? 'projects' : w.app), { silent: true, app: 'safari' })} aria-label="Share"><Share size={17} /></button>
            </div>
            <div className="window-body">
              <AppBoundary key={w.id}>
                <Suspense fallback={<div className="app-loading"><div className="spinner" /></div>}>
                  {C && <C win={w} sys={sys} />}
                </Suspense>
              </AppBoundary>
            </div>
            <div className="m-home-bar" onClick={() => leave(w)} />
          </div>
        )
      })}

      {cc && (
        <>
          <div className="control-center glass m-cc" onPointerDown={ccDown} onPointerUp={ccUp}>
            <MobileControlCenter onClose={() => setCc(false)} />
          </div>
        </>
      )}
      <QuickLook />
    </div>
  )
}
