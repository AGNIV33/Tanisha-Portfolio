import { memo, useEffect, useState } from 'react'
import { useSystem } from '../system/store'
import { AUTO_WP, LIVE, WALLPAPERS, livePhase, timeOfDay } from '../system/wallpapers'

const STARS = Array.from({ length: 70 }, (_, i) => ({
  x: (i * 137.5) % 100,
  y: ((i * 61.8) % 55) + 1,
  s: (i % 3) + 1,
  d: (i % 7) * 0.6,
}))

function Live() {
  const [phase, setPhase] = useState(livePhase())
  useEffect(() => {
    const t = setInterval(() => setPhase(livePhase()), 60000)
    return () => clearInterval(t)
  }, [])
  const p = LIVE[phase]
  return (
    <div className="wp-live" style={{ background: p.sky }} data-phase={phase}>
      {phase === 'night' && (
        <div className="stars">
          {STARS.map((s, i) => (
            <i key={i} style={{ left: s.x + '%', top: s.y + '%', width: s.s, height: s.s, animationDelay: s.d + 's' }} />
          ))}
        </div>
      )}
      <div className={'sun ' + phase} style={{ top: p.sunY + '%', background: p.sun, boxShadow: `0 0 80px 30px ${p.sun}66` }} />
      <svg className="scene" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="sea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={p.sea[0]} /><stop offset="1" stopColor={p.sea[1]} /></linearGradient>
          <linearGradient id="rk" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor={p.rock[1]} /><stop offset="1" stopColor={p.rock[0]} /></linearGradient>
          <linearGradient id="glint" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={p.sun} stopOpacity=".55" /><stop offset="1" stopColor={p.sun} stopOpacity="0" /></linearGradient>
        </defs>
        {/* far headlands */}
        <path d="M0 540 C 120 490, 240 500, 340 480 S 520 470, 600 510 C 640 530, 680 545, 720 560 L0 560Z" fill={p.hills[0]} opacity=".85" />
        {/* sea */}
        <rect y="540" width="1440" height="360" fill="url(#sea)" />
        <path d="M520 545 L640 545 L760 900 L400 900Z" fill="url(#glint)" opacity=".6" />
        {/* distant tower + deck */}
        <g fill={p.bridge} opacity=".85">
          <rect x="540" y="330" width="7" height="215" /><rect x="580" y="330" width="7" height="215" />
          <rect x="540" y="372" width="47" height="5" /><rect x="540" y="418" width="47" height="5" /><rect x="540" y="466" width="47" height="5" />
        </g>
        <path d="M563 330 Q 860 560 1170 160" fill="none" stroke={p.bridge} strokeWidth="3" />
        <path d="M0 520 Q 280 360 563 330" fill="none" stroke={p.bridge} strokeWidth="2" opacity=".8" />
        <path d="M0 545 L1440 612" stroke={p.bridge} strokeWidth="9" opacity=".9" />
        {Array.from({ length: 26 }, (_, i) => {
          const t = (i + 1) / 27
          const x = 563 + (1170 - 563) * t
          const cy = (1 - t) * (1 - t) * 330 + 2 * t * (1 - t) * 560 + t * t * 160
          const deck = 545 + (x / 1440) * 67
          return <line key={i} x1={x} y1={cy} x2={x} y2={deck} stroke={p.bridge} strokeWidth="1.3" opacity=".7" />
        })}
        {/* near tower */}
        <g fill={p.bridge}>
          <polygon points="1108,140 1136,140 1146,660 1096,660" />
          <polygon points="1192,140 1220,140 1236,660 1186,660" />
          <rect x="1100" y="150" width="128" height="16" />
          {[250, 350, 450, 555].map((y) => <rect key={y} x={1098 + (y - 250) * 0.015} y={y} width={132 - (y - 250) * 0.03} height="14" />)}
          <rect x="1090" y="620" width="152" height="36" />
        </g>
        <g fill="#000" opacity=".16"><polygon points="1128,140 1136,140 1146,660 1138,660" /><polygon points="1212,140 1220,140 1236,660 1228,660" /></g>
        <rect x="1030" y="655" width="400" height="22" fill={p.bridge} opacity=".95" />
        <path d="M1170 150 Q 1060 260 1000 640" fill="none" stroke={p.bridge} strokeWidth="4" />
        {/* rocks */}
        <path d="M0 640 C 90 600, 190 620, 270 660 C 330 690, 380 760, 420 900 L0 900Z" fill="url(#rk)" />
        <path d="M0 760 C 110 730, 260 760, 360 820 L430 900 L0 900Z" fill={p.rock[0]} opacity=".9" />
        <path d="M900 900 C 960 800, 1060 760, 1180 790 C 1300 820, 1380 860, 1440 880 L1440 900Z" fill="url(#rk)" />
        <path d="M1160 900 C 1210 820, 1320 790, 1440 770 L1440 900Z" fill={p.rock[0]} />
        <path d="M0 880 C 300 850, 700 890, 1100 870 S 1400 880, 1440 872 L1440 900 L0 900Z" fill="#fff" opacity=".07" />
      </svg>
    </div>
  )
}

