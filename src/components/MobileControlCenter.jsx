import { useRef, useState } from 'react'
import { Plane, Wifi, Bluetooth, Radio, Moon, Sun, Lock, Bell, BellOff, Flashlight, Timer, Calculator, Camera, SkipBack, SkipForward, Play, Pause, SunMedium, Volume2, VolumeX, X } from 'lucide-react'
import { useSystem } from '../system/store'
import { useMusic, player } from '../system/music'

// Vertical pill slider, like the brightness and volume sliders in iPhone Control Center.
function VSlider({ value, onChange, icon: Icon, label }) {
  const ref = useRef(null)
  const set = (e) => {
    const r = ref.current.getBoundingClientRect()
    onChange(Math.round(Math.min(100, Math.max(0, ((r.bottom - e.clientY) / r.height) * 100))))
  }
  return (
    <div className="mcc-v" ref={ref} role="slider" aria-label={label} aria-valuenow={value}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); set(e) }}
      onPointerMove={(e) => { if (e.buttons || e.pressure) set(e) }}>
      <i style={{ height: value + '%' }} />
      <Icon size={22} />
    </div>
  )
}

export default function MobileControlCenter({ onClose }) {
  const { state, setSetting, open } = useSystem()
  const s = state.settings
  const music = useMusic()
  const song = player.songs[music.index]
  const [air, setAir] = useState(false)
  const [lock, setLock] = useState(false)
  const dark = document.documentElement.dataset.theme === 'dark'
  const go = (id) => { onClose(); open(id) }
  const airplane = () => { const v = !air; setAir(v); setSetting({ wifi: !v, bluetooth: !v }) }

  return (
    <div className="mcc">
      <div className="mcc-top"><span /><button onClick={onClose} aria-label="Close"><X size={20} /></button></div>
      <div className="mcc-grid">
        <div className="mcc-t mcc-conn">
          <button className={air ? 'on orange' : ''} onClick={airplane} aria-label="Airplane mode"><Plane size={24} /></button>
          <button className={s.airdrop ? 'on' : ''} onClick={() => setSetting({ airdrop: !s.airdrop })} aria-label="AirDrop"><Radio size={24} /></button>
          <button className={s.wifi ? 'on' : ''} onClick={() => setSetting({ wifi: !s.wifi })} aria-label="Wi-Fi"><Wifi size={24} /></button>
          <button className={s.bluetooth ? 'on' : ''} onClick={() => setSetting({ bluetooth: !s.bluetooth })} aria-label="Bluetooth"><Bluetooth size={24} /></button>
        </div>
        <div className="mcc-t mcc-music">
          <div className="mcc-song"><b>{music.playing ? song.title : 'Not Playing'}</b><small>{music.playing ? song.artist : ''}</small></div>
          <div className="mcc-ctl">
            <button onClick={player.prev} aria-label="Previous"><SkipBack size={22} /></button>
            <button onClick={player.toggle} aria-label="Play or pause">{music.playing ? <Pause size={28} /> : <Play size={28} />}</button>
            <button onClick={player.next} aria-label="Next"><SkipForward size={22} /></button>
          </div>
        </div>
        <button className={'mcc-t mcc-sq mcc-lock' + (lock ? ' on red' : '')} onClick={() => setLock(!lock)} aria-label="Orientation lock"><Lock size={24} /></button>
        <button className={'mcc-t mcc-sq mcc-mirror' + (s.muted ? ' on red' : '')} onClick={() => setSetting({ muted: !s.muted })} aria-label="Silent mode">{s.muted ? <BellOff size={24} /> : <Bell size={24} />}</button>
        <div className="mcc-t mcc-vwrap mcc-bri"><VSlider value={s.brightness} onChange={(v) => setSetting({ brightness: Math.max(20, v) })} icon={SunMedium} label="Brightness" /></div>
        <div className="mcc-t mcc-vwrap mcc-vol"><VSlider value={s.muted ? 0 : s.volume} onChange={(v) => setSetting({ volume: v, muted: false })} icon={s.muted || !s.volume ? VolumeX : Volume2} label="Volume" /></div>
        <button className={'mcc-t mcc-focus' + (s.focus ? ' on purple' : '')} onClick={() => setSetting({ focus: !s.focus })}><Moon size={24} /><span><b>Focus</b><small>{s.focus ? 'On' : 'Off'}</small></span></button>
        <div className="mcc-row">
          <button className={'mcc-t mcc-sq' + (s.nightShift ? ' on amber' : '')} onClick={() => setSetting({ nightShift: !s.nightShift })} aria-label="Night shift"><Flashlight size={24} /></button>
          <button className="mcc-t mcc-sq" onClick={() => setSetting({ theme: dark ? 'light' : 'dark' })} aria-label="Dark mode">{dark ? <Moon size={24} /> : <Sun size={24} />}</button>
          <button className="mcc-t mcc-sq" onClick={() => go('calendar')} aria-label="Calendar"><Timer size={24} /></button>
          <button className="mcc-t mcc-sq" onClick={() => go('camera')} aria-label="Camera"><Camera size={24} /></button>
        </div>
      </div>
      <div className="mcc-grab" onClick={onClose}><i /></div>
    </div>
  )
}
