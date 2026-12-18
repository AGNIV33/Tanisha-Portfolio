import { Briefcase, FolderOpen, Mail, Sparkles, ListChecks, Palette, Code2, Lightbulb } from 'lucide-react'
import { profile } from '../data/profile'
import { useSystem } from '../system/store'
import { layout, useLayout } from '../system/layout'

const RINGS = [
  ['Design', 92, '#ff375f', Palette],
  ['Code', 85, '#30d158', Code2],
  ['Ideas', 98, '#0a84ff', Lightbulb],
  ['Coffee', 75, '#ffd60a', Sparkles],
]

function Ring({ label, pct, color, Icon }) {
  const r = 24
  const c = 2 * Math.PI * r
  return (
    <div className="dw-ring" title={`${label} ${pct}%`}>
      <svg viewBox="0 0 60 60">
        <circle cx="30" cy="30" r={r} className="dw-track" />
        <circle cx="30" cy="30" r={r} className="dw-arc" style={{ stroke: color, strokeDasharray: `${(c * pct) / 100} ${c}` }} transform="rotate(-90 30 30)" />
      </svg>
      <Icon size={17} style={{ color }} />
    </div>
  )
}

const SIZES = ['s', 'm', 'l']
const NAMES = { rings: 'Activity Rings', cal: 'Calendar', tiles: 'Shortcuts', rem: 'Reminders' }

export default function DesktopWidgets() {
  const { open, ui } = useSystem()
  const lay = useLayout()
  // One frame for every widget: right-click to resize or remove, drag the corner grip to change size.
  const frame = (id, cls, children) => {
    const w = lay.widgets[id]
    if (w.hidden) return null
    const size = w.size || 's'
    const menu = (e) => {
      e.preventDefault()
      e.stopPropagation()
      ui({ ctx: { x: e.clientX, y: e.clientY, items: [
        ...SIZES.map((z, i) => [(size === z ? '✓ ' : '   ') + ['Small', 'Medium', 'Large'][i], () => layout.widgetSize(id, z)]),
        ['Remove Widget', () => layout.hideWidget(id)],
      ] } })
    }
    const grip = (e) => {
      e.preventDefault()
      e.stopPropagation()
      let i = SIZES.indexOf(size)
      const sx = e.clientX
      const move = (ev) => {
        const j = Math.max(0, Math.min(2, SIZES.indexOf(size) + Math.round((ev.clientX - sx) / 70)))
        if (j !== i) { i = j; layout.widgetSize(id, SIZES[j]) }
      }
      const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up) }
      window.addEventListener('pointermove', move)
      window.addEventListener('pointerup', up)
    }
    return (
      <div className={`dw ${cls} dw-${size}`} onContextMenu={menu}>
        {children}
        <span className="dw-grip" onPointerDown={grip} title="Drag to resize" />
      </div>
    )
  }
  const d = new Date()
  const first = new Date(d.getFullYear(), d.getMonth(), 1).getDay()
  const days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
  const todo = [profile.availability?.note || 'Reply to recruiters', 'Update the portfolio', 'Say hi to a visitor']
  return (
    <div className="dwidgets" aria-label="Widgets">
      {frame('rings', 'dw-rings', <>
        <div className="dw-ring-row">{RINGS.map(([l, p, c, I]) => <Ring key={l} label={l} pct={p} color={c} Icon={I} />)}</div>
        <span className="dw-big">{RINGS[0][1]}%</span>
        <small>Design energy today</small>
      </>)}
      {frame('cal', 'dw-cal', <>
        <b>{d.toLocaleDateString(undefined, { month: 'long' }).toUpperCase()}</b>
        <div className="dw-grid">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((x, i) => <span key={i} className="h">{x}</span>)}
          {Array.from({ length: first }, (_, i) => <span key={'e' + i} />)}
          {Array.from({ length: days }, (_, i) => <span key={i} className={i + 1 === d.getDate() ? 'today' : ''}>{i + 1}</span>)}
        </div>
      </>)}
      {frame('tiles', 'dw-tiles', <>
        {[
          ['Open to work', Briefcase, 'calendar', true],
          ['Projects', FolderOpen, 'projects', true],
          ['Say hello', Mail, 'mail', false],
          ['Ask AI', Sparkles, 'assistant', false],
          [profile.location?.split(',')[0] || 'India', null, null, false],
        ].map(([t, I, app, on]) => (
          <button key={t} className={'dw-tile' + (on ? ' on' : '')} onClick={() => app && open(app)}>
            {I ? <I size={15} /> : <span className="dw-deg">28°</span>}
            <span>{t}</span>
          </button>
        ))}
      </>)}
      {frame('rem', 'dw-rem', <>
        <div className="dw-rem-top"><span className="dw-rem-ic"><ListChecks size={15} /></span><span className="dw-rem-n">{todo.length}</span></div>
        <b>Reminders</b>
        {todo.map((t) => <p key={t}><i />{t}</p>)}
      </>)}
    </div>
  )
}
