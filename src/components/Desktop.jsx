import { useRef, useState } from 'react'
import Wallpaper from './Wallpaper'
import MenuBar from './MenuBar'
import Dock from './Dock'
import Window from './Window'
import ControlCenter from './ControlCenter'
import Widgets from './Widgets'
import DesktopWidgets from './DesktopWidgets'
import DesktopStickies from './DesktopStickies'
import NowPlaying from './NowPlaying'
import { layout, useLayout } from '../system/layout'
import QuickLook from './QuickLook'
import Launchpad from './Launchpad'
import MissionControl from './MissionControl'
import SpacesBar from './SpacesBar'
import { sounds } from '../system/sounds'
import AppIcon from './AppIcon'
import { APPS } from '../apps/registry'
import { useSystem } from '../system/store'

export default function Desktop({ visitors }) {
  const { state, open, ui, toast, dispatch } = useSystem()
  const lay = useLayout()
  const [sel, setSel] = useState(null)
  const [pos, setPos] = useState(() => { try { return JSON.parse(localStorage.getItem('tos.iconPos') || '{}') } catch { return {} } })
  const dragged = useRef(false)

  const savePos = (p) => { setPos(p); localStorage.setItem('tos.iconPos', JSON.stringify(p)) }
  const dragIcon = (e, id) => {
    if (e.button !== 0) return
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    const dx = e.clientX - r.left
    const dy = e.clientY - r.top
    const sx = e.clientX
    const sy = e.clientY
    dragged.current = false
    const move = (ev) => {
      if (!dragged.current && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5) return
      dragged.current = true
      el.classList.add('dragging')
      el.style.position = 'fixed'
      el.style.left = ev.clientX - dx + 'px'
      el.style.top = ev.clientY - dy + 'px'
      el.style.zIndex = 50
    }
    const up = (ev) => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      el.classList.remove('dragging')
      if (!dragged.current) return
      const x = Math.max(0, Math.min(innerWidth - 96, ev.clientX - dx))
      const y = Math.max(30, Math.min(innerHeight - 100, ev.clientY - dy))
      const over = document.elementsFromPoint(ev.clientX, ev.clientY).find((n) => n !== el && n.closest?.('.desk-icon'))?.closest('.desk-icon')
      const target = over?.dataset.id
      if (target === 'trash' && id !== 'trash') {
        sounds.trash?.()
        toast('Move to Bin?', `${APPS[id].title} is part of the portfolio, so it bounced right back out. 🙈`, { app: 'trash' })
        el.style.cssText = ''
        const { [id]: _drop, ...rest } = pos
        savePos(rest)
      } else if (target === 'projects' && id !== 'projects') {
        toast('Moved into Projects', `${APPS[id].title} is now hanging out with the projects. Well, in spirit.`, { app: 'projects' })
        el.style.cssText = ''
      } else {
        el.style.cssText = ''
        savePos({ ...pos, [id]: { x, y } })
      }
      setTimeout(() => { dragged.current = false }, 0)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }
  const iconSize = state.settings.iconSize || 54
  const top = state.windows.reduce((m, w) => (!w.minimized && w.z > (m?.z || 0) ? w : m), null)
  const stageList = state.ui.stage ? state.windows.filter((w) => !w.minimized && !w.maximized && !w.full && w.id !== top?.id && state.space === null) : []

  const onContext = (e) => {
    if (e.target.closest('.window, .dock, .menubar')) return
    e.preventDefault()
    const ic = e.target.closest('.desk-icon')
    if (ic?.dataset.id) {
      const id = ic.dataset.id
      return ui({ ctx: { x: e.clientX, y: e.clientY, items: [
        ['Open', () => open(id)],
        ['Quick Look', () => ui({ quicklook: { title: APPS[id].title, kind: 'text', data: `${APPS[id].title}\n\nClick it to open.` } })],
        ['Copy Link', () => navigator.clipboard?.writeText(`${location.origin}/?app=${id}`).then(() => toast('Link copied 🔗', `${location.origin}/?app=${id}`, { silent: true, app: 'safari' }))],
        ...(id === 'trash' ? [] : [['Remove from Desktop', () => layout.removeDesk(id)]]),
        ['Reset Icon Positions', () => savePos({})],
      ] } })
    }
    ui({ ctx: { x: e.clientX, y: e.clientY } })
  }

  const ctxItems = [
    ['Change Wallpaper…', () => open('settings', { tab: 'wallpaper' })],
    ['Mission Control', () => ui({ mission: true })],
    [state.ui.stage ? 'Turn Stage Manager Off' : 'Turn Stage Manager On', () => ui({ stage: !state.ui.stage })],
    ['Reset Icon Positions', () => savePos({})],
    ['New Sticky Note', () => layout.addSticky({ x: 360 + Math.random() * 120, y: 120 + Math.random() * 80 })],
    ['Edit Widgets…', () => window.dispatchEvent(new Event('tos:widget-gallery'))],
    ['Reset Desktop Layout', () => { savePos({}); layout.reset() }],
    ['Recruiter Mode', () => ui({ recruiter: true })],
    ['Show Widgets', () => ui({ widgets: true })],
    ['Lock Screen', () => window.dispatchEvent(new Event('tos:lock'))],
    ['Start Screen Saver', () => window.dispatchEvent(new Event('tos:screensaver'))],
    ['About This Mac', () => open('activity', { tab: 'about' })],
  ]

  return (
    <div className={'desktop' + (state.space !== null ? ' in-space' : '') + (state.ui.stage ? ' stage-on' : '') + (state.ui.launchpad ? ' lp-open' : '')} onContextMenu={onContext} onPointerDown={(e) => {
      if (!e.target.closest('.ctx-menu')) state.ui.ctx && ui({ ctx: null })
      if (!e.target.closest('.desk-icon')) setSel(null)
    }}>
      <Wallpaper />
      <MenuBar visitors={visitors} activeApp={top?.app} />

      <div className="desk-icons" style={{ '--is': iconSize + 'px' }}>
        {lay.desk.map((id) => (
          <button
            key={id}
            data-id={id}
            className={'desk-icon' + (sel === id ? ' sel' : '')}
            style={pos[id] ? { position: 'fixed', left: pos[id].x, top: pos[id].y } : undefined}
            onPointerDown={(e) => dragIcon(e, id)}
            onClick={() => { if (!dragged.current) { setSel(id); open(id) } }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') open(id)
              if (e.key === ' ') { e.preventDefault(); ui({ quicklook: { title: APPS[id].title, kind: 'text', data: `${APPS[id].title}\n\nClick it to open.` } }) }
            }}
          >
            <AppIcon id={id} size={iconSize} />
            <span>{id === 'resume' ? 'Resume.pdf' : APPS[id].title}</span>
          </button>
        ))}
        {state.showHidden && (
          <button className="desk-icon hidden-file" onClick={() => open('finder', { path: '.secrets' })}>
            <AppIcon id="finder" size={iconSize} />
            <span>.secrets</span>
          </button>
        )}
      </div>

      <DesktopWidgets />
      <DesktopStickies />
      <NowPlaying />

      <div className="windows">
        {state.windows.map((w) => (
          <Window key={w.id} win={w} focused={top?.id === w.id} stageIdx={stageList.indexOf(w)} />
        ))}
      </div>

      {state.space !== null && <><div className="edge-top" /><div className="edge-bottom" /></>}
      <SpacesBar />
      <Dock />
      {state.ui.launchpad && <Launchpad />}
      {state.ui.mission && <MissionControl />}
      {state.ui.cc && <ControlCenter />}
      <Widgets open={state.ui.widgets} visitors={visitors} />
      <QuickLook />

      {state.ui.ctx && (
        <div className="ctx-menu glass" style={{ left: Math.min(state.ui.ctx.x, innerWidth - 220), top: Math.min(state.ui.ctx.y, innerHeight - 40 - 30 * (state.ui.ctx.items || ctxItems).length) }}>
          {(state.ui.ctx.items || ctxItems).map(([label, fn]) => (
            <button key={label} onClick={() => { ui({ ctx: null }); fn() }}>{label}</button>
          ))}
        </div>
      )}
    </div>
  )
}
