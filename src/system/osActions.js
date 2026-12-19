// Runs the assistant's function calls (api/_tools.js) against the real site state.
// Every argument is checked here again; anything unknown is refused, nothing else can be called.
import { APPS } from '../apps/registry'
import { WALLPAPERS } from './wallpapers'
import { player } from './music'

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, Math.round(n)))
const title = (id) => APPS[id]?.title || id

function level(args, cur, lo, hi) {
  if (Number.isFinite(+args.level) && args.level !== null && args.level !== '') return clamp(+args.level, lo, hi)
  if (args.direction === 'up') return clamp(cur + 20, lo, hi)
  if (args.direction === 'down') return clamp(cur - 20, lo, hi)
  return null
}

// sys = useSystem(). Returns { ok, message } (message is a short plain sentence).
export function runAction(sys, name, args = {}) {
  const s = sys.get().settings
  const isPhone = document.querySelector('.os.is-mobile') !== null
  switch (name) {
    case 'open_app': {
      const id = String(args.app || '')
      if (!APPS[id]) return { ok: false, message: "I can't find that app here." }
      if (APPS[id].special === 'recruiter') { sys.ui({ recruiter: true }); return { ok: true, message: 'Opened her resume in Recruiter Mode.' } }
      sys.open(id)
      return { ok: true, message: `Opened ${title(id)}.` }
    }
    case 'close_app': {
      const id = String(args.app || '')
      if (id === 'all') { sys.dispatch({ type: 'closeAll' }); return { ok: true, message: 'Closed all apps.' } }
      if (!APPS[id]) return { ok: false, message: "I can't find that app here." }
      if (APPS[id].special === 'recruiter') { sys.ui({ recruiter: false }); return { ok: true, message: 'Closed Recruiter Mode.' } }
      sys.dispatch({ type: 'closeApp', app: APPS[id].alias?.app || id })
      return { ok: true, message: `Closed ${title(id)}.` }
    }
    case 'set_brightness': {
      const v = level(args, s.brightness, 20, 100)
      if (v === null) return { ok: false, message: 'Tell me a brightness level or up or down.' }
      sys.setSetting({ brightness: v })
      return { ok: true, message: `Brightness is now ${v}%.` }
    }
    case 'set_volume': {
      const v = level(args, s.volume, 0, 100)
      if (v === null) return { ok: false, message: 'Tell me a volume level or up or down.' }
      sys.setSetting({ volume: v, muted: v === 0 })
      return { ok: true, message: `Volume is now ${v}%.` }
    }
    case 'set_mute': {
      const m = args.muted === true || args.muted === 'true'
      sys.setSetting({ muted: m })
      return { ok: true, message: m ? 'Sound muted.' : 'Sound is back on.' }
    }
    case 'set_theme': {
      if (!['dark', 'light', 'auto'].includes(args.theme)) return { ok: false, message: 'I can switch to dark, light or auto.' }
      sys.setSetting({ theme: args.theme })
      return { ok: true, message: args.theme === 'auto' ? 'Appearance follows your system now.' : `Switched to ${args.theme} mode.` }
    }
    case 'set_wallpaper': {
      const ids = WALLPAPERS.map((w) => w.id)
      let id = String(args.wallpaper || '')
      if (id === 'next') id = ids[(ids.indexOf(s.wallpaper) + 1) % ids.length]
      if (id === 'auto') { sys.setSetting({ wallpaper: 'auto', wpPicked: false }); return { ok: true, message: 'The wallpaper follows the time of day again.' } }
      if (!ids.includes(id)) return { ok: false, message: "I don't have that wallpaper." }
      sys.setSetting({ wallpaper: id, wpPicked: true })
      return { ok: true, message: `Wallpaper changed to ${WALLPAPERS.find((w) => w.id === id)?.name || id}.` }
    }
    case 'set_toggle': {
      const key = { night_shift: 'nightShift', do_not_disturb: 'focus' }[args.setting]
      if (!key) return { ok: false, message: 'I can only toggle Night Shift or Do Not Disturb.' }
      const on = args.on === true || args.on === 'true'
      sys.setSetting({ [key]: on })
      return { ok: true, message: `${key === 'focus' ? 'Do Not Disturb' : 'Night Shift'} is ${on ? 'on' : 'off'}.` }
    }
    case 'open_spotlight': {
      if (isPhone) return { ok: false, message: 'Spotlight is on the desktop version.' }
      sys.ui({ spotlight: true })
      return { ok: true, message: 'Opened Spotlight.' }
    }
    case 'music': {
      if (!['play', 'pause', 'next'].includes(args.action)) return { ok: false, message: 'I can play, pause or skip.' }
      player[args.action]()
      return { ok: true, message: args.action === 'play' ? 'Playing music.' : args.action === 'pause' ? 'Music paused.' : 'Next song.' }
    }
    default:
      return { ok: false, message: "I can't do that here." }
  }
}

