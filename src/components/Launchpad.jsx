import { useEffect, useMemo, useRef, useState } from 'react'
import { Search } from 'lucide-react'
import AppIcon from './AppIcon'
import { APPS } from '../apps/registry'
import { useSystem } from '../system/store'
import { layout, useLayout } from '../system/layout'

// Full-screen grid of every app, like Launchpad.
export default function Launchpad() {
  const { open, ui, toast } = useSystem()
  const lay = useLayout()
  const moved = useRef(false)
  const [q, setQ] = useState('')
  const [leaving, setLeaving] = useState(false)
  const close = () => { setLeaving(true); setTimeout(() => ui({ launchpad: false }), 180) }

  const apps = useMemo(() => {
    const s = q.toLowerCase().trim()
    return Object.entries(APPS)
      .filter(([, a]) => !s || a.title.toLowerCase().includes(s) || a.words?.some((w) => w.includes(s)))
      .map(([id, a]) => ({ id, title: a.title }))
  }, [q])

  const menu = (e, id) => {
    e.preventDefault()
    e.stopPropagation()
    ui({ ctx: { x: e.clientX, y: e.clientY, items: [
      ['Open', () => { close(); open(id) }],
      lay.dock.includes(id) ? ['Remove from Dock', () => layout.unpin(id)] : ['Keep in Dock', () => layout.pin(id)],
      lay.desk.includes(id) ? ['Remove from Desktop', () => layout.removeDesk(id)] : ['Add to Desktop', () => layout.addDesk(id)],
    ] } })
  }
  // Drag an app icon down onto the dock to keep it there.
  const dragToDock = (e, id) => {
    if (e.button !== 0) return
    const el = e.currentTarget
    const sx = e.clientX, sy = e.clientY
    moved.current = false
    const move = (ev) => {
      if (!moved.current && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 8) return
      moved.current = true
      el.style.transform = `translate(${ev.clientX - sx}px, ${ev.clientY - sy}px)`
      el.style.zIndex = 5
      el.style.pointerEvents = 'none'
    }
    const up = (ev) => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      el.style.cssText = ''
      if (moved.current && document.elementsFromPoint(ev.clientX, ev.clientY).some((n) => n.classList?.contains('dock'))) {
        layout.pin(id)
        toast('Kept in Dock', `${APPS[id].title} is now pinned to the Dock.`, { silent: true, app: id })
      }
      setTimeout(() => { moved.current = false }, 0)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  useEffect(() => {
    const k = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className={'launchpad' + (leaving ? ' leaving' : '')} onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <label className="lp-search" onPointerDown={(e) => e.stopPropagation()}>
        <Search size={14} />
        <input autoFocus placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && apps[0]) { close(); open(apps[0].id) } }} />
      </label>
      <div className="lp-grid" onPointerDown={(e) => e.target === e.currentTarget && e.nativeEvent.offsetX < e.currentTarget.clientWidth && close()}>
        {apps.map((a, i) => (
          <button key={a.id} className="lp-app" style={{ '--i': i }} onPointerDown={(e) => dragToDock(e, a.id)} onContextMenu={(e) => menu(e, a.id)} onClick={() => { if (moved.current) return; close(); open(a.id) }}>
            <AppIcon id={a.id} size={84} />
            <span>{a.title}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
