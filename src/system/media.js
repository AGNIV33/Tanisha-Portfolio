// Tracks YouTube / Spotify embeds playing inside the Safari app, so a "Now Playing"
// widget can show on the desktop and the phone home screen. All free: YouTube's embed
// postMessage protocol and Spotify's official iFrame API (no keys needed).
import { useSyncExternalStore } from 'react'
import { player } from './music'

const entries = new Map() // key -> { info, ctl }
const ytFrames = new Map() // key -> iframe
let st = null
const subs = new Set()
const emit = () => subs.forEach((f) => f())

// Any embed that is open in Safari counts, even before it plays: if the browser blocks
// autoplay it shows as "Paused" with its title, and the play button starts it.
function recompute() {
  const list = [...entries.entries()].filter(([, e]) => e.ctl && !e.info.hidden)
  const t = (e) => e.info.startedAt || e.info.addedAt || 0
  const byTime = (a, b) => t(b[1]) - t(a[1])
  const pick = list.filter(([, e]) => e.info.playing).sort(byTime)[0] || list.sort(byTime)[0]
  st = pick ? { ...pick[1].info, key: pick[0] } : null
  emit()
}

export const media = {
  update(key, patch) {
    const e = entries.get(key) || { info: {}, ctl: null }
    const p = { ...patch }
    if (p.playing && !e.info.playing) {
      Object.assign(p, { startedAt: Date.now(), played: true, hidden: false })
      player.pause() // stop the portfolio's own music so two songs don't overlap
    }
    e.info = { ...e.info, ...p }
    entries.set(key, e)
    recompute()
  },
  register(key, ctl, info = {}) {
    const e = entries.get(key) || { info: {}, ctl: null }
    e.ctl = ctl
    e.info = { addedAt: Date.now(), playing: false, ...e.info, ...info }
    entries.set(key, e)
    recompute()
  },
  unregister(key) {
    entries.delete(key)
    ytFrames.delete(key)
    recompute()
  },
  toggle() {
    const e = st && entries.get(st.key)
    if (!e?.ctl) return
    if (e.info.playing) e.ctl.pause()
    else { e.ctl.play(); player.pause() }
  },
  dismiss() {
    const e = st && entries.get(st.key)
    if (!e) return
    e.ctl?.pause()
    e.info = { ...e.info, hidden: true, playing: false }
    recompute()
  },
}

// ---------- YouTube (embed postMessage protocol) ----------
const ytPost = (iframe, msg) => {
  try { iframe?.contentWindow?.postMessage(JSON.stringify(msg), '*') } catch { /* ignore */ }
}
const ytReady = new Set()

const ytErr = new Map() // key -> callback(code)
export function watchYouTube(key, iframe, info, onError) {
  ytFrames.set(key, iframe)
  if (onError) ytErr.set(key, onError)
  media.register(key, {
    play: () => ytPost(iframe, { event: 'command', func: 'playVideo', args: '' }),
    pause: () => ytPost(iframe, { event: 'command', func: 'pauseVideo', args: '' }),
  }, info)
  const ping = () => ytPost(iframe, { event: 'listening', id: key, channel: 'widget' })
  // Ask the player to send its events. Keep asking for a while: the iframe may already be
  // loaded, or its player script may start a little after the load event.
  let iv
  const onLoad = () => {
    let n = 0
    clearInterval(iv)
    ping()
    iv = setInterval(() => { if (ytReady.has(key) || ++n > 25 || !ytFrames.has(key)) return clearInterval(iv); ping() }, 400)
  }
  iframe.addEventListener('load', onLoad)
  onLoad()
  return () => { clearInterval(iv); iframe.removeEventListener('load', onLoad); ytReady.delete(key); ytErr.delete(key); media.unregister(key) }
}

if (typeof window !== 'undefined') {
  window.addEventListener('message', (e) => {
    if (!/(^|\.)youtube(-nocookie)?\.com$/.test(safeHost(e.origin))) return
    const key = [...ytFrames.entries()].find(([, f]) => f.contentWindow === e.source)?.[0]
    if (!key) return
    let d
    try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data } catch { return }
    if (!d || typeof d !== 'object') return
    ytReady.add(key)
    if (d.event === 'onError') { media.update(key, { playing: false }); ytErr.get(key)?.(d.info); return }
    const info = d.info && typeof d.info === 'object' ? d.info : {}
    const state = d.event === 'onStateChange' ? d.info : info.playerState
    const patch = {}
    if (state === 1) patch.playing = true
    else if (state === 2 || state === 0 || state === 5) patch.playing = false
    const v = info.videoData
    if (v?.title) Object.assign(patch, { title: v.title, artist: v.author || 'YouTube', thumb: v.video_id ? `https://i.ytimg.com/vi/${v.video_id}/mqdefault.jpg` : undefined })
    if (Object.keys(patch).length) media.update(key, Object.fromEntries(Object.entries(patch).filter(([, x]) => x !== undefined)))
  })
}

function safeHost(origin) {
  try { return new URL(origin).hostname } catch { return '' }
}

// Video title and channel from YouTube's free oEmbed endpoint (CORS allowed, no key).
export async function youtubeMeta(url) {
  try {
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`)
    if (!r.ok) return null
    const j = await r.json()
    return j.title ? { title: j.title, artist: j.author_name || 'YouTube' } : null
  } catch {
    return null
  }
}

// ---------- Spotify (official iFrame API) ----------
let spotifyApi
export function loadSpotifyApi() {
  if (spotifyApi) return spotifyApi
  spotifyApi = new Promise((resolve, reject) => {
    window.onSpotifyIframeApiReady = (API) => resolve(API)
    const s = document.createElement('script')
    s.src = 'https://open.spotify.com/embed/iframe-api/v1'
    s.async = true
    s.onerror = () => { spotifyApi = null; reject(new Error('Spotify API failed to load')) }
    document.body.appendChild(s)
  })
  return spotifyApi
}

export async function spotifyMeta(url) {
  try {
    const r = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(url)}`)
    if (!r.ok) return null
    const j = await r.json()
    return { title: j.title, thumb: j.thumbnail_url }
  } catch {
    return null
  }
}

export function useMedia() {
  return useSyncExternalStore(
    (f) => { subs.add(f); return () => subs.delete(f) },
    () => st
  )
}
