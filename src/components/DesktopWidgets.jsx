import { Briefcase, FolderOpen, Mail, Sparkles, ListChecks, Palette, Code2, Lightbulb } from 'lucide-react'
import { profile } from '../data/profile'
import { useSystem } from '../system/store'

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

export default function DesktopWidgets() {
  const { open } = useSystem()
  const d = new Date()
  const first = new Date(d.getFullYear(), d.getMonth(), 1).getDay()
  const days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
  const todo = [profile.availability?.note || 'Reply to recruiters', 'Update the portfolio', 'Say hi to a visitor']
  return (
    <div className="dwidgets" aria-label="Widgets">
      <div className="dw dw-rings">
        <div className="dw-ring-row">{RINGS.map(([l, p, c, I]) => <Ring key={l} label={l} pct={p} color={c} Icon={I} />)}</div>
        <span className="dw-big">{RINGS[0][1]}%</span>
        <small>Design energy today</small>
      </div>
      <div className="dw dw-cal">
        <b>{d.toLocaleDateString(undefined, { month: 'long' }).toUpperCase()}</b>
        <div className="dw-grid">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((x, i) => <span key={i} className="h">{x}</span>)}
          {Array.from({ length: first }, (_, i) => <span key={'e' + i} />)}
          {Array.from({ length: days }, (_, i) => <span key={i} className={i + 1 === d.getDate() ? 'today' : ''}>{i + 1}</span>)}
        </div>
      </div>
      <div className="dw dw-tiles">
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
      </div>
      <div className="dw dw-rem">
        <div className="dw-rem-top"><span className="dw-rem-ic"><ListChecks size={15} /></span><span className="dw-rem-n">{todo.length}</span></div>
        <b>Reminders</b>
        {todo.map((t) => <p key={t}><i />{t}</p>)}
      </div>
    </div>
  )
}
