import { useState } from 'react'
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react'
import { profile as p } from '../data/profile'

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const same = (a, b) => a.toDateString() === b.toDateString()

export default function CalendarApp({ sys }) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1))
  const [sel, setSel] = useState(today)
  const first = month.getDay()
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const slotsFor = (d) => (d < today ? [] : p.availability.weekly[d.getDay()] || [])
  const slots = slotsFor(sel)

  const book = (time) => {
    const when = `${sel.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })} at ${time} ${p.availability.timezone}`
    if (p.availability.bookingUrl) return window.open(p.availability.bookingUrl, '_blank', 'noopener')
    sys.open('mail', { compose: true, subject: `Chat on ${when}?` })
  }

  return (
    <div className="calendar">
      <div className="cal-main">
        <div className="cal-head">
          <h2>{month.toLocaleDateString(undefined, { month: 'long' })} <span>{month.getFullYear()}</span></h2>
          <div className="cal-nav">
            <button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><ChevronLeft size={16} /></button>
            <button onClick={() => { setMonth(new Date(today.getFullYear(), today.getMonth(), 1)); setSel(today) }}>Today</button>
            <button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><ChevronRight size={16} /></button>
          </div>
        </div>
        <div className="cal-grid">
          {DOW.map((d) => <div key={d} className="cal-dow">{d}</div>)}
          {Array.from({ length: first }, (_, i) => <div key={'e' + i} />)}
          {Array.from({ length: days }, (_, i) => {
            const d = new Date(month.getFullYear(), month.getMonth(), i + 1)
            const n = slotsFor(d).length
            return (
              <button key={i} className={'cal-day' + (same(d, today) ? ' today' : '') + (same(d, sel) ? ' sel' : '') + (d < today ? ' past' : '')} onClick={() => setSel(d)}>
                <span>{i + 1}</span>
                {n > 0 && <em className="free">{n} free</em>}
              </button>
            )
          })}
        </div>
      </div>
      <aside className="cal-side">
        <h3>{sel.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</h3>
        <p className="s-muted">When {p.firstName} is free to chat or interview · {p.availability.timezone}</p>
        {slots.length ? slots.map((t) => (
          <button key={t} className="slot" onClick={() => book(t)}>
            <Clock size={14} /> {t} <span>Book →</span>
          </button>
        )) : <div className="slot-none">{sel < today ? 'This day has passed.' : 'No free slots. Try another day!'}</div>}
        <div className="cal-legend"><i /> Free slots are shown in green</div>
      </aside>
    </div>
  )
}
