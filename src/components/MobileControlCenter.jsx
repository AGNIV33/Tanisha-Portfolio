import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Plane, Wifi, Bluetooth, Radio, Moon, Sun, LockKeyhole, Bell, BellOff, Flashlight, FlashlightOff, Timer, Camera, SkipBack, SkipForward, Play, Pause, SunMedium, Volume2, VolumeX, X, Sunset, Cast, BatteryLow, Mic } from 'lucide-react'
import { heySiriOn, wakeSupported } from '../system/wake'
import { useSystem } from '../system/store'
import { useMusic, player } from '../system/music'
import { media, useMedia } from '../system/media'

// Small external stores, so the flashlight and timer keep running after Control Center closes.
function store(init) {
  let v = init
  const subs = new Set()
  return {
    get: () => v,
    set: (n) => { v = typeof n === 'function' ? n(v) : n; subs.forEach((f) => f()) },
    sub: (f) => { subs.add(f); return () => subs.delete(f) },
  }
}
const light = store({ on: false, screen: false })
const timer = store({ end: 0 })
let torchStream = null
let timerT = null

// Real torch where the browser can control it (Android Chrome, back camera); otherwise a white "screen light".
async function setFlashlight(on) {
  if (!on) {
    torchStream?.getTracks().forEach((t) => t.stop())
    torchStream = null
    return light.set({ on: false, screen: false })
  }
  try {
    if (!navigator.mediaDevices?.getSupportedConstraints?.().torch) throw new Error('no torch')
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { exact: 'environment' } } })
    const track = s.getVideoTracks()[0]
    if (!track.getCapabilities?.().torch) { s.getTracks().forEach((t) => t.stop()); throw new Error('no torch') }
    await track.applyConstraints({ advanced: [{ torch: true }] })
    torchStream = s
    light.set({ on: true, screen: false })
  } catch {
    light.set({ on: true, screen: true })
  }
}

function startTimer(min, done) {
  clearTimeout(timerT)
  timer.set({ end: Date.now() + min * 60000 })
  timerT = setTimeout(() => { timer.set({ end: 0 }); done() }, min * 60000)
}
function stopTimer() { clearTimeout(timerT); timer.set({ end: 0 }) }

const useStore = (s) => useSyncExternalStore(s.sub, s.get)

// Full-screen white light, shown when the device has no controllable torch. Tap to turn off.
export function ScreenLight() {
  const l = useStore(light)
  if (!l.screen) return null
  return (
    <button className="m-screenlight" onClick={() => setFlashlight(false)} aria-label="Turn off flashlight">
      <span>Tap anywhere to turn off</span>
    </button>
  )
}

// Vertical pill slider, like the brightness and volume sliders in iPhone Control Center.
function VSlider({ value, onChange, icon: Icon, label }) {
  const ref = useRef(null)
  const set = (e) => {
    const r = ref.current.getBoundingClientRect()
    onChange(Math.round(Math.min(100, Math.max(0, ((r.bottom - e.clientY) / r.height) * 100))))
  }
  const key = (e) => {
    const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 5 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -5 : 0
    if (d) { e.preventDefault(); onChange(Math.min(100, Math.max(0, value + d))) }
  }
  return (
    <div className="mcc-v" ref={ref} role="slider" tabIndex={0} aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}
      onKeyDown={key}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); set(e) }}
      onPointerMove={(e) => { if (e.buttons || e.pressure) set(e) }}>
      <i style={{ height: value + '%' }} />
      <Icon size={22} />
    </div>
  )
}

