// Phone home screen layout: which apps sit on the home pages and which sit in the dock,
// plus iOS-style "jiggle mode" drag and drop to rearrange them. Saved in localStorage.
import { useEffect, useRef, useState } from 'react'
import { APPS } from '../apps/registry'

export const DEFAULT_HOME = ['about', 'projects', 'timeline', 'certificates', 'photos', 'music', 'youtube', 'spotify', 'notes', 'calendar', 'store', 'guestbook', 'resume', 'paint', 'camera', 'cards', 'snakes', 'activity', 'terminal', 'trash', 'finder']
export const DEFAULT_DOCK = ['assistant', 'safari', 'mail', 'settings']
const KEY = 'tos.mLayout'
const DOCK_MAX = 4
const LONG_PRESS = 450

function load() {
  let saved = null
  try { saved = JSON.parse(localStorage.getItem(KEY)) } catch { /* ignore */ }
  const ok = (id) => !!APPS[id]
  const dock = [...new Set((saved?.dock || DEFAULT_DOCK).filter(ok))].slice(0, DOCK_MAX)
  const home = [...new Set((saved?.home || DEFAULT_HOME).filter((id) => ok(id) && !dock.includes(id)))]
  // apps added to the portfolio later still show up, at the end
  for (const id of [...DEFAULT_HOME, ...DEFAULT_DOCK]) if (ok(id) && !home.includes(id) && !dock.includes(id)) home.push(id)
  return { home, dock }
}

// Move app `id` onto the slot of `targetId` in `list` ('home' | 'dock'). targetId null = end of that list.
export function moveIcon(L, id, list, targetId) {
  const from = L.dock.includes(id) ? 'dock' : 'home'
  const n = { home: [...L.home], dock: [...L.dock] }
  const fromIdx = n[from].indexOf(id)
  let toIdx = targetId ? n[list].indexOf(targetId) : n[list].length
  if (toIdx < 0) return L
  if (from === list) {
    n[from].splice(fromIdx, 1)
    n[list].splice(Math.min(toIdx, n[list].length), 0, id)
    return n
  }
  if (list === 'dock' && n.dock.length >= DOCK_MAX) {
    if (!targetId) return L // dock is full: drop onto an icon to swap
    n.dock[toIdx] = id
    n.home[fromIdx] = targetId
    return n
  }
  n[from].splice(fromIdx, 1)
  n[list].splice(toIdx, 0, id)
  return n
}

export function useHomeLayout() {
  const [layout, setLayout] = useState(load)
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(layout)) }, [layout])
  const reset = () => setLayout({ home: [...DEFAULT_HOME], dock: [...DEFAULT_DOCK] })
  return [layout, setLayout, reset]
}

// Long-press an icon to start jiggle mode and pick it up; in jiggle mode any icon can be dragged.
// Works with touch, pen and mouse (pointer events). Hovering near a screen edge flips the page.
export function useIconDrag({ edit, setEdit, setLayout, pagesRef, minPage = 1 }) {
  const [ghost, setGhost] = useState(null) // { id, x, y }
  const g = useRef(null)
  const suppressClick = useRef(false)
  const editRef = useRef(edit)
  editRef.current = edit

  useEffect(() => {
    const findSlot = (x, y) => {
      const el = document.elementFromPoint(x, y)
      const slot = el?.closest?.('[data-slot]')
      if (slot) return { list: slot.dataset.list, id: slot.dataset.slot }
      if (el?.closest?.('.m-dock')) return { list: 'dock', id: null }
      return null
    }
    const flipPage = (dir) => {
      const el = pagesRef.current
      if (!el) return
      const cur = Math.round(el.scrollLeft / el.clientWidth)
      const max = Math.round(el.scrollWidth / el.clientWidth) - 1
      const next = Math.max(minPage, Math.min(max, cur + dir))
      if (next !== cur) el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' })
    }
    const begin = (s) => {
      s.drag = true
      suppressClick.current = true
      setEdit(true)
      navigator.vibrate?.(8)
      setGhost({ id: s.id, x: s.lx - s.ox, y: s.ly - s.oy })
    }
    const move = (e) => {
      const s = g.current
      if (!s || e.pointerId !== s.pid) return
      s.lx = e.clientX
      s.ly = e.clientY
      const dist = Math.hypot(e.clientX - s.x, e.clientY - s.y)
      if (!s.drag) {
        if (s.editAtStart && dist > 6) begin(s)
        else if (!s.editAtStart && dist > 10) { clearTimeout(s.timer); g.current = null } // it was a swipe
        return
      }
      setGhost({ id: s.id, x: e.clientX - s.ox, y: e.clientY - s.oy })
      const t = findSlot(e.clientX, e.clientY)
      if (t && t.id !== s.id) {
        const key = t.list + ':' + t.id
        if (key !== s.last) { s.last = key; setLayout((L) => moveIcon(L, s.id, t.list, t.id)) }
      } else if (!t) s.last = null
      const inDock = !!document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.m-dock')
      const edge = inDock ? 0 : e.clientX < 28 ? -1 : e.clientX > innerWidth - 28 ? 1 : 0
      if (edge !== s.edge) {
        s.edge = edge
        clearTimeout(s.pageT)
        if (edge) {
          const tick = () => { flipPage(edge); s.pageT = setTimeout(tick, 900) }
          s.pageT = setTimeout(tick, 600)
        }
      }
    }
    const end = (e) => {
      const s = g.current
      if (!s || e.pointerId !== s.pid) return
      clearTimeout(s.timer)
      clearTimeout(s.pageT)
      g.current = null
      if (s.drag) {
        setGhost(null)
        setTimeout(() => { suppressClick.current = false }, 60)
      }
    }
    // stop the page from scrolling while an icon is being dragged by touch
    const touchMove = (e) => { if (g.current?.drag && e.cancelable) e.preventDefault() }
    g.begin = begin
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
    window.addEventListener('touchmove', touchMove, { passive: false })
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
      window.removeEventListener('touchmove', touchMove)
    }
  }, [setEdit, setLayout, pagesRef, minPage])

  const bind = (id, list) => ({
    'data-slot': id,
    'data-list': list,
    onContextMenu: (e) => e.preventDefault(),
    onPointerDown: (e) => {
      if (e.button > 0) return
      const r = e.currentTarget.getBoundingClientRect()
      const s = { id, pid: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, ox: e.clientX - r.left, oy: e.clientY - r.top, editAtStart: editRef.current, drag: false }
      if (!s.editAtStart) s.timer = setTimeout(() => { if (g.current === s) g.begin(s) }, LONG_PRESS)
      g.current = s
    },
  })
  // true when the click that follows a drag or long press should be ignored
  const consumeClick = () => {
    if (suppressClick.current) { suppressClick.current = false; return true }
    return editRef.current
  }
  return { bind, ghost, consumeClick }
}

// Generic long press (used on widgets): calls fn after holding still.
export function useLongPress(fn, ms = 500) {
  const t = useRef(null)
  const start = useRef(null)
  const cancel = () => { clearTimeout(t.current); t.current = null }
  return {
    onPointerDown: (e) => {
      start.current = { x: e.clientX, y: e.clientY }
      cancel()
      t.current = setTimeout(() => { navigator.vibrate?.(8); fn() }, ms)
    },
    onPointerMove: (e) => { if (t.current && start.current && Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 10) cancel() },
    onPointerUp: cancel,
    onPointerCancel: cancel,
    onContextMenu: (e) => e.preventDefault(),
  }
}
