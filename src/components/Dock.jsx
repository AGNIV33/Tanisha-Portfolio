import { useRef } from 'react'
import AppIcon from './AppIcon'
import { APPS, DOCK_APPS } from '../apps/registry'
import { useSystem } from '../system/store'

const MORE = ['timeline', 'guestbook', 'paint', 'camera', 'cards', 'snakes', 'activity', 'terminal']

export default function Dock() {
  const { state, open, ui, dispatch } = useSystem()
  const ref = useRef(null)
  const { dockSize, dockMagnify } = state.settings
  const running = new Set(state.windows.map((w) => (w.app === 'finder' && w.props?.path === 'Projects' ? 'projects' : w.app)))

  const onMove = (e) => {
    if (!dockMagnify) return
    ref.current.querySelectorAll('.dock-item').forEach((el) => {
      const r = el.getBoundingClientRect()
      const d = Math.abs(e.clientX - (r.left + r.width / 2))
      const k = Math.max(0, 1 - d / 190)
      const s = 1 + (1 - Math.cos(k * Math.PI)) / 2 * 0.75
      el.style.setProperty('--s', s.toFixed(3))
    })
  }
  // Launching an app that isn't running makes its icon bounce, like macOS.
  const launch = (e, id) => {
    if (!running.has(id) && id !== 'trash') {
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
    items.push(['Copy Link to App', () => navigator.clipboard?.writeText(`${location.origin}/?app=${id}`)])
    ui({ ctx: { x: e.clientX, y: Math.min(e.clientY, innerHeight - 40 - items.length * 28), items } })
  }

  const item = (id) => (
    <button key={id} className="dock-item" onClick={(e) => launch(e, id)} onContextMenu={(e) => menu(e, id)} aria-label={APPS[id].title}>
      <span className="dock-tip">{APPS[id].title}</span>
      <span className="dock-ic"><AppIcon id={id} size={dockSize} /></span>
      {running.has(id) && <i className="run-dot" />}
    </button>
  )

  return (
    <div className="dock-wrap">
      <div className="dock glass" ref={ref} onPointerMove={onMove} onPointerLeave={reset} style={{ '--ds': dockSize + 'px' }}>
        {DOCK_APPS.map(item)}
        <span className="dock-sep" />
        {MORE.filter((id) => running.has(id)).map(item)}
        <LaunchpadButton size={dockSize} />
        {item('trash')}
      </div>
    </div>
  )
}

function LaunchpadButton({ size }) {
  const { state, ui } = useSystem()
  return (
    <button className="dock-item" onClick={() => ui({ launchpad: !state.ui.launchpad, spotlight: false })} aria-label="All apps">
      <span className="dock-tip">All Apps</span>
      <div className="app-icon launchpad-icon" style={{ width: size, height: size, borderRadius: size * 0.235 }}>
        {Array.from({ length: 9 }, (_, i) => <i key={i} />)}
      </div>
    </button>
  )
}
