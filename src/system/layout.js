import { useSyncExternalStore } from 'react'
import { DOCK_APPS, DESKTOP_ICONS } from '../apps/registry'

// The user's customised desktop: what's pinned to the dock, which icons and widgets are on screen,
// how big each widget is, and the sticky notes. Saved in localStorage.
const KEY = 'tos.layout.v1'
const WIDGETS = ['rings', 'cal', 'tiles', 'rem']
const defaults = () => ({
  dock: [...DOCK_APPS],
  desk: [...DESKTOP_ICONS],
  widgets: { rings: { size: 's' }, cal: { size: 's' }, tiles: { size: 'm' }, rem: { size: 'm' } },
  stickies: [],
})
const load = () => {
  try { return { ...defaults(), ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return defaults() }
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
  widgetSize: (id, size) => set({ widgets: { ...data.widgets, [id]: { ...data.widgets[id], size } } }),
  hideWidget: (id) => set({ widgets: { ...data.widgets, [id]: { ...data.widgets[id], hidden: true } } }),
  showWidget: (id) => set({ widgets: { ...data.widgets, [id]: { ...data.widgets[id], hidden: false } } }),
  addSticky: (s) => set({ stickies: [...data.stickies, { id: 'd' + Date.now() + Math.floor(Math.random() * 99), w: 190, h: 170, color: '#fff59d', text: '', ...s }] }),
  patchSticky: (id, p) => set({ stickies: data.stickies.map((s) => (s.id === id ? { ...s, ...p } : s)) }),
  removeSticky: (id) => set({ stickies: data.stickies.filter((s) => s.id !== id) }),
  reset: () => { localStorage.removeItem('tos.iconPos'); set(defaults()) },
}
