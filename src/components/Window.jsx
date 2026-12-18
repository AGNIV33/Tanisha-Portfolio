import AppBoundary from './AppBoundary'
import { memo, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { genie, dockTargetRect, prewarm } from '../system/genie'
import { Share } from 'lucide-react'
import { APPS, getComponent } from '../apps/registry'
import { shareLink, useSystem } from '../system/store'

function Spinner() {
  return (
    <div className="app-loading">
      <div className="spinner" />
    </div>
  )
}

// Screen areas a window can snap to when dragged to an edge.
export function snapZone(px, py) {
  const W = window.innerWidth
  const H = window.innerHeight
  const top = 28
  const bottom = H - 8
  const hh = bottom - top
  if (py < 12 && px > 60 && px < W - 60) return { name: 'max', rect: null }
  if (px < 10) return { name: 'left', rect: { x: 0, y: top, w: W / 2, h: hh } }
  if (px > W - 10) return { name: 'right', rect: { x: W / 2, y: top, w: W / 2, h: hh } }
  return null
}

function Window({ win, focused, stageIdx = -1 }) {
  const sys = useSystem()
  const { dispatch, toast } = sys
  const ref = useRef(null)
  const [closing, setClosing] = useState(false)
  const Comp = getComponent(win.app)
  const app = APPS[win.app]
  const [hidden, setHidden] = useState(win.minimized)
  const prevMin = useRef(win.minimized)
  const restoring = useRef(false)
  const dockTitle = win.app === 'finder' ? 'Finder' : app.title

  // Open: a quick, soft zoom-in like a macOS window appearing.
  useEffect(() => {
    const el = ref.current
    if (!el || win.minimized) return
    el.animate(
      [
        { transform: 'scale(.88)', opacity: 0 },
        { transform: 'scale(1.008)', opacity: 1, offset: 0.7 },
        { transform: 'scale(1)', opacity: 1 },
      ],
      { duration: 300, easing: 'cubic-bezier(.2,.8,.3,1)' }
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // Minimize: genie into the dock icon.  Restore: genie back out of it.
  useEffect(() => {
    if (prevMin.current === win.minimized) return
    prevMin.current = win.minimized
    const el = ref.current
    if (!el) return
    if (win.minimized) {
      if (reduce()) return setHidden(true)
      genie(el, dockTargetRect(dockTitle), 'in').then(() => {
        setHidden(true)
        requestAnimationFrame(() => { el.style.visibility = '' })
      })
    } else {
      restoring.current = !reduce()
      setHidden(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [win.minimized])

  useLayoutEffect(() => {
    if (hidden || !restoring.current) return
    restoring.current = false
    genie(ref.current, dockTargetRect(dockTitle), 'out', 560)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hidden])

  const startDrag = (e) => {
    if (win.maximized || win.full || staged || e.button !== 0 || e.target.closest('button, input')) return
    const el = ref.current
    const sx = e.clientX - win.x
    const sy = e.clientY - win.y
    let x = win.x
    let y = win.y
    el.classList.add('dragging')
    el.style.transition = 'none' // React may rewrite className on focus, so don't rely on the class alone
    let zone = null
    let ghost = null
    const showGhost = (z) => {
      if (!z) { ghost?.classList.remove('on'); return }
      if (!ghost) { ghost = document.createElement('div'); ghost.className = 'snap-ghost'; document.body.appendChild(ghost) }
      const r = z.rect || { x: 0, y: 28, w: window.innerWidth, h: window.innerHeight - 36 }
      Object.assign(ghost.style, { left: r.x + 6 + 'px', top: r.y + 6 + 'px', width: r.w - 12 + 'px', height: r.h - 12 + 'px' })
      requestAnimationFrame(() => ghost?.classList.add('on'))
    }
    const move = (ev) => {
      x = Math.min(window.innerWidth - 80, Math.max(-win.w + 120, ev.clientX - sx))
      y = Math.min(window.innerHeight - 60, Math.max(28, ev.clientY - sy))
      el.style.transform = `translate(${x - win.x}px, ${y - win.y}px)`
      const z = snapZone(ev.clientX, ev.clientY)
      if (z?.name !== zone?.name) { zone = z; showGhost(z) }
    }
    const up = () => {
      // Commit the final position straight to the element, then clear the transform in the same frame.
      // Otherwise the window flashes back to where it started until React re-renders.
      if (!zone) { el.style.left = x + 'px'; el.style.top = y + 'px' }
      el.style.transform = ''
      el.classList.remove('dragging')
      requestAnimationFrame(() => { el.style.transition = '' })
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      ghost?.remove()
      if (zone?.name === 'max') dispatch({ type: 'maximize', id: win.id })
      else if (zone) dispatch({ type: 'snap', id: win.id, rect: zone.rect })
      else dispatch({ type: 'rect', id: win.id, rect: { x, y } })
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  const startResize = (e, dir) => {
    e.stopPropagation()
    e.preventDefault()
    const el = ref.current
    const sx = e.clientX
    const sy = e.clientY
    let w = win.w
    let h = win.h
    const move = (ev) => {
      if (dir.includes('e')) w = Math.max(320, win.w + ev.clientX - sx)
      if (dir.includes('s')) h = Math.max(220, win.h + ev.clientY - sy)
      el.style.width = w + 'px'
      el.style.height = h + 'px'
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      dispatch({ type: 'rect', id: win.id, rect: { w, h } })
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  const close = () => {
    setClosing(true)
    setTimeout(() => dispatch({ type: 'close', id: win.id }), 170)
  }

  const share = async () => {
    const url = await shareLink(win.app === 'finder' && win.props?.path === 'Projects' ? 'projects' : win.app)
    toast('Link copied 🔗', url, { silent: true, app: 'safari' })
  }

  const inSpace = win.full ? sys.state.space === win.id : sys.state.space === null
  const staged = stageIdx >= 0 && !win.maximized && !win.full
  const style = win.maximized
    ? { zIndex: win.z }
    : staged
      ? { left: 16, top: 56 + stageIdx * 128, width: win.w, height: win.h, zIndex: win.z, transform: `scale(${Math.min(0.2, 160 / win.w)})`, transformOrigin: 'top left' }
      : { left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z }

  return (
    <div
      ref={ref}
      data-wid={win.id}
      className={`window ${focused ? 'focused' : ''} ${win.maximized ? 'max' : ''} ${win.full ? 'full' : ''} ${staged ? 'staged' : ''} ${!inSpace ? 'offspace' : ''} ${hidden ? 'min' : ''} ${closing ? 'closing' : ''} app-${win.app}`}
      style={style}
      onPointerDown={() => !focused && dispatch({ type: 'focus', id: win.id })}
    >
      <div className="titlebar" onPointerDown={startDrag} onDoubleClick={() => dispatch({ type: win.snapped ? 'unsnap' : 'maximize', id: win.id })} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); sys.ui({ ctx: { x: e.clientX, y: e.clientY, items: [['Minimize', () => dispatch({ type: 'minimize', id: win.id })], ['Zoom', () => dispatch({ type: 'maximize', id: win.id })], [win.full ? 'Exit Full Screen' : 'Enter Full Screen', () => dispatch({ type: 'full', id: win.id })], ['Snap Left', () => dispatch({ type: 'snap', id: win.id, rect: snapZone(0, 300).rect })], ['Snap Right', () => dispatch({ type: 'snap', id: win.id, rect: snapZone(window.innerWidth, 300).rect })], ['Close', close]] } }) }}>
        <div className="lights" onPointerEnter={() => prewarm(ref.current)}>
          <button className="light red" onClick={close} aria-label="Close" />
          <button className="light yellow" onClick={() => dispatch({ type: 'minimize', id: win.id })} aria-label="Minimize" />
          <button className="light green" onClick={(e) => dispatch({ type: e.altKey ? 'maximize' : 'full', id: win.id })} aria-label="Full screen" title="Full screen (Alt-click to zoom)" />
        </div>
        <div className="title">{win.props?.path && win.app === 'finder' ? win.props.path : win.title || app.title}</div>
        <button className="title-share" onClick={share} title="Copy a link straight to this app">
          <Share size={14} />
        </button>
      </div>
      <div className="window-body">
        <AppBoundary><Suspense fallback={<Spinner />}>{Comp && <Comp win={win} sys={sys} />}</Suspense></AppBoundary>
      </div>
      {!win.maximized && !win.full && !staged && (
        <>
          <div className="rz rz-e" onPointerDown={(e) => startResize(e, 'e')} />
          <div className="rz rz-s" onPointerDown={(e) => startResize(e, 's')} />
          <div className="rz rz-se" onPointerDown={(e) => startResize(e, 'se')} />
        </>
      )}
    </div>
  )
}

export default memo(Window)
