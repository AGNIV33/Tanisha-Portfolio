import { useEffect, useState } from 'react'
import { Wifi, Bluetooth, Palette, Image, SunMedium, Volume2, AppWindow, Timer, Info, MousePointer2, Search, ChevronLeft, ChevronRight, Globe, Zap, Settings as Cog, Briefcase } from 'lucide-react'
import { WALLPAPERS, LIVE, livePhase, AUTO_WP, TIME_LABEL, timeOfDay } from '../system/wallpapers'
import { profile } from '../data/profile'
import { APPS } from './registry'
import AppIcon from '../components/AppIcon'
import { layout, useLayout } from '../system/layout'
import { sounds } from '../system/sounds'

const GROUPS = [
  [
    ['wifi', 'Wi-Fi', Wifi, '#007aff'],
    ['bluetooth', 'Bluetooth', Bluetooth, '#0a84ff'],
    ['network', 'Network', Globe, '#0a84ff'],
    ['energy', 'Energy', Zap, '#30b94d'],
  ],
  [
    ['general', 'General', Cog, '#8e8e93'],
    ['appearance', 'Appearance', Palette, '#1c1c1e'],
    ['wallpaper', 'Wallpaper', Image, '#34aadc'],
    ['display', 'Displays', SunMedium, '#007aff'],
    ['sound', 'Sound', Volume2, '#ff2d55'],
    ['dock', 'Desktop & Dock', AppWindow, '#1c1c1e'],
    ['saver', 'Screen Saver', Timer, '#5ac8fa'],
  ],
]
const TABS = [...GROUPS.flat(), ['about', 'About', Info, '#8e8e93']]
const ACCENTS = ['#007aff', '#af52de', '#ff2d55', '#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#8e8e93']

