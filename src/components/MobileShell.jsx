import { Suspense, useState } from 'react'
import { Wifi, WifiOff, BatteryMedium, ChevronLeft, Share, Mic, BriefcaseBusiness, Search } from 'lucide-react'
import Wallpaper from './Wallpaper'
import AppIcon from './AppIcon'
import QuickLook from './QuickLook'
import { ControlCenterBody } from './ControlCenter'
import { WidgetStack } from './Widgets'
import { Clock, useVoice } from './MenuBar'
import { APPS, getComponent } from '../apps/registry'
import { shareLink, useSystem } from '../system/store'

const HOME = ['about', 'projects', 'assistant', 'timeline', 'certificates', 'photos', 'music', 'notes', 'calendar', 'store', 'guestbook', 'paint', 'camera', 'cards', 'snakes', 'activity', 'terminal', 'trash', 'settings', 'finder']
const DOCK = ['safari', 'mail', 'resume', 'settings']

export default function MobileShell({ visitors }) {
  const sys = useSystem()
  const { state, open, dispatch, ui, toast } = sys
  const [cc, setCc] = useState(false)
  const { listening, run } = useVoice()
  const top = state.windows.reduce((m, w) => (!w.minimized && w.z > (m?.z || 0) ? w : m), null)
  const Comp = top && getComponent(top.app)

  return (
    <div className="mobile">
      <Wallpaper />
      <div className="m-status" onClick={() => setCc(!cc)}>
        <b><Clock format="time" /></b>
        <span>{state.settings.wifi ? <Wifi size={14} /> : <WifiOff size={14} />} <BatteryMedium size={18} /></span>
      </div>

      <div className="m-home">
        <div className="m-hero glass">
          <div>
            <b>Hi, I'm Tanisha 👋</b>
            <small>Tap an app to explore · {visitors ? visitors.toLocaleString() : '…'} users logged in</small>
          </div>
          <div className="m-hero-btns">
            <button onClick={() => ui({ recruiter: true })}><BriefcaseBusiness size={15} /> Recruiter</button>
            <button className={listening ? 'listening' : ''} onClick={run} aria-label="Voice command"><Mic size={15} /></button>
            <button onClick={() => ui({ spotlight: true })} aria-label="Search"><Search size={15} /></button>
          </div>
        </div>
        <div className="m-widgets"><WidgetStack visitors={visitors} /></div>
        <div className="m-grid">
          {HOME.map((id) => (
            <button key={id} className="app-tile" onClick={() => open(id)}>
              <AppIcon id={id} size={58} />
              <span>{APPS[id].title}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="m-dock glass">
        {DOCK.map((id) => (
          <button key={id} className="app-tile" onClick={() => open(id)} aria-label={APPS[id].title}>
            <AppIcon id={id} size={56} />
          </button>
        ))}
      </div>

      {top && (
        <div className={`m-app app-${top.app}`} key={top.id}>
          <div className="m-app-bar">
            <button onClick={() => dispatch({ type: 'close', id: top.id })}><ChevronLeft size={20} /> Home</button>
            <b>{top.app === 'finder' && top.props?.path ? top.props.path : top.title}</b>
            <button onClick={async () => toast('Link copied 🔗', await shareLink(top.props?.path === 'Projects' ? 'projects' : top.app), { silent: true, app: 'safari' })} aria-label="Share"><Share size={17} /></button>
          </div>
          <div className="window-body">
            <Suspense fallback={<div className="app-loading"><div className="spinner" /></div>}>
              {Comp && <Comp win={top} sys={sys} />}
            </Suspense>
          </div>
          <div className="m-home-bar" onClick={() => dispatch({ type: 'close', id: top.id })} />
        </div>
      )}

      {cc && (
        <>
          <div className="menu-scrim" onPointerDown={() => setCc(false)} />
          <div className="control-center glass m-cc"><ControlCenterBody /></div>
        </>
      )}
      <QuickLook />
    </div>
  )
}
