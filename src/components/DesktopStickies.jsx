import { X } from 'lucide-react'
import { layout, useLayout } from '../system/layout'

const COLORS = ['#fff59d', '#ffcdd2', '#c8e6c9', '#bbdefb', '#e1bee7', '#ffe0b2']

// Sticky notes that live on the desktop: drag by the top strip, resize from the corner, edit the text in place.
export default function DesktopStickies() {
  const { stickies } = useLayout()
  const drag = (e, s) => {
    if (e.button !== 0 || e.target.closest('button')) return
    e.preventDefault()
    const el = e.currentTarget.parentElement
    const sx = e.clientX - s.x
    const sy = e.clientY - s.y
    let x = s.x, y = s.y
    const move = (ev) => {
      x = Math.max(0, Math.min(innerWidth - 60, ev.clientX - sx))
      y = Math.max(28, Math.min(innerHeight - 60, ev.clientY - sy))
      el.style.left = x + 'px'
      el.style.top = y + 'px'
    }
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); layout.patchSticky(s.id, { x, y }) }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }
  const resize = (e, s) => {
    e.preventDefault()
    e.stopPropagation()
    const el = e.currentTarget.parentElement
    const sx = e.clientX, sy = e.clientY
    let w = s.w, h = s.h
    const move = (ev) => {
      w = Math.max(120, Math.min(520, s.w + ev.clientX - sx))
      h = Math.max(110, Math.min(520, s.h + ev.clientY - sy))
      el.style.width = w + 'px'
      el.style.height = h + 'px'
    }
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); layout.patchSticky(s.id, { w, h }) }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }
  return (
    <div className="desk-stickies">
      {stickies.map((s) => (
        <div key={s.id} className="dsticky" style={{ left: s.x, top: s.y, width: s.w, height: s.h, background: s.color }}>
          <div className="ds-top" onPointerDown={(e) => drag(e, s)}>
            <button className="ds-x" onClick={() => layout.removeSticky(s.id)} aria-label="Delete note"><X size={11} /></button>
            <span className="ds-dots">
              {COLORS.map((c) => <button key={c} style={{ background: c }} className={c === s.color ? 'on' : ''} onClick={() => layout.patchSticky(s.id, { color: c })} aria-label="Colour" />)}
            </span>
          </div>
          <textarea
            value={s.text}
            placeholder="Write something…"
            style={{ fontSize: Math.max(13, Math.min(26, s.w / 11)) }}
            onChange={(e) => layout.patchSticky(s.id, { text: e.target.value })}
          />
          {s.from && <small>— {s.from}</small>}
          <span className="ds-grip" onPointerDown={(e) => resize(e, s)} />
        </div>
      ))}
    </div>
  )
}
