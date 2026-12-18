import { useEffect, useState } from 'react'
import { Wifi, WifiOff, Search, SlidersHorizontal, Mic, BatteryMedium, Play, Pause, SkipForward, Users, BriefcaseBusiness, Volume2, VolumeX } from 'lucide-react'
import { APPS } from '../apps/registry'
import { useSystem } from '../system/store'
import { player, useMusic } from '../system/music'
import { listenOnce, parseCommand, voiceSupported } from '../system/voice'
import { sounds } from '../system/sounds'

export function useVoice() {
  const sys = useSystem()
  const [listening, setListening] = useState(false)
  const run = async () => {
    if (!voiceSupported()) return sys.toast('Voice commands', 'Your browser does not support speech recognition. Try Chrome, Edge or Safari.', { app: 'assistant' })
    setListening(true)
    try {
      const heard = await listenOnce()
      const cmd = parseCommand(heard)
      if (!cmd) return sys.toast(`🎙️ "${heard}"`, 'Sorry, I did not get that. Try "open projects" or "recruiter mode".', { app: 'assistant' })
      sys.toast(`🎙️ "${heard}"`, 'On it!', { silent: true, ms: 2500, app: 'assistant' })
      if (cmd.type === 'open') sys.open(cmd.app)
      if (cmd.type === 'close') sys.dispatch({ type: 'closeApp', app: APPS[cmd.app]?.alias?.app || cmd.app })
      if (cmd.type === 'closeAll') sys.dispatch({ type: 'closeAll' })
      if (cmd.type === 'recruiter') sys.ui({ recruiter: true })
      if (cmd.type === 'setting') sys.setSetting(cmd.patch)
      if (cmd.type === 'music') player[cmd.action]()
      if (cmd.type === 'screensaver') window.dispatchEvent(new Event('tos:screensaver'))
    } catch {
      sys.toast('Voice commands', 'I could not hear anything. Check mic permission and try again.', { app: 'assistant' })
    } finally {
      setListening(false)
    }
  }
  return { listening, run }
}

export function Clock({ format = 'menubar' }) {
  const { state } = useSystem()
  const { menu24h, menuSeconds, menuDate } = state.settings
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), menuSeconds ? 1000 : 1000 * 15)
    return () => clearInterval(t)
  }, [menuSeconds])
  const opts = { hour: 'numeric', minute: '2-digit', hour12: !menu24h, ...(menuSeconds && format !== 'time' ? { second: '2-digit' } : {}) }
  if (format === 'time') return now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  return (
    <>
      {menuDate && <>{now.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}&nbsp;&nbsp;</>}
      {now.toLocaleTimeString([], opts)}
    </>
  )
}