// Slowly shifts a photo from morning to night: a colour wash that follows the clock.
function Tint() {
  const [h, setH] = useState(() => { const d = new Date(); return d.getHours() + d.getMinutes() / 60 })
  useEffect(() => {
    const t = setInterval(() => { const d = new Date(); setH(d.getHours() + d.getMinutes() / 60) }, 60000)
    return () => clearInterval(t)
  }, [])
  // [hour, colour, opacity]: values between the points are blended smoothly by the CSS transition.
  const stops = [[0, '#0a1233', 0.28], [5, '#1a2150', 0.22], [6.5, '#ff9a6b', 0.1], [9, '#ffd9a8', 0.03], [12, '#ffffff', 0], [16, '#ffe2b0', 0.03], [18, '#ff7a45', 0.1], [19.5, '#5a2a6a', 0.14], [21, '#0a1233', 0.24], [24, '#0a1233', 0.28]]
  let i = stops.findIndex((x) => x[0] > h)
  if (i < 1) i = 1
  const [h0, c0, o0] = stops[i - 1]
  const [h1, c1, o1] = stops[i]
  const t = (h - h0) / (h1 - h0)
  const op = o0 + (o1 - o0) * t
  return <div className="wp-tint" style={{ background: t < 0.5 ? c0 : c1, opacity: op }} />
}

// Re-checks the clock every minute, so an open tab moves from morning to evening to night.
function useTimeOfDay(on) {
  const [t, setT] = useState(timeOfDay)
  useEffect(() => {
    if (!on) return
    setT(timeOfDay())
    const id = setInterval(() => setT(timeOfDay()), 60000)
    return () => clearInterval(id)
  }, [on])
  return t
}

const NIGHT_STARS = STARS.slice(0, 45)

function Wallpaper() {
  const { state } = useSystem()
  const auto = state.settings.wallpaper === 'auto'
  const tod = useTimeOfDay(auto)
  const id = auto ? AUTO_WP[tod] : state.settings.wallpaper
  if (id === 'live') return <div className="wallpaper"><Live /></div>
  if (id.startsWith('custom:'))
    return <div className="wallpaper" style={{ backgroundImage: `url(${localStorage.getItem('tos.customWallpaper')})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
  const wp = WALLPAPERS.find((w) => w.id === id) || WALLPAPERS[0]
  const night = auto && tod === 'night'
  if (wp.img)
    return (
      <div className={'wallpaper' + (night ? ' wp-night' : '')} data-time={auto ? tod : undefined} style={{ background: `#222 url(${wp.thumb}) center / cover` }}>
        <img key={wp.id} className="wp-photo" src={wp.img} alt="" decoding="async" onLoad={(e) => e.currentTarget.classList.add('ready')} />
        {night && (
          <div className="wp-night-sky" aria-hidden="true">
            {NIGHT_STARS.map((st, i) => <i key={i} style={{ left: st.x + '%', top: st.y * 0.6 + '%', width: st.s, height: st.s, animationDelay: st.d + 's' }} />)}
          </div>
        )}
        {!auto && state.settings.dynamicWp && !wp.noTint && <Tint />}
      </div>
    )
  return <div className="wallpaper" style={{ background: wp.css }} />
}

export default memo(Wallpaper)
