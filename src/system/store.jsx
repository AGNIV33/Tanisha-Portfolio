import { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react'
import { APPS } from '../apps/registry'
import { setAudio, sounds } from './sounds'

const SETTINGS_KEY = 'tos.settings'
const defaultSettings = {
  wallpaper: 'sierra-sunset', // a wallpaper id (the drawn night scene was retired)
  theme: 'auto', // auto | light | dark
  accent: '#007aff',
  brightness: 100,
  volume: 70,
  muted: false,
  wifi: true,
  bluetooth: true,
  airdrop: false,
  nightShift: false,
  focus: false,
  dockMagnify: true,
  dockSize: 52,
  glassStyle: 'tinted', // 'clear' | 'tinted' (Liquid Glass, like macOS Settings)
  glassFrost: 55, // 0 = very clear … 100 = frosted
  glassLens: 60, // edge refraction strength 0..100
  iconSize: 54, // desktop icon size (px)
  dockZoom: 1.75,
  dockPos: 'bottom',
  dockAutoHide: false,
  dockStyle: 'glass',
  dockSpacing: 4,
  dockRound: true,
  dockIndicators: true,
  dockRecents: true,
  dockLabels: true,
  dockBounce: true,
  dockLaunchpad: true,
  dockTrash: true,
  menuAutoHide: false,
  menu24h: false,
  menuSeconds: false,
  menuDate: true,
  menuVisitors: true,
  menuRecruiter: true,
  menuSolid: false,
  customCursor: true,
  screensaver: true,
  clickSounds: true,
  dynamicWp: true,
}

function loadSettings() {
  try {
    const saved = { ...defaultSettings, ...JSON.parse(localStorage.getItem(SETTINGS_KEY)) }
    if (saved.wallpaper === 'live') saved.wallpaper = defaultSettings.wallpaper
    return saved
  } catch {
    return defaultSettings
  }
}

let nextId = 1
const initial = () => ({
  windows: [],
  z: 10,
  settings: loadSettings(),
  ui: { cc: false, widgets: false, launchpad: false, mission: false, stage: false, spotlight: false, recruiter: false, bsod: false, konami: false, menu: null, ctx: null, quicklook: null },
  toasts: [],
  history: [],
  space: null,
  showHidden: false,
  installed: JSON.parse(localStorage.getItem('tos.installed') || '[]'),
})

function cascade(count, [w, h]) {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const W = Math.min(w, vw - 40)
  const H = Math.min(h, vh - 130)
  const off = (count % 6) * 28
  return { x: Math.max(10, (vw - W) / 2 - 80 + off), y: Math.max(36, (vh - H) / 2 - 40 + off), w: W, h: H }
}

function reducer(s, a) {
  switch (a.type) {
    case 'open': {
      const existing = s.windows.find((w) => w.app === a.app && !a.multi)
      if (existing) {
        return {
          ...s,
          z: s.z + 1,
          space: existing.full ? existing.id : null,
          windows: s.windows.map((w) =>
            w.id === existing.id ? { ...w, minimized: false, z: s.z + 1, props: a.props ?? w.props, nonce: (w.nonce || 0) + 1 } : w
          ),
        }
      }
      const def = APPS[a.app]
      const rect = cascade(s.windows.length, def.size || [700, 500])
      return {
        ...s,
        z: s.z + 1,
        space: null,
        windows: [
          ...s.windows,
          { id: nextId++, app: a.app, title: a.title || def.title, ...rect, z: s.z + 1, minimized: false, maximized: window.innerWidth < 900, props: a.props || {} },
        ],
      }
    }
    case 'close':
      return { ...s, space: s.space === a.id ? null : s.space, windows: s.windows.filter((w) => w.id !== a.id) }
    case 'snap': // a.rect = {x,y,w,h}; remembers the old size so the window can go back
      return { ...s, windows: s.windows.map((w) => (w.id === a.id ? { ...w, prev: w.snapped ? w.prev : { x: w.x, y: w.y, w: w.w, h: w.h }, ...a.rect, snapped: true, maximized: false } : w)) }
    case 'unsnap':
      return { ...s, windows: s.windows.map((w) => (w.id === a.id && w.prev ? { ...w, ...w.prev, prev: null, snapped: false } : w)) }
    case 'full': {
      const w = s.windows.find((x) => x.id === a.id)
      if (!w) return s
      const on = !w.full
      return { ...s, z: s.z + 1, space: on ? w.id : s.space === w.id ? null : s.space, windows: s.windows.map((x) => (x.id === w.id ? { ...x, full: on, minimized: false, z: s.z + 1 } : x)) }
    }
    case 'space':
      return { ...s, space: a.id }
    case 'closeApp':
      return { ...s, windows: s.windows.filter((w) => w.app !== a.app) }
    case 'closeAll':
      return { ...s, windows: [], space: null }
    case 'focus':
      if (s.windows.find((w) => w.id === a.id)?.z === s.z) return s
      return { ...s, z: s.z + 1, space: s.windows.find((w) => w.id === a.id)?.full ? a.id : null, windows: s.windows.map((w) => (w.id === a.id ? { ...w, z: s.z + 1, minimized: false } : w)) }
    case 'minimize':
      return { ...s, windows: s.windows.map((w) => (w.id === a.id ? { ...w, minimized: true } : w)) }
    case 'maximize':
      return { ...s, windows: s.windows.map((w) => (w.id === a.id ? { ...w, maximized: !w.maximized } : w)) }
    case 'rect':
      return { ...s, windows: s.windows.map((w) => (w.id === a.id ? { ...w, ...a.rect } : w)) }
    case 'setting':
      return { ...s, settings: { ...s.settings, ...a.patch } }
    case 'ui': {
      // Only one top panel at a time (like macOS): opening one closes the others.
      const patch = { ...a.patch }
      if (patch.cc) Object.assign(patch, { widgets: false, menu: null })
      if (patch.widgets) Object.assign(patch, { cc: false, menu: null })
      if (patch.menu) Object.assign(patch, { cc: false, widgets: false })
      return { ...s, ui: { ...s.ui, ...patch } }
    }
    case 'toast':
      return { ...s, toasts: [...s.toasts.slice(-3), a.toast], history: [{ ...a.toast, at: Date.now() }, ...s.history].slice(0, 30) }
    case 'clearHistory':
      return { ...s, history: [] }
    case 'untoast':
      return { ...s, toasts: s.toasts.filter((t) => t.id !== a.id) }
    case 'hidden':
      return { ...s, showHidden: a.value ?? !s.showHidden }
    case 'install': {
      const installed = [...new Set([...s.installed, a.id])]
      localStorage.setItem('tos.installed', JSON.stringify(installed))
      return { ...s, installed }
    }
    default:
      return s
  }
}

const Ctx = createContext(null)

export function SystemProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, initial)
  const stateRef = useRef(state)
  stateRef.current = state

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings))
    setAudio({ muted: state.settings.muted, volume: state.settings.volume / 100 })
  }, [state.settings])

  const api = useMemo(() => {
    const toast = (title, body, opts = {}) => {
      const id = Math.random().toString(36).slice(2)
      dispatch({ type: 'toast', toast: { id, title, body, icon: opts.icon, app: opts.app } })
      if (!opts.silent) sounds.notify()
      setTimeout(() => dispatch({ type: 'untoast', id }), opts.ms || 5000)
    }
    const open = (id, props) => {
      const app = APPS[id]
      if (!app) return
      if (app.link) {
        // YouTube / Spotify shortcuts open the real site in a new tab. If the browser blocks the popup,
        // fall back to Safari, which shows an "Open in new tab" link (a real link is never blocked).
        const w = window.open(app.link, '_blank')
        if (w) { try { w.opener = null } catch { /* ignore */ } return }
        return dispatch({ type: 'open', app: 'safari', props: { url: app.link } })
      }
      if (app.special === 'recruiter') return dispatch({ type: 'ui', patch: { recruiter: true } })
      if (app.alias) return dispatch({ type: 'open', app: app.alias.app, props: { ...app.alias.props, ...props } })
      dispatch({ type: 'open', app: id, props })
    }
    return {
      dispatch,
      open,
      toast,
      close: (id) => dispatch({ type: 'close', id }),
      setSetting: (patch) => dispatch({ type: 'setting', patch }),
      ui: (patch) => dispatch({ type: 'ui', patch }),
      get: () => stateRef.current,
    }
  }, [])

  return <Ctx.Provider value={{ state, ...api }}>{children}</Ctx.Provider>
}

export const useSystem = () => useContext(Ctx)

export function shareLink(appId) {
  const url = `${location.origin}/?app=${appId}`
  return navigator.clipboard?.writeText(url).then(
    () => url,
    () => url
  )
}
