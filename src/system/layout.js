import { useSyncExternalStore } from 'react'
import { DOCK_APPS, DESKTOP_ICONS } from '../apps/registry'

// The user's customised desktop: what's pinned to the dock, which icons and widgets are on screen,
// how big each widget is, and the sticky notes. Saved in localStorage.
const KEY = 'tos.layout.v1'
// Every widget: its natural width (px), where it starts on screen, and whether it starts visible.
export const WSPEC = {
  rings: { base: 154, x: 14, y: 44, on: true, name: 'Activity Rings', info: 'Design, code, ideas and coffee rings' },
  cal: { base: 154, x: 182, y: 44, on: true, name: 'Calendar', info: 'This month at a glance' },
  tiles: { base: 322, x: 14, y: 222, on: true, name: 'Shortcuts', info: 'Open to work, Projects, Say hello, Ask AI' },
  rem: { base: 322, x: 14, y: 404, on: true, name: 'Reminders', info: 'A short to-do list' },
  clock: { base: 154, h: 176, x: 360, y: 60, name: 'Clock', info: 'Analog clock' },
  weather: { base: 154, x: 530, y: 60, name: 'Weather', info: 'Temperature for the day' },
  music: { base: 322, x: 360, y: 230, name: 'Music', info: 'Now playing, with play and skip' },
  notes: { base: 154, x: 700, y: 60, name: 'Notes', info: 'Your latest blog post' },
  photo: { base: 154, h: 150, x: 700, y: 230, name: 'Photos', info: 'Photo of the day' },
  quick: { base: 154, h: 150, x: 530, y: 230, name: 'Quick Note', info: 'Jot something down' },
}
const WIDGETS = Object.keys(WSPEC)
const wdefaults = () => Object.fromEntries(WIDGETS.map((k) => [k, { x: WSPEC[k].x, y: WSPEC[k].y, w: WSPEC[k].base, h: WSPEC[k].h || null, hidden: !WSPEC[k].on }]))
const defaults = () => ({
  dock: [...DOCK_APPS],
  desk: [...DESKTOP_ICONS],
  widgets: wdefaults(),
  stickies: [welcomeSticky()],
  welcomeNote: true,
})
// Sits left of the desktop icons, clear of the widget column on the left.
const welcomeSticky = () => ({
  id: 'welcome',
  x: Math.max(360, (typeof innerWidth === 'number' ? innerWidth : 1280) - 470),
  y: 74,
  w: 210,
  h: 190,
  rot: -3,
  color: '#fff59d',
  text: 'Thanks for stopping by! Leave a note, say hi, or share some feedback. 💛',
  from: 'Tanisha',
})
const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}')
    const d = { ...defaults(), ...saved }
    // Fill in any widget that was saved by an older version (or is new).
    d.widgets = Object.fromEntries(WIDGETS.map((k) => [k, d.widgets?.[k]?.w ? d.widgets[k] : wdefaults()[k]]))
    // Pin Tanisha's welcome note to the desktop once (taped on, a little tilted). If deleted, it stays deleted.
    if (saved.stickies && !saved.welcomeNote) {
      // Skip if the visitor already dragged this same note out of the Guestbook.
      const has = saved.stickies.some((x) => x.text?.startsWith('Thanks for stopping by'))
      if (!has) d.stickies = [welcomeSticky(), ...saved.stickies]
      d.welcomeNote = true
    }
    return d
  } catch { return defaults() }
}
let data = load()
const subs = new Set()
const set = (patch) => {
  data = { ...data, ...patch }
  try { localStorage.setItem(KEY, JSON.stringify(data)) } catch { /* storage full or blocked */ }
  subs.forEach((f) => f())
}
export const useLayout = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => data)

export const layout = {
  WIDGETS,
  pin: (id) => !data.dock.includes(id) && set({ dock: [...data.dock, id] }),
  unpin: (id) => set({ dock: data.dock.filter((x) => x !== id) }),
  addDesk: (id) => !data.desk.includes(id) && set({ desk: [...data.desk, id] }),
  removeDesk: (id) => set({ desk: data.desk.filter((x) => x !== id) }),
  patchWidget: (id, p) => set({ widgets: { ...data.widgets, [id]: { ...data.widgets[id], ...p } } }),
  hideWidget: (id) => set({ widgets: { ...data.widgets, [id]: { ...data.widgets[id], hidden: true } } }),
  showWidget: (id) => {
    const n = Object.values(data.widgets).filter((w) => !w.hidden).length
    const w = data.widgets[id]
    // Put a newly added widget somewhere free-ish, staggered so several don't stack exactly.
    set({ widgets: { ...data.widgets, [id]: { ...w, hidden: false, x: Math.min(innerWidth - 200, 380 + (n % 5) * 26), y: 70 + (n % 5) * 26 } } })
  },
  addSticky: (s) => set({ stickies: [...data.stickies, { id: 'd' + Date.now() + Math.floor(Math.random() * 99), w: 190, h: 170, color: '#fff59d', text: '', ...s }] }),
  patchSticky: (id, p) => set({ stickies: data.stickies.map((s) => (s.id === id ? { ...s, ...p } : s)) }),
  removeSticky: (id) => set({ stickies: data.stickies.filter((s) => s.id !== id) }),
  resetDock: () => set({ dock: [...DOCK_APPS] }),
  reset: () => { localStorage.removeItem('tos.iconPos'); set(defaults()) },
}
