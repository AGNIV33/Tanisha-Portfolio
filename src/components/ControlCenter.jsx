import { Wifi, Bluetooth, Radio, Moon, Sun, Volume2, VolumeX, SunMedium, Play, Pause, SkipForward, SkipBack, Contrast, Calculator, PanelLeft, Layers, Lock, Timer, Maximize, Headphones, Share2, Mic, AudioLines, MessageCircle } from 'lucide-react'
import { heySiriOn, wakeSupported } from '../system/wake'
import { useSystem } from '../system/store'
import { player, useMusic } from '../system/music'
import { media, useMedia } from '../system/media'

export function ControlCenterBody() {
  const { state, setSetting, ui, open, toast, dispatch } = useSystem()
  const s = state.settings
  const music = useMusic()
  const dark = document.documentElement.dataset.theme === 'dark'
  const song = player.songs[music.index]
  const np = useMedia() // a YouTube / Spotify embed open in Safari wins over the built-in music
  const playing = np ? np.playing : music.playing
  const openSource = () => {
    if (!np) return
    ui({ cc: false })
    if (np.winId) dispatch({ type: 'focus', id: np.winId })
    window.dispatchEvent(new CustomEvent('tos:sf-tab', { detail: { winId: np.winId, tabId: np.tabId } }))
  }

  const Pill = ({ on, icon: Icon, label, sub, onClick }) => (
    <button className={'cc-pill' + (on ? ' on' : '')} onClick={onClick}>
      <span className="cc-ic"><Icon size={18} /></span>
      <span><b>{label}</b><small>{sub}</small></span>
    </button>
  )
  const Round = ({ on, icon: Icon, label, onClick }) => (
    <button className={'cc-round' + (on ? ' on' : '')} onClick={onClick} aria-label={label} title={label}><Icon size={19} /></button>
  )
  const close = () => ui({ cc: false })

  return (
    <div className="cc-wrap">
      <div className="cc-grid">
        <Pill on={s.wifi} icon={Wifi} label="Wi-Fi" sub={s.wifi ? 'TanishaNet 5G' : 'Off'} onClick={() => setSetting({ wifi: !s.wifi })} />
        <div className={'cc-tile cc-now' + (np ? ' cc-np' : '')} style={np?.thumb ? { '--np-art': `url("${np.thumb}")` } : undefined}>
          {np ? (
            <button className="cc-np-meta" onClick={openSource} title={`${np.title} · open in Safari`}>
              <small className="cc-src">{np.source === 'spotify' ? 'Spotify' : 'YouTube'} · {np.playing ? 'Playing' : 'Paused'}</small>
              <b>{np.title}</b>
              <small>{np.artist || (np.source === 'spotify' ? 'Spotify' : 'YouTube')}</small>
            </button>
          ) : (
            <>
              <b>{music.playing ? song.title : 'Not Playing'}</b>
              <small>{music.playing ? song.artist : ''}</small>
            </>
          )}
          <div className="cc-ctl">
            <button onClick={player.prev} disabled={!!np} aria-label="Previous"><SkipBack size={18} /></button>
            <button onClick={np ? media.toggle : player.toggle} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <Pause size={22} /> : <Play size={22} />}</button>
            <button onClick={player.next} disabled={!!np} aria-label="Next"><SkipForward size={18} /></button>
          </div>
        </div>
        <Pill on={s.bluetooth} icon={Bluetooth} label="Bluetooth" sub={s.bluetooth ? 'On' : 'Off'} onClick={() => setSetting({ bluetooth: !s.bluetooth })} />
        <Pill on={s.airdrop} icon={Radio} label="AirDrop" sub={s.airdrop ? 'Everyone' : 'Contacts Only'} onClick={() => setSetting({ airdrop: !s.airdrop })} />
        <div className="cc-duo">
          <Round icon={PanelLeft} label="Stage Manager" on={state.ui.stage} onClick={() => ui({ stage: !state.ui.stage })} />
          <Round icon={Layers} label="Mission Control" onClick={() => { close(); ui({ mission: true }) }} />
        </div>
        <Pill on={s.focus} icon={Moon} label="Focus" sub={s.focus ? 'On' : ''} onClick={() => setSetting({ focus: !s.focus })} />
        <div className="cc-duo">
          <Round on icon={dark ? Moon : Sun} label={dark ? 'Dark mode' : 'Light mode'} onClick={() => setSetting({ theme: dark ? 'light' : 'dark' })} />
          <Round icon={Calculator} label="Night Shift" on={s.nightShift} onClick={() => setSetting({ nightShift: !s.nightShift })} />
        </div>
        {wakeSupported() ? (
          <Pill on={heySiriOn(s)} icon={Mic} label="Hey Siri" sub={heySiriOn(s) ? 'Listening' : 'Off'} onClick={() => setSetting({ heySiri: !heySiriOn(s) })} />
        ) : (
          <Pill icon={Mic} label="Siri" sub="Tap to talk" onClick={() => { close(); window.dispatchEvent(new Event('tos:siri')) }} />
        )}
        <div className="cc-duo">
          <Round on icon={AudioLines} label="Talk to Siri" onClick={() => { close(); window.dispatchEvent(new Event('tos:siri')) }} />
          <Round icon={MessageCircle} label="Chat with the assistant" onClick={() => { close(); open('assistant') }} />
        </div>
      </div>

      <div className="cc-tile cc-slider">
        <b>Display</b>
        <label>
          <SunMedium size={14} />
          <input type="range" min="20" max="100" value={s.brightness} onChange={(e) => setSetting({ brightness: +e.target.value })} style={{ '--p': ((s.brightness - 20) / 80) * 100 + '%' }} />
          <SunMedium size={18} />
        </label>
      </div>
      <div className="cc-tile cc-slider">
        <b>Sound</b>
        <label>
          <button className="cc-mute" onClick={() => setSetting({ muted: !s.muted })} aria-label="Mute">{s.muted ? <VolumeX size={14} /> : <Headphones size={14} />}</button>
          <input type="range" min="0" max="100" value={s.muted ? 0 : s.volume} onChange={(e) => setSetting({ volume: +e.target.value, muted: false })} style={{ '--p': (s.muted ? 0 : s.volume) + '%' }} />
          <span className="cc-end">{s.muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</span>
        </label>
      </div>

      <div className="cc-bottom">
        <Round icon={Lock} label="Lock Screen" onClick={() => { close(); window.dispatchEvent(new Event('tos:lock')) }} />
        <Round icon={Timer} label="Screen Saver" onClick={() => { close(); window.dispatchEvent(new Event('tos:screensaver')) }} />
        <Round icon={Maximize} label="Full screen" onClick={() => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()} />
        <Round on icon={Share2} label="Copy link to portfolio" onClick={() => { navigator.clipboard?.writeText(location.origin); toast('Link copied', 'Share the portfolio with anyone.', { app: 'about' }) }} />
      </div>
      <button className="cc-edit" onClick={() => { close(); open('settings') }}>Edit Controls</button>
    </div>
  )
}

export default function ControlCenter() {
  const { ui } = useSystem()
  return (
    <>
      <div className="menu-scrim" onPointerDown={() => ui({ cc: false })} />
      <div className="control-center">
        <ControlCenterBody />
      </div>
    </>
  )
}
