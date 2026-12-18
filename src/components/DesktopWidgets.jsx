import { useEffect, useRef, useState } from 'react'
import { Briefcase, FolderOpen, Mail, Sparkles, ListChecks, Target, Users, Lightbulb, Sun, Play, Pause, SkipBack, SkipForward, X, Check, Plus } from 'lucide-react'
import { profile } from '../data/profile'
import { useSystem } from '../system/store'
import { layout, useLayout, WSPEC } from '../system/layout'
import { player, useMusic } from '../system/music'
import { parseFrontmatter } from '../system/markdown'

const RINGS = [
  ['Focus', 92, '#ff375f', Target],
  ['Teamwork', 85, '#30d158', Users],
  ['Ideas', 98, '#0a84ff', Lightbulb],
  ['Coffee', 75, '#ffd60a', Sparkles],
]
const posts = Object.entries(import.meta.glob('../content/posts/*.md', { query: '?raw', import: 'default', eager: true }))
  .map(([, raw]) => { const { meta, body } = parseFrontmatter(raw); return { title: meta.title || 'Untitled', date: meta.date || '', excerpt: (body.split('\n').find((l) => l.trim() && !l.startsWith('#')) || '').replace(/[*_`>#[\]]/g, '').slice(0, 90) } })
  .sort((a, b) => (a.date < b.date ? 1 : -1))

function Ring({ label, pct, color, Icon }) {
  const r = 24
  const c = 2 * Math.PI * r
  return (
    <div className="dw-ring" title={`${label} ${pct}%`}>
      <svg className="dw-svg" viewBox="0 0 60 60">
        <circle cx="30" cy="30" r={r} className="dw-track" />
        <circle cx="30" cy="30" r={r} className="dw-arc" style={{ stroke: color, strokeDasharray: `${(c * pct) / 100} ${c}` }} transform="rotate(-90 30 30)" />
      </svg>
      <Icon className="dw-ico" strokeWidth={2.2} style={{ color }} />
    </div>
  )
}

function Clock() {
  const [t, setT] = useState(new Date())
  useEffect(() => { const i = setInterval(() => setT(new Date()), 1000); return () => clearInterval(i) }, [])
  const h = (t.getHours() % 12) + t.getMinutes() / 60
  const m = t.getMinutes() + t.getSeconds() / 60
  const hand = (deg, len, w, c) => <line x1="50" y1="50" x2="50" y2={50 - len} stroke={c} strokeWidth={w} strokeLinecap="round" transform={`rotate(${deg} 50 50)`} />
  return (
    <>
      <div className="dw-clock-box"><svg viewBox="0 0 100 100" className="dw-clock">
        <circle cx="50" cy="50" r="47" fill="rgba(255,255,255,.12)" />
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1="50" y1="8" x2="50" y2={i % 3 ? 12 : 15} stroke="#fff" strokeWidth={i % 3 ? 1.2 : 2.4} transform={`rotate(${i * 30} 50 50)`} />)}
        {hand(h * 30, 24, 3.6, '#fff')}
        {hand(m * 6, 35, 2.6, '#fff')}
        {hand(t.getSeconds() * 6, 38, 1.2, '#ff9f0a')}
        <circle cx="50" cy="50" r="3" fill="#ff9f0a" />
      </svg></div>
      <small className="dw-center">{profile.location?.split(',')[0] || 'India'}</small>
    </>
  )
}

function MusicW() {
  const m = useMusic()
  const song = player.songs[m.index] || {}
  return (
    <div className="dw-music">
      <span className="dw-art">♪</span>
      <div className="dw-mt"><b>{song.title}</b><small>{song.artist}</small></div>
      <div className="dw-ctl">
        <button onClick={() => player.prev()} aria-label="Previous"><SkipBack size={16} fill="#fff" /></button>
        <button onClick={() => player.toggle()} aria-label={m.playing ? 'Pause' : 'Play'}>{m.playing ? <Pause size={22} fill="#fff" /> : <Play size={22} fill="#fff" />}</button>
        <button onClick={() => player.next()} aria-label="Next"><SkipForward size={16} fill="#fff" /></button>
      </div>
    </div>
  )
}

function Quick() {
  const [v, setV] = useState(() => localStorage.getItem('tos.quicknote') || '')
  return <textarea className="dw-quick" placeholder="Quick note…" value={v} onChange={(e) => { setV(e.target.value); localStorage.setItem('tos.quicknote', e.target.value) }} />
}

// What goes inside each widget.
function Body({ id, open }) {
  const d = new Date()
  const first = new Date(d.getFullYear(), d.getMonth(), 1).getDay()
  const days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
  const todo = [profile.availability?.note || 'Reply to recruiters', 'Update the portfolio', 'Say hi to a visitor']
  const ph = profile.photos?.[d.getDate() % (profile.photos?.length || 1)]
  switch (id) {
    case 'rings': return <>
      <div className="dw-ring-row">{RINGS.map(([l, p, c, I]) => <Ring key={l} label={l} pct={p} color={c} Icon={I} />)}</div>
      <span className="dw-big">{RINGS[0][1]}%</span><small>Business energy today</small>
    </>
    case 'cal': return <>
      <b className="dw-mo">{d.toLocaleDateString(undefined, { month: 'long' }).toUpperCase()}</b>
      <div className="dw-grid">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((x, i) => <span key={i} className="h">{x}</span>)}
        {Array.from({ length: first }, (_, i) => <span key={'e' + i} />)}
        {Array.from({ length: days }, (_, i) => <span key={i} className={i + 1 === d.getDate() ? 'today' : ''}>{i + 1}</span>)}
      </div>
    </>
    case 'tiles': return <div className="dw-tiles-in">
      {[['Open to work', Briefcase, 'calendar', true], ['Projects', FolderOpen, 'projects', true], ['Say hello', Mail, 'mail', false], ['Ask AI', Sparkles, 'assistant', false], [profile.location?.split(',')[0] || 'India', null, null, false]].map(([t, I, app, on]) => (
        <button key={t} className={'dw-tile' + (on ? ' on' : '')} onClick={() => app && open(app)}>
          {I ? <I size={15} /> : <span className="dw-deg">28°</span>}<span>{t}</span>
        </button>
      ))}
    </div>
    case 'rem': return <>
      <div className="dw-rem-top"><span className="dw-rem-ic"><ListChecks size={15} /></span><span className="dw-rem-n">{todo.length}</span></div>
      <b>Reminders</b>{todo.map((t) => <p key={t}><i />{t}</p>)}
    </>
    case 'clock': return <Clock />
    case 'weather': return <div className="dw-weather"><Sun size={30} color="#ffd60a" /><span className="dw-big">28°</span><small>Sunny · {profile.location?.split(',')[0] || 'India'}</small><small>H 31°  L 22°</small></div>
    case 'music': return <MusicW />
    case 'notes': return <button className="dw-note" onClick={() => open('notes')}><small>LATEST POST</small><b>{posts[0]?.title || 'No posts yet'}</b><span>{posts[0]?.excerpt}</span></button>
    case 'photo': return <button className="dw-photo" onClick={() => open('photos')} style={{ backgroundImage: ph ? `url(${ph.src.replace('/1600/1000', '/500/340')})` : undefined }}><small>{ph?.caption || 'Photos'}</small></button>
    case 'quick': return <Quick />
    default: return null
  }
}

export default function DesktopWidgets() {
  const { open, ui } = useSystem()
  const lay = useLayout()
  const [gallery, setGallery] = useState(false)
  const moved = useRef(false)
  useEffect(() => {
    const g = () => setGallery(true)
    window.addEventListener('tos:widget-gallery', g)
    return () => window.removeEventListener('tos:widget-gallery', g)
  }, [])

  // Moving and resizing write straight to the element (no React re-render, no layout pass, only a transform),
  // then save once when the pointer is released. That keeps it smooth.
  const startMove = (e, id) => {
    if (e.button !== 0 || e.target.closest('.dw-grip, textarea, input')) return
    const el = e.currentTarget
    const w = lay.widgets[id]
    const sx = e.clientX - w.x, sy = e.clientY - w.y
    let x = w.x, y = w.y, raf = 0
    moved.current = false
    const move = (ev) => {
      if (!moved.current && Math.hypot(ev.clientX - sx - w.x, ev.clientY - sy - w.y) < 5) return
      moved.current = true
      el.classList.add('live')
      x = Math.max(0, Math.min(innerWidth - 60, ev.clientX - sx))
      y = Math.max(28, Math.min(innerHeight - 60, ev.clientY - sy))
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => { el.style.left = x + 'px'; el.style.top = y + 'px' })
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      cancelAnimationFrame(raf)
      el.classList.remove('live')
      if (moved.current) { el.style.left = x + 'px'; el.style.top = y + 'px'; layout.patchWidget(id, { x, y }) }
      setTimeout(() => { moved.current = false }, 0)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }
  // Drag the right edge, bottom edge or corner to change the shape. Only that one element is touched (no React
  // re-render while dragging), and the final size is saved when the pointer is released.
  const startResize = (e, id, mode) => {
    e.preventDefault()
    e.stopPropagation()
    const el = e.currentTarget.parentElement
    const r0 = el.getBoundingClientRect()
    const base = WSPEC[id].base
    const sx = e.clientX, sy = e.clientY
    let w = r0.width, h = r0.height, raf = 0
    el.classList.add('live')
    const move = (ev) => {
      if (mode !== 'h') w = Math.max(base * 0.6, Math.min(base * 3, r0.width + ev.clientX - sx))
      if (mode !== 'w') h = Math.max(72, Math.min(700, r0.height + ev.clientY - sy))
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => { el.style.width = w + 'px'; if (mode !== 'w') el.style.height = h + 'px' })
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      cancelAnimationFrame(raf)
      el.classList.remove('live')
      layout.patchWidget(id, mode === 'w' ? { w } : mode === 'h' ? { h } : { w, h })
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }
  const menu = (e, id) => {
    e.preventDefault()
    e.stopPropagation()
    const base = WSPEC[id].base
    const h0 = WSPEC[id].h || null
    const preset = (k, ratio = 1) => () => layout.patchWidget(id, { w: Math.round(base * k), h: h0 ? Math.round(h0 * k * ratio) : null })
    ui({ ctx: { x: e.clientX, y: e.clientY, items: [
      ['Small', preset(0.85)],
      ['Medium', preset(1)],
      ['Large', preset(1.4)],
      ['Wide', () => layout.patchWidget(id, { w: Math.round(base * 2), h: h0 ? Math.round(h0 * 0.8) : null })],
      ['Tall', () => layout.patchWidget(id, { w: base, h: Math.round((h0 || 170) * 1.8) })],
      ['Remove Widget', () => layout.hideWidget(id)],
      ['Add Widget…', () => setGallery(true)],
    ] } })
  }

  return (
    <>
      <div className="dwidgets" aria-label="Widgets">
        {layout.WIDGETS.filter((id) => !lay.widgets[id].hidden).map((id) => {
          const w = lay.widgets[id]
          return (
            <div key={id} className={`dw dw-${id}`} data-widget={id}
              style={{ left: w.x, top: w.y, width: w.w, height: w.h || 'auto' }}
              onPointerDown={(e) => startMove(e, id)} onClickCapture={(e) => moved.current && (e.stopPropagation(), e.preventDefault())}
              onContextMenu={(e) => menu(e, id)}>
              <Body id={id} open={open} />
              <span className="dw-edge dw-edge-r" onPointerDown={(e) => startResize(e, id, 'w')} />
              <span className="dw-edge dw-edge-b" onPointerDown={(e) => startResize(e, id, 'h')} />
              <span className="dw-grip" onPointerDown={(e) => startResize(e, id, 'wh')} title="Drag to resize" />
            </div>
          )
        })}
      </div>
      {gallery && (
        <div className="wg-back" onPointerDown={(e) => e.target === e.currentTarget && setGallery(false)}>
          <div className="wg glass" role="dialog" aria-label="Widget gallery">
            <div className="wg-top"><b>Widgets</b><button onClick={() => setGallery(false)} aria-label="Close"><X size={15} /></button></div>
            <div className="wg-list">
              {layout.WIDGETS.map((id) => {
                const on = !lay.widgets[id].hidden
                return (
                  <div key={id} className="wg-card">
                    <div className="wg-prev"><div className={`dw dw-${id} static`} style={{ width: WSPEC[id].base, transform: `scale(${Math.min(1, 140 / WSPEC[id].base)})` }}><Body id={id} open={() => {}} /></div></div>
                    <b>{WSPEC[id].name}</b><small>{WSPEC[id].info}</small>
                    <button className={'wg-add' + (on ? ' on' : '')} onClick={() => (on ? layout.hideWidget(id) : layout.showWidget(id))}>{on ? <><Check size={13} /> Added</> : <><Plus size={13} /> Add</>}</button>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
