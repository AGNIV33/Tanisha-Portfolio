// All sounds are synthesised with the Web Audio API: no audio files, no copyright issues.
let ctx = null
let master = null
let state = { muted: false, volume: 0.7 }

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    master = ctx.createGain()
    master.connect(ctx.destination)
    applyVolume()
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function applyVolume() {
  if (master) master.gain.value = state.muted ? 0 : state.volume
}

export function setAudio(opts) {
  state = { ...state, ...opts }
  applyVolume()
}

export function getAudioContext() {
  return ac()
}
export function getMaster() {
  ac()
  return master
}

function tone(freq, start, dur, { type = 'sine', gain = 0.2, attack = 0.01, release } = {}) {
  const c = ac()
  if (!c) return
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.value = freq
  const t = c.currentTime + start
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(gain, t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + (release ?? dur))
  o.connect(g)
  g.connect(master)
  o.start(t)
  o.stop(t + (release ?? dur) + 0.05)
}

export const sounds = {
  startup() {
    // A warm, original major-ninth swell
    const notes = [174.6, 261.6, 349.2, 440, 523.3, 659.3]
    notes.forEach((f, i) => {
      tone(f, i * 0.015, 3.2, { type: 'sine', gain: 0.09, attack: 0.08, release: 3.4 })
      tone(f * 2, i * 0.015, 2.4, { type: 'triangle', gain: 0.025, attack: 0.1, release: 2.6 })
    })
  },
  click() {
    tone(1800, 0, 0.03, { type: 'square', gain: 0.025, attack: 0.001, release: 0.03 })
  },
  pop() {
    tone(660, 0, 0.08, { gain: 0.1, attack: 0.005, release: 0.12 })
    tone(990, 0.04, 0.08, { gain: 0.06, attack: 0.005, release: 0.12 })
  },
  notify() {
    tone(880, 0, 0.2, { gain: 0.08, release: 0.4 })
    tone(1318.5, 0.12, 0.2, { gain: 0.07, release: 0.5 })
  },
  error() {
    tone(220, 0, 0.15, { type: 'triangle', gain: 0.15, release: 0.25 })
    tone(196, 0.12, 0.2, { type: 'triangle', gain: 0.15, release: 0.3 })
  },
  trash() {
    const c = ac()
    if (!c) return
    const len = 0.25
    const buf = c.createBuffer(1, c.sampleRate * len, c.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3)
    const s = c.createBufferSource()
    const g = c.createGain()
    g.gain.value = 0.15
    s.buffer = buf
    s.connect(g)
    g.connect(master)
    s.start()
  },
  shutter() {
    this.trash()
    tone(2400, 0, 0.02, { type: 'square', gain: 0.03, release: 0.03 })
  },
  success() {
    ;[523.3, 659.3, 784].forEach((f, i) => tone(f, i * 0.09, 0.2, { gain: 0.08, release: 0.35 }))
  },
}
