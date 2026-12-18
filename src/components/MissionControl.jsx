import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import AppIcon from './AppIcon'
import { APPS } from '../apps/registry'
import { useSystem } from '../system/store'
import { snapshot } from '../system/genie'

// Shows every open window at once; click one to jump to it.
export default function MissionControl() {
  const { state, dispatch, ui, open } = useSystem()
  const [shots, setShots] = useState({})
  const [leaving, setLeaving] = useState(false)
  const close = () => { setLeaving(true); setTimeout(() => ui({ mission: false }), 180) }
  const wins = state.windows

  useEffect(() => {
    let live = true
    wins.forEach(async (w) => {
      const el = document.querySelector(`.window[data-wid="${w.id}"]`)
      if (!el || el.classList.contains('min')) return
      const cv = await snapshot(el, 8000)
      if (live && cv) setShots((s) => ({ ...s, [w.id]: cv.toDataURL('image/jpeg', 0.7) }))
    })
    const k = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', k)
    return () => { live = false; window.removeEventListener('keydown', k) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const spaces = [{ id: null, name: 'Desktop' }, ...wins.filter((w) => w.full).map((w) => ({ id: w.id, name: APPS[w.app].title }))]
  const shown = wins.filter((w) => !w.full || state.space === w.id || true)
  const n = shown.length
  const cols = Math.max(1, Math.ceil(Math.sqrt(n * 1.6)))

  return (
    <div className={'mission' + (leaving ? ' leaving' : '')} onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <div className="mc-spaces">
        {spaces.map((sp) => (
          <button key={String(sp.id)} className={state.space === sp.id ? 'on' : ''} onClick={() => { dispatch({ type: 'space', id: sp.id }); close() }}>{sp.name}</button>
        ))}
      </div>
      {n === 0 ? (
        <div className="mc-empty" onPointerDown={(e) => e.target === e.currentTarget && close()}>
          <p>No windows open</p>
          <button className="btn" onClick={() => { close(); open('about') }}>Open About Me</button>
        </div>
      ) : (
        <div className="mc-grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${Math.ceil(n / cols)}, minmax(0, 1fr))` }} onPointerDown={(e) => e.target === e.currentTarget && close()}>
          {shown.map((w, i) => (
            <div key={w.id} className="mc-card" style={{ '--i': i }}>
              <button className="mc-shot" onClick={() => { dispatch({ type: 'focus', id: w.id }); close() }} aria-label={APPS[w.app].title}>
                {shots[w.id] ? <img src={shots[w.id]} alt="" draggable="false" /> : <span className="mc-ph"><AppIcon id={w.app === 'finder' && w.props?.path === 'Projects' ? 'projects' : w.app} size={64} /></span>}
              </button>
              <div className="mc-label"><AppIcon id={w.app} size={18} /> {w.title || APPS[w.app].title}
                <button className="mc-x" onClick={() => dispatch({ type: 'close', id: w.id })} aria-label="Close window"><X size={12} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