function Seg({ value, opts, onChange }) {
  return <div className="s-seg">{opts.map(([v, l]) => <button key={v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>{l}</button>)}</div>
}
function Toggle({ on, onChange }) {
  return <button className={'toggle' + (on ? ' on' : '')} onClick={() => onChange(!on)} role="switch" aria-checked={on}><i /></button>
}
function Row({ label, sub, children }) {
  return (
    <div className="s-row">
      <div><b>{label}</b>{sub && <small>{sub}</small>}</div>
      <div>{children}</div>
    </div>
  )
}

export default function SettingsApp({ win, sys }) {
  const phone = typeof matchMedia !== 'undefined' && matchMedia('(max-width: 767px)').matches // hide Mac-only sections on phones
  const [tab, setTab] = useState(win.props?.tab || 'general')
  const [hist, setHist] = useState([])
  const [q, setQ] = useState('')
  const [det, setDet] = useState(!!win.props?.tab) // phone: false = list of sections, true = a section is open
  const go = (t) => { setHist((h) => [...h, tab]); setTab(t); setDet(true) }
  const s = sys.state.settings
  const set = sys.setSetting
  const lay = useLayout()
  useEffect(() => {
    if (win.props?.tab) setTab(win.props.tab)
  }, [win.nonce, win.props?.tab])

  const upload = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    const r = new FileReader()
    r.onload = () => {
      try {
        localStorage.setItem('tos.customWallpaper', r.result)
        set({ wallpaper: 'custom:' + Date.now(), wpPicked: true })
      } catch {
        sys.toast('Wallpaper', 'That image is too large to save. Try one under 3 MB.', { app: 'settings' })
      }
    }
    r.readAsDataURL(f)
  }

  const cur = TABS.find((t) => t[0] === tab) || TABS[0]
  const label = cur[1]

  const back = () => setHist((h) => { if (!h.length) return h; setTab(h[h.length - 1]); return h.slice(0, -1) })
  const sidebarTab = tab === 'about' ? 'general' : tab
  const match = (n) => n.toLowerCase().includes(q.toLowerCase())

  return (
    <div className={'settings' + (det ? ' m-detail' : '')}>
      <aside className="s-side">
        <label className="s-search"><Search size={13} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" /></label>
        <button className="s-user" onClick={() => go('about')}>
          <div className="s-avatar">{profile.avatarSm ? <img src={profile.avatarSm} alt="" /> : profile.firstName[0]}</div>
          <div><b>{profile.name}</b><small>Portfolio Account</small></div>
        </button>
        <button className="s-user s-hire" onClick={() => sys.open('calendar')}>
          <span className="s-ic" style={{ background: '#34c759' }}><Briefcase size={13} /></span>
          <b>Open to work</b><i className="s-badge">1</i>
        </button>
        {GROUPS.map((g0) => g0.filter(([id]) => !(phone && (id === 'dock' || id === 'saver')))).filter((g) => g.length).map((g, gi) => (
          <div key={gi} className="s-section">
            {g.filter(([, n]) => match(n)).map(([id, name, I, c]) => (
              <button key={id} className={sidebarTab === id ? 'on' : ''} onClick={() => { setHist([]); setTab(id); setDet(true) }}>
                <span className="s-ic" style={{ background: c }}><I size={13} /></span>
                {name}
              </button>
            ))}
          </div>
        ))}
      </aside>
      <section className="s-pane">
        <header className="s-head">
          <button className="s-mback" onClick={() => setDet(false)} aria-label="All settings"><ChevronLeft size={18} /> Settings</button>
          <button onClick={back} disabled={!hist.length} aria-label="Back"><ChevronLeft size={16} /></button>
          <button disabled aria-label="Forward"><ChevronRight size={16} /></button>
          <b>{label}</b>
        </header>
        <div className="s-main scroll">

        {tab === 'wifi' && (
          <div className="s-group">
            <Row label="Wi-Fi" sub={s.wifi ? 'Connected' : 'Off'}><Toggle on={s.wifi} onChange={(v) => set({ wifi: v })} /></Row>
            {s.wifi && ['TanishaNet 5G ✓', 'Coffee Shop Free WiFi', 'FBI Surveillance Van #3', 'Pretty Fly for a WiFi', 'Hire Tanisha'].map((n, i) => (
              <Row key={n} label={n} sub={i === 0 ? 'Connected · Secure' : 'Secured'}><span className="s-bars">{'▂▄▆█'.slice(0, 4 - (i % 3))}</span></Row>
            ))}
          </div>
        )}

        {tab === 'bluetooth' && (
          <div className="s-group">
            <Row label="Bluetooth" sub={s.bluetooth ? 'Discoverable as "Tanisha’s Portfolio"' : 'Off'}><Toggle on={s.bluetooth} onChange={(v) => set({ bluetooth: v })} /></Row>
            {s.bluetooth && [['AirPods of Productivity', 'Connected'], ['Magic Keyboard of Ideas', 'Connected'], ['Smart Coffee Mug', 'Not Connected']].map(([n, st]) => (
              <Row key={n} label={n} sub={st}><span className="s-muted">{st === 'Connected' ? '🔋 92%' : ''}</span></Row>
            ))}
          </div>
        )}

        {tab === 'appearance' && (
          <div className="s-group">
            <Row label="Appearance">
              <div className="seg big">
                {['light', 'dark', 'auto'].map((t) => (
                  <button key={t} className={s.theme === t ? 'on' : ''} onClick={() => set({ theme: t })}>{t[0].toUpperCase() + t.slice(1)}</button>
                ))}
              </div>
            </Row>
            <Row label="Liquid Glass" sub="Clear is see-through, Tinted adds a soft colour">
              <Seg value={s.glassStyle} opts={[['clear', 'Clear'], ['tinted', 'Tinted']]} onChange={(v) => set({ glassStyle: v })} />
            </Row>
            <Row label="Glass frosting" sub={s.glassFrost < 35 ? 'Clearer' : s.glassFrost > 70 ? 'Frostier' : 'Balanced'}><input type="range" min="0" max="100" value={s.glassFrost} onChange={(e) => set({ glassFrost: +e.target.value })} /></Row>
            <Row label="Glass refraction" sub="How much the edges bend what is behind them (Chrome and Edge)"><input type="range" min="0" max="100" value={s.glassLens} onChange={(e) => set({ glassLens: +e.target.value })} /></Row>
            <Row label="Accent colour">
              <div className="accents">
                {ACCENTS.map((c) => <button key={c} style={{ background: c }} className={s.accent === c ? 'on' : ''} onClick={() => set({ accent: c })} aria-label={c} />)}
              </div>
            </Row>
          </div>
        )}

        {tab === 'wallpaper' && (
          <>
            <div className="s-group"><Row label="Dynamic photos" sub="Picked photo wallpapers slowly shift from morning to night with the clock"><Toggle on={s.dynamicWp} onChange={(v) => set({ dynamicWp: v })} /></Row></div>
            <div className="wp-grid">
              <button className={'wp-thumb wp-auto' + (s.wallpaper === 'auto' ? ' on' : '')} onClick={() => set({ wallpaper: 'auto', wpPicked: false })} title="Morning: Moraine Lake · Evening: Mountain Sunset · Night: Mountain Sunset after dark">
                <span style={{ backgroundImage: `url(${WALLPAPERS.find((w) => w.id === AUTO_WP[timeOfDay()]).thumb})`, backgroundSize: 'cover', backgroundPosition: 'center' }}><em>Now: {TIME_LABEL[timeOfDay()]}</em></span>
                Auto (time of day)
              </button>
              {WALLPAPERS.map((w) => (
                <button key={w.id} className={'wp-thumb' + (s.wallpaper === w.id ? ' on' : '')} onClick={() => set({ wallpaper: w.id, wpPicked: true })}>
                  <span style={w.thumb ? { backgroundImage: `url(${w.thumb})`, backgroundSize: 'cover', backgroundPosition: 'center' } : { background: w.css || LIVE[livePhase()].sky }} />
                  {w.name}
                </button>
              ))}
              <label className="wp-thumb upload">
                <span>＋</span>
                Your own photo
                <input type="file" accept="image/*" onChange={upload} hidden />
              </label>
            </div>
            <p className="s-muted wp-credits">Photos from Wikimedia Commons, free to use: {WALLPAPERS.filter((w) => w.credit).map((w) => `${w.name} by ${w.credit}`).join('; ')}.</p>
          </>
        )}

        {tab === 'display' && (
          <div className="s-group">
            <Row label="Brightness" sub={s.brightness + '%'}><input type="range" min="20" max="100" value={s.brightness} onChange={(e) => set({ brightness: +e.target.value })} /></Row>
            <Row label="Night Shift" sub="Warmer colours, easier on the eyes"><Toggle on={s.nightShift} onChange={(v) => set({ nightShift: v })} /></Row>
          </div>
        )}

        {tab === 'sound' && (
          <div className="s-group">
            <Row label="Output volume" sub={s.muted ? 'Muted' : s.volume + '%'}><input type="range" min="0" max="100" value={s.volume} onChange={(e) => set({ volume: +e.target.value, muted: false })} /></Row>
            <Row label="Mute all sounds"><Toggle on={s.muted} onChange={(v) => set({ muted: v })} /></Row>
            <Row label="Sound effects" sub="Soft clicks, pops and alerts. Off by default"><Toggle on={!!s.uiSounds} onChange={(v) => { set({ uiSounds: v }); if (v) setTimeout(() => sounds.preview(), 50) }} /></Row>
            {s.uiSounds && <Row label="Click sounds" sub="A soft tick when you click things"><Toggle on={s.clickSounds} onChange={(v) => set({ clickSounds: v })} /></Row>}
          </div>
        )}

        {tab === 'dock' && (
          <>
            <h4 className="s-h">Dock</h4>
            <div className="s-group">
              <Row label="Size" sub={s.dockSize + 'px'}><input type="range" min="32" max="76" value={s.dockSize} onChange={(e) => set({ dockSize: +e.target.value })} /></Row>
              <Row label="Magnification"><Toggle on={s.dockMagnify} onChange={(v) => set({ dockMagnify: v })} /></Row>
              {s.dockMagnify && <Row label="Magnification amount" sub={s.dockZoom.toFixed(2) + '×'}><input type="range" min="1.2" max="2.4" step="0.05" value={s.dockZoom} onChange={(e) => set({ dockZoom: +e.target.value })} /></Row>}
              <Row label="Position on screen"><Seg value={s.dockPos} opts={[['left', 'Left'], ['bottom', 'Bottom'], ['right', 'Right']]} onChange={(v) => set({ dockPos: v })} /></Row>
              <Row label="Automatically hide and show the Dock"><Toggle on={s.dockAutoHide} onChange={(v) => set({ dockAutoHide: v })} /></Row>
              <Row label="Style"><Seg value={s.dockStyle} opts={[['glass', 'Glass'], ['dark', 'Dark'], ['light', 'Light'], ['clear', 'Clear'], ['solid', 'Solid']]} onChange={(v) => set({ dockStyle: v })} /></Row>
              <Row label="Rounded corners"><Toggle on={s.dockRound} onChange={(v) => set({ dockRound: v })} /></Row>
              <Row label="Spacing between icons" sub={s.dockSpacing + 'px'}><input type="range" min="0" max="16" value={s.dockSpacing} onChange={(e) => set({ dockSpacing: +e.target.value })} /></Row>
              <Row label="Show indicators for open applications"><Toggle on={s.dockIndicators} onChange={(v) => set({ dockIndicators: v })} /></Row>
              <Row label="Show open apps that aren't pinned"><Toggle on={s.dockRecents} onChange={(v) => set({ dockRecents: v })} /></Row>
              <Row label="Show app names on hover"><Toggle on={s.dockLabels} onChange={(v) => set({ dockLabels: v })} /></Row>
              <Row label="Animate opening applications"><Toggle on={s.dockBounce} onChange={(v) => set({ dockBounce: v })} /></Row>
              <Row label="Show Launchpad in the Dock"><Toggle on={s.dockLaunchpad} onChange={(v) => set({ dockLaunchpad: v })} /></Row>
              <Row label="Show Bin in the Dock"><Toggle on={s.dockTrash} onChange={(v) => set({ dockTrash: v })} /></Row>
            </div>
            <h4 className="s-h">Apps in the Dock</h4>
            <div className="s-group s-apps">
              {Object.entries(APPS).filter(([id]) => id !== 'trash' && id !== 'resume').map(([id, a]) => (
                <div key={id} className="s-app"><AppIcon id={id} size={24} /><span>{a.title}</span><Toggle on={lay.dock.includes(id)} onChange={(v) => (v ? layout.pin(id) : layout.unpin(id))} /></div>
              ))}
            </div>
            <div className="s-group"><Row label="Reset the Dock" sub="Put the pinned apps back to the original set"><button className="btn" onClick={() => { layout.resetDock(); set({ dockSize: 52, dockZoom: 1.75, dockPos: 'bottom', dockAutoHide: false, dockStyle: 'glass', dockSpacing: 4, dockRound: true, dockIndicators: true, dockRecents: true, dockLabels: true, dockBounce: true, dockLaunchpad: true, dockTrash: true, dockMagnify: true }) }}>Reset</button></Row></div>
            <h4 className="s-h">Menu bar</h4>
            <div className="s-group">
              <Row label="Automatically hide and show the menu bar"><Toggle on={s.menuAutoHide} onChange={(v) => set({ menuAutoHide: v })} /></Row>
              <Row label="Solid menu bar" sub="Turn off the see-through blur"><Toggle on={s.menuSolid} onChange={(v) => set({ menuSolid: v })} /></Row>
              <Row label="24-hour clock"><Toggle on={s.menu24h} onChange={(v) => set({ menu24h: v })} /></Row>
              <Row label="Show seconds"><Toggle on={s.menuSeconds} onChange={(v) => set({ menuSeconds: v })} /></Row>
              <Row label="Show the date"><Toggle on={s.menuDate} onChange={(v) => set({ menuDate: v })} /></Row>
              <Row label="Show the Recruiter Mode button"><Toggle on={s.menuRecruiter} onChange={(v) => set({ menuRecruiter: v })} /></Row>
            </div>
            <h4 className="s-h">Desktop</h4>
            <div className="s-group">
              <Row label="Icon size" sub={s.iconSize + 'px'}><input type="range" min="32" max="96" value={s.iconSize} onChange={(e) => set({ iconSize: +e.target.value })} /></Row>
              <Row label="Widgets" sub="Add, remove and resize widgets"><button className="btn" onClick={() => window.dispatchEvent(new Event('tos:widget-gallery'))}>Edit Widgets…</button></Row>
              <Row label="Show hidden files" sub="Shortcut: Ctrl/⌘ + Shift + ."><Toggle on={sys.state.showHidden} onChange={(v) => sys.dispatch({ type: 'hidden', value: v })} /></Row>
              <Row label="Reset desktop icons and widgets"><button className="btn" onClick={() => layout.reset()}>Reset</button></Row>
            </div>
          </>
        )}

        {tab === 'saver' && (
          <div className="s-group">
            <Row label="Start screen saver after 1 minute idle"><Toggle on={s.screensaver} onChange={(v) => set({ screensaver: v })} /></Row>
            <Row label="Preview"><button className="btn" onClick={() => window.dispatchEvent(new Event('tos:screensaver'))}>Start now</button></Row>
          </div>
        )}

        {tab === 'network' && (
          <div className="s-group">
            <Row label="Wi-Fi" sub={s.wifi ? 'Connected' : 'Off'}><span className="s-muted">{s.wifi ? 'TanishaNet 5G' : '—'}</span></Row>
            <Row label="Firewall" sub="Only friendly visitors allowed"><span className="s-muted">Active</span></Row>
            <Row label="IP address"><span className="s-muted">127.0.0.1 (home sweet home)</span></Row>
          </div>
        )}

        {tab === 'energy' && (
          <div className="s-group">
            <Row label="Battery" sub="Powered by caffeine"><span className="s-muted">100%</span></Row>
            <Row label="Low Power Mode" sub="Slower animations, more naps"><Toggle on={false} onChange={() => {}} /></Row>
          </div>
        )}

        {tab === 'general' && (
          <div className="s-group">
            <button className="s-link" onClick={() => go('about')}><span className="s-ic" style={{ background: '#8e8e93' }}><Info size={13} /></span><b>About</b><ChevronRight size={15} /></button>
            {!phone && <Row label="Custom cursor"><Toggle on={s.customCursor} onChange={(v) => set({ customCursor: v })} /></Row>}
            <Row label="Install as an app" sub="Use your browser's 'Install' or 'Add to Home Screen' option to keep this portfolio like a real app, even offline." />
            <Row label="Reset everything" sub="Restore default settings"><button className="btn" onClick={() => { localStorage.removeItem('tos.settings'); location.reload() }}>Reset</button></Row>
          </div>
        )}

        {tab === 'about' && (
          <div className="s-about">
            <div className="s-about-hero">
              <div className="s-about-logo">{profile.avatar ? <img src={profile.avatar} alt={profile.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit', display: 'block' }} /> : profile.firstName[0]}</div>
              <h3>{profile.name}</h3>
              <p className="s-muted">{profile.role}</p>
            </div>
            <h4>Device</h4>
            <div className="s-group">
              <Row label="Name">{profile.name}'s Portfolio</Row>
              <Row label="Chip">Creativity M3 Max</Row>
              <Row label="Memory">∞ GB curiosity</Row>
              <Row label="Location">{profile.location}</Row>
            </div>
            <h4>macOS</h4>
            <div className="s-group">
              <Row label="TanishaOS Golden Gate" sub="Fan-made · not affiliated with Apple Inc.">Version 27.3 (26C60)</Row>
            </div>
            <h4>Displays</h4>
            <div className="s-group">
              <Row label="Your screen">{window.innerWidth} × {window.innerHeight}</Row>
            </div>
            <h4>Storage</h4>
            <div className="s-group">
              <Row label="Big Ideas HD">82.76 GB available of 994.66 GB</Row>
            </div>
          </div>
        )}
        </div>
      </section>
    </div>
  )
}
