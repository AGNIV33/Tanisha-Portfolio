import { useRef } from 'react'
import AppIcon from './AppIcon'
import { APPS } from '../apps/registry'
import { useSystem } from '../system/store'
import { layout, useLayout } from '../system/layout'
import { sounds } from '../system/sounds'

export default function Dock() {
  const sys = useSystem()
  const { state, open, ui, dispatch } = sys
  const lay = useLayout()
  const ref = useRef(null)
  const moved = useRef(false)
  const { dockSize: wantedSize, dockMagnify, dockZoom, dockPos, dockAutoHide, dockStyle, dockSpacing, dockRound, dockIndicators, dockRecents, dockLabels, dockBounce, dockLaunchpad, dockTrash } = state.settings
  const vert = dockPos !== 'bottom'
  // A side dock has limited height, so shrink the icons until they all fit.
  const dockSize = vert ? Math.max(28, Math.min(wantedSize, Math.floor((innerHeight - 130) / (lay.dock.length + 4)) - dockSpacing)) : wantedSize
  const running = new Set(state.windows.map((w) => (w.app === 'finder' && w.props?.path === 'Projects' ? 'projects' : w.app)))

  const onMove = (e) => {
    if (!dockMagnify) return
    ref.current.querySelectorAll('.dock-item').forEach((el) => {
      const r = el.getBoundingClientRect()
      const d = vert ? Math.abs(e.clientY - (r.top + r.height / 2)) : Math.abs(e.clientX - (r.left + r.width / 2))
      const k = Math.max(0, 1 - d / 190)
      const s = 1 + (1 - Math.cos(k * Math.PI)) / 2 * (dockZoom - 1)
      el.style.setProperty('--s', s.toFixed(3))
    })
  }
  // Launching an app that isn't running makes its icon bounce, like macOS.
  const launch = (e, id) => {
    if (moved.current) return
    if (APPS[id]?.link) return open(id) // open links right away so the browser doesn't block the new tab
    if (dockBounce && !running.has(id) && id !== 'trash') {
      const ic = e.currentTarget.querySelector('.dock-ic')
      ic.classList.remove('bouncing')
      void ic.offsetWidth
      ic.classList.add('bouncing')
      setTimeout(() => ic.classList.remove('bouncing'), 1300)
      setTimeout(() => open(id), 380)
    } else open(id)
  }
  const reset = () => ref.current.querySelectorAll('.dock-item').forEach((el) => el.style.setProperty('--s', 1))

  const menu = (e, id) => {
    e.preventDefault()
    e.stopPropagation()
    const wins = state.windows.filter((w) => w.app === (APPS[id].alias?.app || id))
    const items = [[wins.length ? 'Show Window' : 'Open', () => open(id)]]
    if (wins.length) {
      items.push(['Hide', () => wins.forEach((w) => dispatch({ type: 'minimize', id: w.id }))])
      items.push(['Quit', () => dispatch({ type: 'closeApp', app: APPS[id].alias?.app || id })])
    }
    items.push(lay.dock.includes(id) ? ['Remove from Dock', () => layout.unpin(id)] : ['Keep in Dock', () => layout.pin(id)])
    if (id !== 'trash') items.push(lay.desk.includes(id) ? ['Remove from Desktop', () => layout.removeDesk(id)] : ['Add to Desktop', () => layout.addDesk(id)])
    items.push(['Copy Link to App', () => navigator.clipboard?.writeText(`${location.origin}/?app=${id}`)])
    ui({ ctx: { x: e.clientX, y: Math.min(e.clientY, innerHeight - 40 - items.length * 28), items } })
  }

  // Drag an icon up and out of the dock to remove it (with a puff of smoke, like macOS).
  const dragOut = (e, id) => {
    if (e.button !== 0 || id === 'trash' || !lay.dock.includes(id)) return
    const el = e.currentTarget
    const sx = e.clientX, sy = e.clientY
    const dockTop = ref.current.getBoundingClientRect().top
    moved.current = false
    let out = false
    const move = (ev) => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy
      if (!moved.current && Math.hypot(dx, dy) < 8) return
      moved.current = true
      out = ev.clientY < dockTop - 50
      el.style.transform = `translate(${dx}px, ${dy}px)`
      el.style.zIndex = 99
      el.style.opacity = out ? 0.6 : 1
      el.style.transition = 'none'
      el.classList.toggle('lifting', true)
    }
    const up = (ev) => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      el.classList.remove('lifting')
      el.style.cssText = ''
      if (moved.current && out) {
        const p = document.createElement('div')
        p.className = 'poof'
        p.style.left = ev.clientX + 'px'
        p.style.top = ev.clientY + 'px'
        document.body.appendChild(p)
        setTimeout(() => p.remove(), 600)
        sounds.pop?.()
        layout.unpin(id)
      }
      setTimeout(() => { moved.current = false }, 0)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  const extras = dockRecents ? [...running].filter((id) => APPS[id] && !lay.dock.includes(id) && id !== 'trash') : []
  const item = (id) => (
    <button key={id} className="dock-item" onPointerDown={(e) => dragOut(e, id)} onClick={(e) => launch(e, id)} onContextMenu={(e) => menu(e, id)} aria-label={APPS[id].title}>
      <span className="dock-tip">{APPS[id].title}</span>
      <span className="dock-ic"><AppIcon id={id} size={dockSize} /></span>
      {dockIndicators && running.has(id) && <i className="run-dot" />}
    </button>
  )

  // Right-click the dock itself (not an icon) for quick settings.
  const dockMenu = (e) => {
    e.preventDefault()
    e.stopPropagation()
    const set = (p) => () => sys.setSetting(p)
    ui({ ctx: { x: e.clientX, y: Math.max(40, e.clientY - 250), items: [
      [dockAutoHide ? 'Turn Hiding Off' : 'Turn Hiding On', set({ dockAutoHide: !dockAutoHide })],
      [dockMagnify ? 'Turn Magnification Off' : 'Turn Magnification On', set({ dockMagnify: !dockMagnify })],
      [(dockPos === 'left' ? '✓ ' : '   ') + 'Position on Left', set({ dockPos: 'left' })],
      [(dockPos === 'bottom' ? '✓ ' : '   ') + 'Position on Bottom', set({ dockPos: 'bottom' })],
      [(dockPos === 'right' ? '✓ ' : '   ') + 'Position on Right', set({ dockPos: 'right' })],
      ['Dock Settings…', () => open('settings', { tab: 'dock' })],
    ] } })
  }

  return (
    <>
    {dockAutoHide && <div className={'dock-hot ' + dockPos} />}
    <div className={`dock-wrap pos-${dockPos}` + (dockAutoHide ? ' autohide' : '')}>
      <div className={`dock glass style-${dockStyle}` + (dockRound ? '' : ' square') + (dockLabels ? '' : ' nolabels')} ref={ref} onPointerMove={onMove} onPointerLeave={reset} onContextMenu={dockMenu} style={{ '--ds': dockSize + 'px', gap: dockSpacing + 'px' }}>
        {lay.dock.filter((id) => APPS[id]).map(item)}
        {extras.length > 0 && <span className="dock-sep" />}
        {extras.map(item)}
        {(dockLaunchpad || dockTrash) && <span className="dock-sep" />}
        {dockLaunchpad && <LaunchpadButton size={dockSize} />}
        {dockTrash && item('trash')}
      </div>
    </div>
    </>
  )
}

