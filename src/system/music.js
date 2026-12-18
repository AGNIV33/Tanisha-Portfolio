// Global music engine, shared by the Music app, the menu bar mini player and the Photos slideshow.
// Songs with `src` play as audio files; songs without one play a small original synth loop.
import { useSyncExternalStore } from 'react'
import { profile } from '../data/profile'
import { getAudioContext, getMaster } from './sounds'

const songs = profile.songs
let st = { index: 0, playing: false, progress: 0, duration: 0 }
const subs = new Set()
const emit = () => subs.forEach((f) => f())
const set = (p) => {
  st = { ...st, ...p }
  emit()
}

let audio = null
let synthTimer = null
let synthStart = 0
const SYNTH_LEN = 64 // seconds per synth "song"

const MOODS = [
  { bpm: 96, chords: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], scale: [69, 72, 74, 76, 79, 81] },
  { bpm: 84, chords: [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]], scale: [62, 65, 67, 69, 72, 74] },
  { bpm: 108, chords: [[48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50]], scale: [72, 74, 76, 79, 81, 84] },
]
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12)

function note(c, freq, t, dur, type, gain) {
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.value = freq
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(gain, t + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g)
  g.connect(getMaster())
  o.start(t)
  o.stop(t + dur + 0.05)
}

function startSynth(mood) {
  const c = getAudioContext()
  if (!c) return
  const m = MOODS[mood % MOODS.length]
  const step = 60 / m.bpm / 2
  let i = 0
  let seed = mood * 7 + 3
  const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)
  let next = c.currentTime + 0.05
  synthStart = performance.now() - st.progress * 1000
  const tick = () => {
    while (next < c.currentTime + 0.2) {
      const bar = Math.floor(i / 8) % 4
      const ch = m.chords[bar]
      if (i % 8 === 0) ch.forEach((n) => note(c, mtof(n), next, step * 8, 'triangle', 0.035))
      if (i % 2 === 0) note(c, mtof(ch[0] - 12), next, step * 1.5, 'sine', 0.08)
      if (rand() > 0.45) note(c, mtof(m.scale[Math.floor(rand() * m.scale.length)]), next, step * 1.8, 'sine', 0.045)
      next += step
      i++
    }
    const prog = (performance.now() - synthStart) / 1000
    if (prog >= SYNTH_LEN) return player.next()
    set({ progress: prog, duration: SYNTH_LEN })
  }
  synthTimer = setInterval(tick, 50)
  tick()
}

function stopAll() {
  clearInterval(synthTimer)
  synthTimer = null
  if (audio) audio.pause()
}

export const player = {
  songs,
  play(index = st.index) {
    const changed = index !== st.index
    stopAll()
    if (changed) set({ progress: 0 })
    const s = songs[index]
    set({ index, playing: true })
    if (s.src) {
      if (!audio) {
        audio = new Audio()
        audio.addEventListener('timeupdate', () => set({ progress: audio.currentTime, duration: audio.duration || 0 }))
        audio.addEventListener('ended', () => player.next())
      }
      if (changed || !audio.src.endsWith(s.src)) audio.src = s.src
      audio.play().catch(() => set({ playing: false }))
    } else startSynth(s.mood ?? index)
  },
  pause() {
    stopAll()
    set({ playing: false })
  },
  toggle() {
    st.playing ? player.pause() : player.play()
  },
  next() {
    player.play((st.index + 1) % songs.length)
  },
  prev() {
    player.play((st.index - 1 + songs.length) % songs.length)
  },
}

export function useMusic() {
  return useSyncExternalStore(
    (f) => {
      subs.add(f)
      return () => subs.delete(f)
    },
    () => st
  )
}
