import { useRef, useState } from 'react'
import { Play, Pause, X } from 'lucide-react'
import { media, useMedia } from '../system/media'
import { useSystem } from '../system/store'

const POS_KEY = 'tos.npPos'

// Small liquid-glass "Now Playing" widget. Shows only while a YouTube or Spotify embed
// in Safari is playing (or paused after playing).
// variant: 'desk' (draggable) | 'mobile' (phone home screen) | 'panel' (Notification Center).
export default function NowPlaying({ variant = 'desk' }) {
  const m = useMedia()
  const { dispatch, ui } = useSystem()
  const [pos, setPos] = useState(() => { try { return JSON.parse(localStorage.getItem(POS_KEY)) } catch { return null } })
  const drag = useRef(null)
  if (!m) return null

  const openSource = () => {
    if (drag.current?.moved) return
    if (variant === 'panel') ui({ widgets: false })
    if (m.winId) dispatch({ type: 'focus', id: m.winId })
    window.dispatchEvent(new CustomEvent('tos:sf-tab', { detail: { winId: m.winId, tabId: m.tabId } }))
  }

  const down = (e) => {
    if (variant !== 'desk' || e.button !== 0 || e.target.closest('button')) return
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    drag.current = { dx: e.clientX - r.left, dy: e.clientY - r.top, sx: e.clientX, sy: e.clientY, moved: false }
    el.setPointerCapture(e.pointerId)
  }
  const move = (e) => {
    const d = drag.current
    if (!d) return
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 5) return
    d.moved = true
    setPos({ x: Math.max(0, Math.min(innerWidth - 300, e.clientX - d.dx)), y: Math.max(30, Math.min(innerHeight - 90, e.clientY - d.dy)) })
  }
  const up = () => {
    if (drag.current?.moved && pos) localStorage.setItem(POS_KEY, JSON.stringify(pos))
    setTimeout(() => { drag.current = null }, 0)
  }

  const src = m.source === 'spotify' ? 'Spotify' : 'YouTube'
  const style = { '--np-art': m.thumb ? `url("${m.thumb}")` : 'none', ...(variant === 'desk' && pos ? { left: pos.x, top: pos.y, bottom: 'auto' } : {}) }

  return (
    <div
      className={`np np-${variant} np-${m.source}${m.playing ? ' on' : ''}`}
      style={style}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onClick={openSource}
      role="group"
      aria-label={`Now playing: ${m.title}`}
    >
      <div className="np-art">{!m.thumb && <span>{m.source === 'spotify' ? '♫' : '▶'}</span>}</div>
      <div className="np-meta">
        <small><i className="np-dot" />{src} · {m.playing ? 'Now Playing' : 'Paused'}</small>
        <b title={m.title}>{m.title}</b>
        <span>{m.artist}</span>
      </div>
      <div className="np-eq" aria-hidden="true"><i /><i /><i /><i /></div>
      <button className="np-btn" onClick={(e) => { e.stopPropagation(); media.toggle() }} aria-label={m.playing ? 'Pause' : 'Play'}>
        {m.playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
      </button>
      <button className="np-x" onClick={(e) => { e.stopPropagation(); media.dismiss() }} aria-label="Stop and hide"><X size={11} /></button>
    </div>
  )
}
