import { useEffect, useState } from 'react'
import { MapPin, Users, X } from 'lucide-react'
import AppIcon from './AppIcon'
import NowPlaying from './NowPlaying'
import { profile } from '../data/profile'
import { useSystem } from '../system/store'

const WMO = {
  0: ['Clear', '☀️'], 1: ['Mostly clear', '🌤️'], 2: ['Partly cloudy', '⛅'], 3: ['Cloudy', '☁️'], 45: ['Fog', '🌫️'], 48: ['Fog', '🌫️'],
  51: ['Drizzle', '🌦️'], 53: ['Drizzle', '🌦️'], 55: ['Drizzle', '🌦️'], 61: ['Rain', '🌧️'], 63: ['Rain', '🌧️'], 65: ['Heavy rain', '🌧️'],
  71: ['Snow', '🌨️'], 73: ['Snow', '🌨️'], 75: ['Snow', '❄️'], 80: ['Showers', '🌦️'], 81: ['Showers', '🌧️'], 82: ['Showers', '⛈️'], 95: ['Thunderstorm', '⛈️'], 96: ['Storm', '⛈️'], 99: ['Storm', '⛈️'],
}

export function WeatherWidget() {
  const [loc, setLoc] = useState({ ...profile.coords, name: profile.location })
  const [w, setW] = useState(null)
  const [err, setErr] = useState(false)
  useEffect(() => {
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&current=temperature_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`
    fetch(u).then((r) => r.json()).then((j) => { if (j?.current && j?.daily) setW(j); else setErr(true) }).catch(() => setErr(true))
  }, [loc])
  const useMine = () =>
    navigator.geolocation?.getCurrentPosition((p) => setLoc({ lat: p.coords.latitude, lon: p.coords.longitude, name: 'Your location' }))
  const code = w?.current?.weather_code
  const [label, emoji] = WMO[code] || ['—', '🌡️']
  return (
    <div className="widget weather">
      <div className="w-row">
        <span className="w-city"><MapPin size={12} /> {loc.name}</span>
        <button className="w-link" onClick={useMine}>Use mine</button>
      </div>
      {err ? <p className="w-muted">Weather is offline right now.</p> : !w ? <p className="w-muted">Loading weather…</p> : (
        <>
          <div className="w-temp">{Math.round(w.current.temperature_2m)}°<span>{emoji}</span></div>
          <div className="w-desc">{label}</div>
          <div className="w-muted">H:{Math.round(w.daily.temperature_2m_max[0])}° L:{Math.round(w.daily.temperature_2m_min[0])}° · Wind {Math.round(w.current.wind_speed_10m)} km/h</div>
        </>
      )}
    </div>
  )
}

export function AnalogClock() {
  const [t, setT] = useState(new Date())
  useEffect(() => {
    const i = setInterval(() => setT(new Date()), 1000)
    return () => clearInterval(i)
  }, [])
  const s = t.getSeconds() * 6
  const m = t.getMinutes() * 6 + t.getSeconds() * 0.1
  const h = (t.getHours() % 12) * 30 + t.getMinutes() * 0.5
  return (
    <div className="widget clock-w">
      <svg viewBox="0 0 100 100" className="analog">
        <circle cx="50" cy="50" r="47" className="face" />
        {Array.from({ length: 12 }, (_, i) => (
          <text key={i} x={50 + 36 * Math.sin((i + 1) * Math.PI / 6)} y={54 - 36 * Math.cos((i + 1) * Math.PI / 6)} textAnchor="middle" className="num">{i + 1}</text>
        ))}
        <line x1="50" y1="50" x2="50" y2="27" className="hand h" transform={`rotate(${h} 50 50)`} />
        <line x1="50" y1="50" x2="50" y2="16" className="hand m" transform={`rotate(${m} 50 50)`} />
        <line x1="50" y1="56" x2="50" y2="12" className="hand s" transform={`rotate(${s} 50 50)`} />
        <circle cx="50" cy="50" r="2.5" fill="#ff9500" />
      </svg>
      <div className="clock-label">
        <b>{t.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</b>
        <small>{Intl.DateTimeFormat().resolvedOptions().timeZone.split('/').pop().replace('_', ' ')}</small>
      </div>
    </div>
  )
}

export function MiniCalendar() {
  const d = new Date()
  const first = new Date(d.getFullYear(), d.getMonth(), 1).getDay()
  const days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
  return (
    <div className="widget mini-cal">
      <b className="mc-month">{d.toLocaleDateString(undefined, { month: 'long' }).toUpperCase()}</b>
      <div className="mc-grid">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((x, i) => <span key={i} className="mc-h">{x}</span>)}
        {Array.from({ length: first }, (_, i) => <span key={'e' + i} />)}
        {Array.from({ length: days }, (_, i) => <span key={i} className={i + 1 === d.getDate() ? 'today' : ''}>{i + 1}</span>)}
      </div>
    </div>
  )
}

export function VisitorWidget({ visitors }) {
  const { open } = useSystem()
  return (
    <button className="widget visitors-w" onClick={() => open('guestbook')}>
      <Users size={18} />
      <b>{visitors ? visitors.toLocaleString() : '…'}</b>
      <small>users logged in so far · sign the guestbook →</small>
    </button>
  )
}

function History() {
  const { state, dispatch } = useSystem()
  const list = state.history
  return (
    <div className="widget notif-center">
      <div className="w-row"><b>Notifications</b>{list.length > 0 && <button className="w-link" onClick={() => dispatch({ type: 'clearHistory' })}><X size={11} /> Clear</button>}</div>
      {list.length === 0 ? <p className="w-muted">No new notifications</p> : list.slice(0, 8).map((n) => (
        <div key={n.id} className="nc-item">
          <AppIcon id={n.app || 'about'} size={28} />
          <div><b>{n.title}</b><small>{n.body}</small></div>
          <em>{new Date(n.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</em>
        </div>
      ))}
    </div>
  )
}

export function WidgetStack({ visitors, notifications }) {
  return (
    <>
      {notifications && <NowPlaying variant="panel" />}
      {notifications && <History />}
      <div className="w-pair">
        <AnalogClock />
        <MiniCalendar />
      </div>
      <WeatherWidget />
    </>
  )
}

export default function Widgets({ open, visitors }) {
  const { ui } = useSystem()
  return (
    <>
      {open && <div className="menu-scrim" onPointerDown={() => ui({ widgets: false })} />}
      <aside className={'widgets-panel' + (open ? ' open' : '')} aria-hidden={!open}>
        {open && <WidgetStack visitors={visitors} notifications />}
      </aside>
    </>
  )
}
