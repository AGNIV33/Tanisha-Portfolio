import { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react'
import { APPS } from '../apps/registry'
import { setAudio, sounds } from './sounds'
import { logEvent } from './backend'

const SETTINGS_KEY = 'tos.settings'
const defaultSettings = {
  wallpaper: 'auto', // 'auto' = mountain photo that follows the time of day, or a wallpaper id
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
  heySiri: null, // listen for "Hey Siri": null = on once the visitor allowed the mic, true/false = their pick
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
  uiSounds: true, // subtle sound effects, on by default; Settings → Sound turns them off
  dynamicWp: true,
  wpPicked: false, // true once the visitor chooses a wallpaper; until then it follows the time of day
}

function loadSettings() {
  try {
    const saved = { ...defaultSettings, ...JSON.parse(localStorage.getItem(SETTINGS_KEY)) }
    // Older visits saved uiSounds: false back when sounds were off by default. Switch them on once;
    // after that the visitor's own choice in Settings is kept.
    if (!localStorage.getItem('tos.soundsDefaultOn')) {
      saved.uiSounds = true
      localStorage.setItem('tos.soundsDefaultOn', '1')
    }
    if (saved.wallpaper === 'live') saved.wallpaper = defaultSettings.wallpaper
    if (!saved.wpPicked) saved.wallpaper = 'auto' // nobody picked one yet: follow the clock
    return saved
  } catch {
    return defaultSettings
  }
}

let nextId = 1
const initial = () => {
  const settings = loadSettings()
  // Set the audio state right away, so the boot chime already knows whether sound effects are on.
  setAudio({ muted: settings.muted, volume: settings.volume / 100, effects: !!settings.uiSounds })
  return {
  windows: [],
  z: 10,
  settings,
  ui: { cc: false, widgets: false, launchpad: false, mission: false, stage: false, spotlight: false, recruiter: false, bsod: false, konami: false, menu: null, ctx: null, quicklook: null },
  toasts: [],
  history: [],
  space: null,
  showHidden: false,
  installed: JSON.parse(localStorage.getItem('tos.installed') || '[]'),
  }
}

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
    setAudio({ muted: state.settings.muted, volume: state.settings.volume / 100, effects: !!state.settings.uiSounds })
  }, [state.settings])

  // Open / close sounds for every window, however it was opened or closed.
  const winCount = useRef(state.windows.length)
  useEffect(() => {
    const n = state.windows.length
    if (n > winCount.current) sounds.open()
    else if (n < winCount.current) sounds.close()
    winCount.current = n
  }, [state.windows.length])

  const api = useMemo(() => {
    const toast = (title, body, opts = {}) => {
      const id = Math.random().toString(36).slice(2)
      dispatch({ type: 'toast', toast: { id, title, body, icon: opts.icon, app: opts.app } })
      if (!opts.silent && !stateRef.current.settings.focus) sounds.notify() // Do Not Disturb keeps banners but mutes the chime
      setTimeout(() => dispatch({ type: 'untoast', id }), opts.ms || 5000)
    }
    const open = (id, props) => {
      const app = APPS[id]
      if (!app) return
      logEvent('open', id)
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
