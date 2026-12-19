import { useEffect, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { AnalogClock, MiniCalendar, WeatherWidget, VisitorWidget } from './Widgets'
import { useLongPress } from './useHomeLayout'

// Phone "Today" widgets: small / medium / large, removable, re-addable. Saved in localStorage.
const KINDS = {
  clock: { name: 'Clock', C: AnalogClock },
  calendar: { name: 'Calendar', C: MiniCalendar },
  weather: { name: 'Weather', C: WeatherWidget },
  visitors: { name: 'Visitors', C: VisitorWidget },
}
const DEFAULTS = [{ id: 'clock', size: 's' }, { id: 'calendar', size: 's' }, { id: 'weather', size: 'm' }]
const KEY = 'tos.mWidgets'
const SIZES = [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']]

function load() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY))
    if (Array.isArray(v)) return v.filter((w) => KINDS[w.id] && ['s', 'm', 'l'].includes(w.size))
  } catch { /* ignore */ }
  return DEFAULTS
}

export default function MobileWidgets({ visitors, edit, setEdit }) {
  const [list, setList] = useState(load)
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(list)) }, [list])
  const press = useLongPress(() => setEdit(true))
  const resize = (id, size) => setList((l) => l.map((w) => (w.id === id ? { ...w, size } : w)))
  const remove = (id) => setList((l) => l.filter((w) => w.id !== id))
  const add = (id) => setList((l) => [...l, { id, size: id === 'clock' || id === 'calendar' ? 's' : 'm' }])
  const missing = Object.keys(KINDS).filter((id) => !list.some((w) => w.id === id))

  return (
    <>
      <div className="mw-grid" {...(edit ? {} : press)}>
        {list.map(({ id, size }, i) => {
          const { C, name } = KINDS[id]
          return (
            <div key={id} className={`mw mw-${size} mw-${id}`} style={{ '--i': i }}>
              <div className="mw-body"><C visitors={visitors} /></div>
              {edit && (
                <>
                  <button className="mw-del" onClick={() => remove(id)} aria-label={'Remove ' + name + ' widget'}><Minus size={14} strokeWidth={3} /></button>
                  <div className="mw-size" role="group" aria-label={name + ' widget size'}>
                    {SIZES.map(([z, label]) => (
                      <button key={z} className={z === size ? 'on' : ''} onClick={() => resize(id, z)} aria-label={label} aria-pressed={z === size}>{z.toUpperCase()}</button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>
      {list.length === 0 && !edit && <p className="mw-empty">No widgets. Touch and hold here, or tap Edit, to add some.</p>}
      {edit ? (
        missing.length > 0 && (
          <div className="mw-add">
            <small>Add a widget</small>
            <div>{missing.map((id) => <button key={id} onClick={() => add(id)}><Plus size={14} /> {KINDS[id].name}</button>)}</div>
          </div>
        )
      ) : (
        <button className="mw-edit" onClick={() => setEdit(true)}>Edit</button>
      )}
    </>
  )
}