export default function MenuBar({ visitors, activeApp }) {
  const sys = useSystem()
  const { state, ui, open } = sys
  const music = useMusic()
  const { listening, run } = useVoice()
  const menu = state.ui.menu
  const s = state.settings

  const menus = {
    logo: [
      ['About This Mac', () => open('activity', { tab: 'about' })],
      '-',
      ['System Settings…', () => open('settings')],
      ['App Store…', () => open('store')],
      '-',
      ['Recruiter Mode', () => ui({ recruiter: true })],
      ['Force Quit…', () => open('activity')],
      '-',
      ['Sleep', () => window.dispatchEvent(new Event('tos:screensaver'))],
      ['Restart…', () => { sessionStorage.removeItem('tos.booted'); location.reload() }],
      ['Shut Down…', () => window.dispatchEvent(new Event('tos:shutdown'))],
      ['Lock Screen', () => window.dispatchEvent(new Event('tos:lock'))],
    ],
    file: [
      ['New Finder Window', () => open('finder')],
      ['New Sticky Note', () => open('guestbook')],
      ['Open Resume', () => ui({ recruiter: true })],
      '-',
      ['Close All Windows', () => sys.dispatch({ type: 'closeAll' })],
    ],
    view: [
      ['Mission Control', () => ui({ mission: true })],
      ['Launchpad', () => ui({ launchpad: true })],
      [state.ui.stage ? 'Turn Stage Manager Off' : 'Turn Stage Manager On', () => ui({ stage: !state.ui.stage })],
      ['Notification Center', () => ui({ widgets: true })],
      ['Spotlight Search', () => ui({ spotlight: true })],
      [state.showHidden ? 'Hide Hidden Files' : 'Show Hidden Files', () => sys.dispatch({ type: 'hidden' })],
      ['Toggle Dark Mode', () => sys.setSetting({ theme: document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark' })],
    ],
    go: [
      ['Projects', () => open('projects')],
      ['Certificates', () => open('certificates')],
      ['Timeline', () => open('timeline')],
      ['Bin', () => open('trash')],
      ['Terminal', () => open('terminal')],
    ],
    help: [
      ['Ask Tanisha AI', () => open('assistant')],
      ['Voice Commands', run],
      ['Keyboard Shortcuts', () => sys.toast('Shortcuts', 'Ctrl/⌘+K or Ctrl+Space: Spotlight · F3: Mission Control · F4: Launchpad · Alt+Tab: switch window · Alt+W: close · Alt+Q: quit app · Alt+M: minimize · Ctrl+Alt+←/→: snap · Ctrl+←/→: switch space · Ctrl/⌘+Shift+. : hidden files · and maybe try ↑↑↓↓←→←→BA 😉', { ms: 14000 })],
    ],
  }

  const toggle = (k) => ui({ menu: menu === k ? null : k, cc: false })

  return (
    <>
    {s.menuAutoHide && <div className="menu-hot" />}
    <div className={'menubar glass-bar' + (s.menuAutoHide ? ' autohide' : '') + (s.menuSolid ? ' solid' : '')} onPointerLeave={() => {}}>
      <div className="mb-left">
        <button className={'mb-logo' + (menu === 'logo' ? ' on' : '')} onClick={() => toggle('logo')} aria-label="Main menu">
          <img src="/logo.png" alt="" className="mb-logo-img" draggable="false" />
        </button>
        <button className="mb-app" onClick={() => toggle('file')}>{APPS[activeApp]?.title || 'Finder'}</button>
        {['file', 'view', 'go', 'help'].map((k) => (
          <button key={k} className={'mb-item' + (menu === k ? ' on' : '')} onClick={() => toggle(k)} onPointerEnter={() => menu && menu !== k && ui({ menu: k })}>
            {k[0].toUpperCase() + k.slice(1)}
          </button>
        ))}
        {menu && (
          <>
            <div className="menu-scrim" onPointerDown={() => ui({ menu: null })} />
            <div className={'dropdown glass menu-' + menu}>
              {menus[menu].map((it, i) =>
                it === '-' ? <hr key={i} /> : (
                  <button key={i} onClick={() => { ui({ menu: null }); it[1]() }}>{it[0]}</button>
                )
              )}
            </div>
          </>
        )}
      </div>

      <div className="mb-right">
        {(music.playing || music.progress > 0) && (
          <div className="mini-player">
            <button onClick={() => open('music')} className="mp-title">♪ {player.songs[music.index].title}</button>
            <button onClick={player.toggle} aria-label="Play/pause">{music.playing ? <Pause size={13} /> : <Play size={13} />}</button>
            <button onClick={player.next} aria-label="Next"><SkipForward size={13} /></button>
          </div>
        )}
        {s.menuRecruiter && <button className="mb-pill recruiter-btn" onClick={() => ui({ recruiter: true })} title="A clean, simple resume view">
          <BriefcaseBusiness size={13} /> Recruiter Mode
        </button>}
        {s.menuVisitors && <span className="mb-visitors" title="Visitors so far"><Users size={13} /> {visitors ? visitors.toLocaleString() : '…'} logged in</span>}
        <button className={'mb-icon' + (listening ? ' listening' : '')} onClick={run} title='Voice commands: try "open projects"'>
          <Mic size={15} />
        </button>
        <button className="mb-icon" onClick={() => sys.setSetting({ muted: !s.muted })} title={s.muted ? 'Unmute' : 'Mute'}>
          {s.muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>
        <span className="mb-icon batt"><BatteryMedium size={18} /></span>
        <button className="mb-icon" onClick={() => ui({ cc: !state.ui.cc })}>{s.wifi ? <Wifi size={15} /> : <WifiOff size={15} />}</button>
        <button className="mb-icon" onClick={() => ui({ spotlight: true })} aria-label="Spotlight"><Search size={14} /></button>
        <button className="mb-icon" onClick={() => ui({ cc: !state.ui.cc, menu: null })} aria-label="Control Center"><SlidersHorizontal size={14} /></button>
        <button className="mb-clock" onClick={() => ui({ widgets: !state.ui.widgets })}><Clock /></button>
      </div>
      {listening && <div className="listening-pill glass">🎙️ Listening… say "open projects"</div>}
    </div>
    </>
  )
}