// Clear commands are handled right here, with no AI call (saves the free quota, works offline).
// Only obvious imperative phrases count, so "tell me about her projects" is still a question.
const DOWN = /\b(down|lower|less|decrease|reduce|dim|kam|ghata|ghatao|ghatado|kam karo|low)\b/
const UP = /\b(up|raise|more|increase|brighter|louder|badha|badhao|zyada|jyada|tez|high)\b/
export function localCommand(text) {
  const t = String(text || '').toLowerCase().replace(/[.,!?]/g, ' ').replace(/\s+/g, ' ').trim()
  if (/^(what|why|how|who|which|when|where|is|are|does|do|did|can|could|kya|kaun|kaise|kyu|kyun)\b/.test(t) || t.length > 80) return null // questions go to the assistant
  const num = t.match(/\b(\d{1,3})\s*%?/)
  if (/brightness|bright|screen light|roshni/.test(t)) {
    if (num) return { name: 'set_brightness', args: { level: +num[1] } }
    if (DOWN.test(t)) return { name: 'set_brightness', args: { direction: 'down' } }
    if (UP.test(t)) return { name: 'set_brightness', args: { direction: 'up' } }
  }
  if (/volume|sound|awaaz|awaz/.test(t) && !/\bmute|unmute/.test(t)) {
    if (num) return { name: 'set_volume', args: { level: +num[1] } }
    if (DOWN.test(t)) return { name: 'set_volume', args: { direction: 'down' } }
    if (UP.test(t)) return { name: 'set_volume', args: { direction: 'up' } }
  }
  if (/^unmute\b/.test(t)) return { name: 'set_mute', args: { muted: false } }
  if (/^mute\b/.test(t)) return { name: 'set_mute', args: { muted: true } }
  if (/\bdark mode\b/.test(t)) return { name: 'set_theme', args: { theme: 'dark' } }
  if (/\blight mode\b/.test(t)) return { name: 'set_theme', args: { theme: 'light' } }
  if (/\b(change|next|switch|badlo|badal)\b.*\bwallpaper\b|\bwallpaper\b.*\b(change|next|badlo|badal)\b/.test(t)) return { name: 'set_wallpaper', args: { wallpaper: 'next' } }
  if (/^(play|start) (music|song|songs)|^play some music|gaana (chalao|bajao)/.test(t)) return { name: 'music', args: { action: 'play' } }
  if (/^(pause|stop) (music|song)|gaana (band|roko)/.test(t)) return { name: 'music', args: { action: 'pause' } }
  if (/^(next|skip) (song|track)/.test(t)) return { name: 'music', args: { action: 'next' } }
  if (/^(close|quit) (all|everything)|sab band/.test(t)) return { name: 'close_app', args: { app: 'all' } }
  const find = (q) => {
    let best = null
    for (const [id, a] of Object.entries(APPS)) {
      for (const w of [a.title.toLowerCase(), id, ...(a.words || [])]) {
        if (q === w || (w.length > 2 && new RegExp(`\\b${w.replace(/[^a-z0-9 ]/g, '')}\\b`).test(q))) {
          if (!best || w.length > best.len) best = { id, len: w.length }
        }
      }
    }
    return best?.id
  }
  let m = t.match(/^(?:please )?(?:open|launch|start|show)\s+(?:the |my |her )?(.+?)(?: app| please)?$/) || t.match(/^(.+?) (?:app )?(?:kholo|khol do|open karo|open kar do|chalao)$/)
  if (m) { const id = find(m[1]); if (id) return { name: 'open_app', args: { app: id } } }
  m = t.match(/^(?:please )?(?:close|quit|exit)\s+(?:the )?(.+?)(?: app| please)?$/) || t.match(/^(.+?) (?:app )?(?:band karo|band kar do|close karo|close kar do)$/)
  if (m) { const id = find(m[1]); if (id) return { name: 'close_app', args: { app: id } } }
  return null
}
