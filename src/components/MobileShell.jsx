import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Wifi, WifiOff, BatteryMedium, ChevronLeft, Share, Mic, BriefcaseBusiness, Search, Moon, Plane, LockKeyhole } from 'lucide-react'
import AppBoundary from './AppBoundary'
import Wallpaper from './Wallpaper'
import AppIcon from './AppIcon'
import QuickLook from './QuickLook'
import MobileControlCenter, { ScreenLight } from './MobileControlCenter'
import MobileWidgets from './MobileWidgets'
import NowPlaying from './NowPlaying'
import { useHomeLayout, useIconDrag } from './useHomeLayout'
import { useMedia } from '../system/media'
import { Clock, useVoice } from './MenuBar'
import { APPS, getComponent } from '../apps/registry'
import { shareLink, useSystem } from '../system/store'
import './MobileShell.css'

const ROW_H = 98 // height of one icon row (icon + label + gap)
const HERO_H = 126
const CLOSE_MS = 340
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function MobileShell({ visitors }) {
  const sys = useSystem()
  const { state, open, dispatch, ui, toast } = sys
  const s = state.settings
  const [cc, setCc] = useState(false)
  const { listening, run } = useVoice()
  const top = state.windows.reduce((m, w) => (!w.minimized && w.z > (m?.z || 0) ? w : m), null)
  const shown = state.windows.filter((w) => w.id === top?.id || w.app === 'safari')
  const np = useMedia()
  const [layout, setLayout, resetLayout] = useHomeLayout()
  const [edit, setEdit] = useState(false)

  // iOS-style zoom: remember where each app's icon was, so the app grows out of it and shrinks back into it.
  const origins = useRef({})
  const [closing, setClosing] = useState(null)
  const zoomVars = (app) => {
    const o = origins.current[app]
    if (!o) return { '--tx': '0px', '--ty': '40px', '--zs': 0.86 }
    return { '--tx': `${o.x - innerWidth / 2}px`, '--ty': `${o.y - innerHeight / 2}px`, '--zs': Math.max(0.08, o.w / innerWidth) }
  }
  const launch = (id, el) => {
    const r = el?.querySelector('.app-icon, img, svg, div')?.getBoundingClientRect() || el?.getBoundingClientRect()
    if (r) origins.current[APPS[id]?.alias?.app || id] = { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }
    open(id)
  }
  // Safari is kept alive in the background (minimized, not closed) so YouTube / Spotify keep playing
  const leave = (w) => {
    if (closing) return
    const done = () => { setClosing(null); dispatch({ type: w.app === 'safari' ? 'minimize' : 'close', id: w.id }) }
    if (reducedMotion() || s.lowPower) return done()
    setClosing(w.id)
    setTimeout(done, CLOSE_MS)
  }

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
  const HOME = layout.home
  const rows1 = Math.max(1, Math.floor((H - HERO_H - (np ? 84 : 0) - 24) / ROW_H))
  const rowsN = Math.max(1, Math.floor((H - 24) / ROW_H))
  const pages = []
  let i = 0
  pages.push(HOME.slice(i, (i += rows1 * 4)))
  while (i < HOME.length) pages.push(HOME.slice(i, (i += rowsN * 4)))
  const onScroll = (e) => setPage(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))
  const goTo = (n) => pagesRef.current?.scrollTo({ left: n * pagesRef.current.clientWidth, behavior: 'smooth' })

  const { bind, ghost, consumeClick } = useIconDrag({ edit, setEdit, setLayout, pagesRef })
  useEffect(() => { if (top) setEdit(false) }, [top?.id])
  useEffect(() => {
    if (!edit) return
    const k = (e) => { if (e.key === 'Escape') setEdit(false) }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [edit])

  // Smoothly slide icons into their new places while rearranging (FLIP).
  const rects = useRef(new Map())
  useLayoutEffect(() => {
    const els = document.querySelectorAll('.mobile [data-slot]')
    const next = new Map()
    els.forEach((el) => next.set(el.dataset.slot, el.getBoundingClientRect()))
    if (edit && !reducedMotion()) {
      els.forEach((el) => {
        const a = rects.current.get(el.dataset.slot)
        const b = next.get(el.dataset.slot)
        if (!a || el.dataset.slot === ghost?.id) return
        const dx = a.left - b.left, dy = a.top - b.top
        if ((!dx && !dy) || Math.abs(dx) > 260 || Math.abs(dy) > 400) return
        el.style.transition = 'none'
        el.style.transform = `translate(${dx}px, ${dy}px)`
        requestAnimationFrame(() => {
          el.style.transition = 'transform .32s cubic-bezier(.25,1,.35,1)'
          el.style.transform = ''
        })
      })
    }
    rects.current = next
  }, [layout, edit])

  // swipe up on the home bar, or swipe right from the left edge, to leave an app (iOS gestures)
  const swipe = useRef(null)
  const down = (e) => { swipe.current = { x: e.clientX, y: e.clientY } }
  const up = (e) => {
    const s0 = swipe.current; swipe.current = null
    if (!s0 || !top) return
    const dx = e.clientX - s0.x, dy = e.clientY - s0.y
    if (dy < -50 && Math.abs(dx) < 80 && s0.y > innerHeight - 90) leave(top)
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
    if (s0 && !s0.t.closest?.('input, .mcc-v') && s0.y - e.clientY > 70 && Math.abs(e.clientX - s0.x) < 90) setCc(false)
  }

  const tile = (id, list, size, label) => (
    <button
      key={id}
      className={'app-tile' + (ghost?.id === id ? ' m-dragging' : '')}
      {...bind(id, list)}
      onClick={(e) => { if (!consumeClick()) launch(id, e.currentTarget) }}
      aria-label={label ? undefined : APPS[id].title}
    >
      <AppIcon id={id} size={size} />
      {label && <span>{APPS[id].title}</span>}
    </button>
  )

  return (
    <div className={'mobile' + (cc ? ' cc-open' : '') + (edit ? ' m-editing' : '') + (s.lowPower ? ' m-lowpower' : '') + (top && !closing ? ' m-app-open' : '')}>
      <Wallpaper />
      <div className="m-status" onPointerDown={statusDown} onPointerUp={statusUp}>
        <b><Clock format="time" /></b>
        <span>
          {s.focus && <Moon size={13} fill="currentColor" aria-label="Do Not Disturb on" />}
          {s.orientLock && <LockKeyhole size={13} aria-label="Orientation lock on" />}
          {s.airplane ? <Plane size={14} /> : s.wifi ? <Wifi size={14} /> : <WifiOff size={14} />}
          <BatteryMedium size={18} className={s.lowPower ? 'm-batt-low' : ''} />
        </span>
      </div>

      {edit && (
        <div className="m-edit-bar">
          <button onClick={() => { resetLayout(); toast('Home Screen', 'Icons are back in their original places.', { app: 'settings', silent: true }) }}>Reset</button>
          <button className="m-done" onClick={() => setEdit(false)}>Done</button>
        </div>
      )}

      <div className="m-pages" ref={pagesRef} onScroll={onScroll} onClick={(e) => { if (edit && !e.target.closest('.app-tile, .mw, .mw-add, button')) setEdit(false) }}>
        <section className="m-page m-today">
          <h2>Today</h2>
          <div className="m-widgets">
            <NowPlaying variant="mobile" />
            <MobileWidgets visitors={visitors} edit={edit} setEdit={setEdit} />
          </div>
        </section>
        {pages.map((ids, n) => (
          <section className="m-page" key={n}>
            {n === 0 && (
              <div className="m-hero glass">
                <div>
                  <b>Hi, I'm Tanisha 👋</b>
                  <small>{edit ? 'Drag apps to move them around' : 'Tap an app to explore · hold to rearrange'}</small>
                </div>
                <div className="m-hero-btns">
                  <button onClick={() => ui({ recruiter: true })}><BriefcaseBusiness size={15} /> Recruiter</button>
                  <button className={listening ? 'listening' : ''} onClick={() => window.dispatchEvent(new Event('tos:siri'))} aria-label="Siri"><Mic size={15} /></button>
                  <button onClick={() => ui({ spotlight: true })} aria-label="Search"><Search size={15} /></button>
                </div>
              </div>
            )}
            {n === 0 && <NowPlaying variant="mobile" />}
            <div className="m-grid">{ids.map((id) => tile(id, 'home', 58, true))}</div>
          </section>
        ))}
      </div>

      <div className="m-dots" aria-hidden="true">
        {[0, ...pages.map((_, n) => n + 1)].map((n) => <i key={n} className={n === page ? 'on' : ''} onClick={() => goTo(n)} />)}
      </div>

      <div className="m-dock glass">{layout.dock.map((id) => tile(id, 'dock', 56, false))}</div>

      {ghost && (
        <div className="m-ghost" style={{ transform: `translate(${ghost.x}px, ${ghost.y}px)` }} aria-hidden="true">
          <AppIcon id={ghost.id} size={58} />
        </div>
      )}

      {/* one keyed list, so Safari is never remounted when it moves to the background */}
      {shown.map((w) => {
        const isTop = w.id === top?.id
        const C = getComponent(w.app)
        return (
          <div
            className={`m-app m-zoom app-${w.app}${isTop ? '' : ' m-app-bg'}${closing === w.id ? ' m-closing' : ''}`}
            key={w.id}
            style={zoomVars(w.app)}
            aria-hidden={!isTop}
            onPointerDown={isTop ? down : undefined}
            onPointerUp={isTop ? up : undefined}
          >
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
        <div className="control-center glass m-cc" onPointerDown={ccDown} onPointerUp={ccUp}>
          <MobileControlCenter onClose={() => setCc(false)} />
        </div>
      )}
      <ScreenLight />
      <QuickLook />
    </div>
  )
}