const fmt = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}` }

export default function MobileControlCenter({ onClose }) {
  const { state, setSetting, open, toast } = useSystem()
  const s = state.settings
  const music = useMusic()
  const song = player.songs[music.index]
  const np = useMedia() // YouTube / Spotify playing in Safari wins over the built-in music
  const fl = useStore(light)
  const tm = useStore(timer)
  const [pick, setPick] = useState(false)
  const [, tick] = useState(0)
  useEffect(() => {
    if (!tm.end) return
    const i = setInterval(() => tick((n) => n + 1), 500)
    return () => clearInterval(i)
  }, [tm.end])

  const dark = document.documentElement.dataset.theme === 'dark'
  const go = (id) => { onClose(); open(id) }
  const airplane = () => {
    const v = !s.airplane
    setSetting(v ? { airplane: true, wifi: false, bluetooth: false } : { airplane: false, wifi: true, bluetooth: true })
  }
  const orient = async () => {
    const v = !s.orientLock
    setSetting({ orientLock: v })
    try { v ? await screen.orientation?.lock?.('portrait') : screen.orientation?.unlock?.() } catch { /* most browsers only allow this in full screen */ }
  }
  const mirror = () => toast('Screen Mirroring', 'Looking for devices… none found nearby.', { app: 'settings', silent: true })
  const timerTap = () => {
    if (tm.end) { stopTimer(); setPick(false); return }
    setPick((p) => !p)
  }
  const startT = (m) => { setPick(false); startTimer(m, () => toast('⏱️ Timer', `Your ${m} minute timer is done.`, { app: 'calendar' })) }

  const playing = np ? np.playing : music.playing
  const title = np ? np.title : music.playing ? song.title : 'Not Playing'
  const artist = np ? (np.artist || (np.source === 'spotify' ? 'Spotify' : 'YouTube')) : music.playing ? song.artist : ''

  return (
    <div className="mcc">
      <div className="mcc-top"><span /><button onClick={onClose} aria-label="Close"><X size={20} /></button></div>
      <div className="mcc-grid">
        <div className="mcc-t mcc-conn">
          <button className={s.airplane ? 'on orange' : ''} onClick={airplane} aria-label="Airplane mode" aria-pressed={!!s.airplane}><Plane size={24} /></button>
          <button className={s.airdrop ? 'on' : ''} onClick={() => setSetting({ airdrop: !s.airdrop })} aria-label="AirDrop" aria-pressed={!!s.airdrop}><Radio size={24} /></button>
          <button className={s.wifi ? 'on' : ''} onClick={() => setSetting({ wifi: !s.wifi, airplane: false })} aria-label="Wi-Fi" aria-pressed={!!s.wifi}><Wifi size={24} /></button>
          <button className={s.bluetooth ? 'on' : ''} onClick={() => setSetting({ bluetooth: !s.bluetooth, airplane: false })} aria-label="Bluetooth" aria-pressed={!!s.bluetooth}><Bluetooth size={24} /></button>
        </div>
        <div className={'mcc-t mcc-music' + (np ? ' mcc-np' : '')} style={np?.thumb ? { '--np-art': `url("${np.thumb}")` } : undefined}>
          <div className="mcc-song">
            {np && <small className="mcc-src">{np.source === 'spotify' ? 'Spotify' : 'YouTube'}</small>}
            <b>{title}</b><small>{artist}</small>
          </div>
          <div className="mcc-ctl">
            <button onClick={player.prev} disabled={!!np} aria-label="Previous"><SkipBack size={22} /></button>
            <button onClick={np ? media.toggle : player.toggle} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <Pause size={28} /> : <Play size={28} />}</button>
            <button onClick={player.next} disabled={!!np} aria-label="Next"><SkipForward size={22} /></button>
          </div>
        </div>
        <button className={'mcc-t mcc-sq mcc-lock' + (s.orientLock ? ' on red' : '')} onClick={orient} aria-label="Orientation lock" aria-pressed={!!s.orientLock}><LockKeyhole size={24} /></button>
        <button className={'mcc-t mcc-sq mcc-mirror' + (s.muted ? ' on red' : '')} onClick={() => setSetting({ muted: !s.muted })} aria-label="Silent mode" aria-pressed={!!s.muted}>{s.muted ? <BellOff size={24} /> : <Bell size={24} />}</button>
        <div className="mcc-t mcc-vwrap mcc-bri"><VSlider value={s.brightness} onChange={(v) => setSetting({ brightness: Math.max(20, v) })} icon={SunMedium} label="Brightness" /></div>
        <div className="mcc-t mcc-vwrap mcc-vol"><VSlider value={s.muted ? 0 : s.volume} onChange={(v) => setSetting({ volume: v, muted: false })} icon={s.muted || !s.volume ? VolumeX : Volume2} label="Volume" /></div>
        <button className={'mcc-t mcc-focus' + (s.focus ? ' on purple' : '')} onClick={() => setSetting({ focus: !s.focus })} aria-pressed={!!s.focus}><Moon size={24} fill={s.focus ? 'currentColor' : 'none'} /><span><b>{s.focus ? 'Do Not Disturb' : 'Focus'}</b><small>{s.focus ? 'On' : 'Off'}</small></span></button>
        <div className="mcc-row">
          <button className={'mcc-t mcc-sq' + (fl.on ? ' on' : '')} onClick={() => setFlashlight(!fl.on)} aria-label="Flashlight" aria-pressed={fl.on}>{fl.on ? <Flashlight size={24} /> : <FlashlightOff size={24} />}</button>
          <button className={'mcc-t mcc-sq mcc-timer' + (tm.end ? ' on amber' : '')} onClick={timerTap} aria-label={tm.end ? 'Cancel timer' : 'Timer'}>
            <Timer size={tm.end ? 18 : 24} />{tm.end > 0 && <em>{fmt(tm.end - Date.now())}</em>}
          </button>
          <button className={'mcc-t mcc-sq' + (dark ? ' on' : '')} onClick={() => setSetting({ theme: dark ? 'light' : 'dark' })} aria-label="Dark mode" aria-pressed={dark}>{dark ? <Moon size={24} /> : <Sun size={24} />}</button>
          <button className="mcc-t mcc-sq" onClick={() => go('camera')} aria-label="Camera"><Camera size={24} /></button>
        </div>
        <div className="mcc-row mcc-row2">
          <button className="mcc-t mcc-pill" onClick={mirror}><Cast size={22} /><b>Screen Mirroring</b></button>
          <button className={'mcc-t mcc-sq' + (s.nightShift ? ' on amber' : '')} onClick={() => setSetting({ nightShift: !s.nightShift })} aria-label="Night Shift" aria-pressed={!!s.nightShift}><Sunset size={24} /></button>
          <button className={'mcc-t mcc-sq' + (s.lowPower ? ' on amber' : '')} onClick={() => setSetting({ lowPower: !s.lowPower })} aria-label="Low Power Mode" aria-pressed={!!s.lowPower}><BatteryLow size={24} /></button>
        </div>
        <div className="mcc-row mcc-row2">
          <button className="mcc-t mcc-pill" onClick={() => { onClose(); window.dispatchEvent(new Event('tos:siri')) }}><Mic size={22} /><b>Siri</b></button>
          {wakeSupported() && (
            <button className={'mcc-t mcc-pill' + (heySiriOn(s) ? ' on' : '')} onClick={() => setSetting({ heySiri: !heySiriOn(s) })} aria-pressed={heySiriOn(s)}><b>Hey Siri</b><small>{heySiriOn(s) ? 'On' : 'Off'}</small></button>
          )}
        </div>
        {pick && (
          <div className="mcc-pick" role="group" aria-label="Timer length">
            {[1, 5, 10, 25].map((m) => <button key={m} onClick={() => startT(m)}>{m} min</button>)}
          </div>
        )}
      </div>
      <div className="mcc-grab" onClick={onClose}><i /></div>
    </div>
  )
}