function LaunchpadButton({ size }) {
  const { state, ui } = useSystem()
  return (
    <button className="dock-item" onClick={() => ui({ launchpad: !state.ui.launchpad, spotlight: false })} aria-label="All apps">
      <span className="dock-tip">All Apps</span>
      <div className="app-icon bs" style={{ width: size, height: size, borderRadius: size * 0.225 }}>
        <svg viewBox="0 0 100 100" width={size} height={size}>
          <defs>
            <linearGradient id="lpBg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f2f3f6" /><stop offset="1" stopColor="#9da3ad" /></linearGradient>
            <linearGradient id="lpBody" x1="0" x2="1"><stop offset="0" stopColor="#d9dce2" /><stop offset="1" stopColor="#fafafc" /></linearGradient>
          </defs>
          <rect width="100" height="100" fill="url(#lpBg)" />
          <g transform="rotate(45 50 50)">
            <path d="M50 14 C 64 26 66 46 62 66 H38 C34 46 36 26 50 14Z" fill="url(#lpBody)" stroke="#7b818c" strokeWidth="1.4" />
            <circle cx="50" cy="40" r="7" fill="#3a8ff0" stroke="#5a606b" strokeWidth="2" />
            <path d="M38 52 L28 70 L38 66Z M62 52 L72 70 L62 66Z" fill="#e0453a" stroke="#a82e26" strokeWidth="1" />
            <path d="M44 66 H56 L50 84Z" fill="#ffb02e" />
          </g>
        </svg>
      </div>
    </button>
  )
}
