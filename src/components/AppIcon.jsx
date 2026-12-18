import { APPS } from '../apps/registry'

// Big Sur-style icons drawn in SVG (original artwork, inspired by the macOS look).
const day = new Date()
const ICONS = {
  finder: (
    <>
      <defs><linearGradient id="fi1" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#6ad0ff" /><stop offset="1" stopColor="#1a8cff" /></linearGradient></defs>
      <rect width="100" height="100" fill="url(#fi1)" />
      <path d="M52 0 C44 30 40 52 50 60 L44 60 C42 75 44 88 48 100 L100 100 L100 0Z" fill="#eef3fa" />
      <path d="M52 0 C44 30 40 52 50 60 L44 60 C42 75 44 88 48 100" fill="none" stroke="#1d2a3a" strokeWidth="3" />
      <rect x="27" y="30" width="5" height="14" rx="2.5" fill="#1d2a3a" /><rect x="68" y="30" width="5" height="14" rx="2.5" fill="#1d2a3a" />
      <path d="M22 70 Q50 86 80 70" fill="none" stroke="#1d2a3a" strokeWidth="3.5" strokeLinecap="round" />
    </>
  ),
  safari: (
    <>
      <rect width="100" height="100" fill="#fff" />
      <defs><radialGradient id="sf1"><stop offset="0" stopColor="#5ec8ff" /><stop offset="1" stopColor="#0a6cff" /></radialGradient></defs>
      <circle cx="50" cy="50" r="40" fill="url(#sf1)" />
      {Array.from({ length: 36 }, (_, i) => <line key={i} x1="50" y1="12" x2="50" y2={i % 3 ? 16 : 19} stroke="#fff" strokeWidth="1" transform={`rotate(${i * 10} 50 50)`} />)}
      <g transform="rotate(45 50 50)"><path d="M50 18 L56 50 L44 50Z" fill="#ff3b30" /><path d="M50 82 L56 50 L44 50Z" fill="#f2f2f2" /></g>
    </>
  ),
  settings: (
    <>
      <defs><linearGradient id="st1" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#d9d9de" /><stop offset="1" stopColor="#8e8e95" /></linearGradient></defs>
      <rect width="100" height="100" fill="url(#st1)" />
      <g fill="#4a4a50">
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x="46" y="10" width="8" height="14" rx="2" transform={`rotate(${i * 30} 50 50)`} />)}
        <circle cx="50" cy="50" r="30" />
      </g>
      <circle cx="50" cy="50" r="22" fill="#c8c8ce" /><circle cx="50" cy="50" r="9" fill="#4a4a50" />
      {Array.from({ length: 3 }, (_, i) => <rect key={i} x="48" y="30" width="4" height="12" fill="#4a4a50" transform={`rotate(${i * 120} 50 50)`} />)}
    </>
  ),
  mail: (
    <>
      <defs><linearGradient id="ml1" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#4fc3ff" /><stop offset="1" stopColor="#0a6cff" /></linearGradient></defs>
      <rect width="100" height="100" fill="url(#ml1)" />
      <rect x="16" y="28" width="68" height="46" rx="5" fill="#fff" />
      <path d="M17 31 L50 56 L83 31" fill="none" stroke="#b9d7f5" strokeWidth="3" />
    </>
  ),
  calendar: (
    <>
      <rect width="100" height="100" fill="#fff" />
      <text x="50" y="30" textAnchor="middle" fontSize="15" fontWeight="600" fill="#ff3b30" fontFamily="Inter, sans-serif">{day.toLocaleDateString('en', { weekday: 'short' }).toUpperCase()}</text>
      <text x="50" y="80" textAnchor="middle" fontSize="50" fontWeight="300" fill="#1d1d1f" fontFamily="Inter, sans-serif">{day.getDate()}</text>
    </>
  ),
  photos: (
    <>
      <rect width="100" height="100" fill="#fff" />
      {['#ff9500', '#ffcc00', '#a5d65a', '#34c759', '#30b0c7', '#5e5ce6', '#af52de', '#ff2d55'].map((c, i) => (
        <ellipse key={c} cx="50" cy="31" rx="12" ry="19" fill={c} opacity=".85" transform={`rotate(${i * 45} 50 50)`} style={{ mixBlendMode: 'multiply' }} />
      ))}
    </>
  ),
  music: (
    <>
      <defs><linearGradient id="mu1" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ff6584" /><stop offset="1" stopColor="#fa233b" /></linearGradient></defs>
      <rect width="100" height="100" fill="url(#mu1)" />
      <path d="M40 30 L72 24 L72 66" fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" /><path d="M40 30 L40 72" stroke="#fff" strokeWidth="6" />
      <ellipse cx="33" cy="73" rx="9" ry="7" fill="#fff" /><ellipse cx="65" cy="67" rx="9" ry="7" fill="#fff" />
    </>
  ),
  notes: (
    <>
      <rect width="100" height="100" fill="#fffef8" />
      <rect width="100" height="28" fill="#ffd60a" />
      {[44, 58, 72, 86].map((y) => <line key={y} x1="0" x2="100" y1={y} y2={y} stroke="#e3e1d8" strokeWidth="1.5" />)}
      <line x1="0" x2="100" y1="28" y2="28" stroke="#d9b800" strokeWidth="1" strokeDasharray="2 2" />
    </>
  ),
  terminal: (
    <>
      <rect width="100" height="100" fill="#2b2b2e" />
      <rect x="10" y="14" width="80" height="72" rx="8" fill="#0f0f10" stroke="#555" />
      <path d="M22 36 L34 46 L22 56" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="40" y1="58" x2="56" y2="58" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  trash: (
    <>
      <rect width="100" height="100" fill="none" />
      <path d="M24 26 L76 26 L70 92 L30 92Z" fill="#e9ecf2" stroke="#b8bec9" strokeWidth="1.5" />
      {[34, 42, 50, 58, 66].map((x) => <line key={x} x1={x} y1="32" x2={x + (x - 50) * 0.12} y2="86" stroke="#c4cad4" strokeWidth="2" />)}
      <rect x="20" y="18" width="60" height="9" rx="4.5" fill="#d5dae3" stroke="#b8bec9" strokeWidth="1.2" />
    </>
  ),
  about: (
    <>
      <defs><linearGradient id="ab1" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#d9b48a" /><stop offset="1" stopColor="#a87a4c" /></linearGradient></defs>
      <rect width="100" height="100" fill="url(#ab1)" />
      <rect x="18" y="12" width="66" height="78" rx="6" fill="#f7f1e6" />
      <rect x="14" y="12" width="10" height="78" rx="3" fill="#8a5a2e" />
      <circle cx="54" cy="42" r="12" fill="#9a8f84" /><path d="M32 78 C 34 60, 74 60, 76 78Z" fill="#9a8f84" />
    </>
  ),
  projects: (
    <>
      <rect width="100" height="100" fill="none" />
      <path d="M8 28 Q8 20 16 20 L40 20 L46 27 L84 27 Q92 27 92 35 L92 78 Q92 86 84 86 L16 86 Q8 86 8 78Z" fill="#3a9bf0" />
      <path d="M8 38 Q8 32 14 32 L86 32 Q92 32 92 38 L92 78 Q92 86 84 86 L16 86 Q8 86 8 78Z" fill="#68b9fb" />
      <path d="M40 56 h20 v12 h-20z M45 56 v-4 h10 v4" fill="none" stroke="#2f7fd0" strokeWidth="3" strokeLinejoin="round" />
    </>
  ),
  certificates: (
    <>
      <rect width="100" height="100" fill="none" />
      <path d="M8 28 Q8 20 16 20 L40 20 L46 27 L84 27 Q92 27 92 35 L92 78 Q92 86 84 86 L16 86 Q8 86 8 78Z" fill="#3a9bf0" />
      <path d="M8 38 Q8 32 14 32 L86 32 Q92 32 92 38 L92 78 Q92 86 84 86 L16 86 Q8 86 8 78Z" fill="#68b9fb" />
      <circle cx="50" cy="56" r="10" fill="none" stroke="#2f7fd0" strokeWidth="3" /><path d="M44 64 L41 76 L50 71 L59 76 L56 64" fill="none" stroke="#2f7fd0" strokeWidth="3" strokeLinejoin="round" />
    </>
  ),
  assistant: (
    <>
      <rect width="100" height="100" fill="#0b0b12" />
      <defs><radialGradient id="si1" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff" stopOpacity=".9" /><stop offset=".5" stopColor="#c86dd7" /><stop offset="1" stopColor="#3023ae" stopOpacity="0" /></radialGradient></defs>
      <circle cx="50" cy="50" r="34" fill="url(#si1)" />
      <ellipse cx="42" cy="46" rx="20" ry="13" fill="#ff4f9a" opacity=".55" transform="rotate(-25 42 46)" />
      <ellipse cx="58" cy="54" rx="20" ry="12" fill="#22d3ee" opacity=".55" transform="rotate(30 58 54)" />
      <ellipse cx="50" cy="50" rx="14" ry="22" fill="#a78bfa" opacity=".5" />
    </>
  ),
  store: (
    <>
      <defs><linearGradient id="as1" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1fc8ff" /><stop offset="1" stopColor="#1474ef" /></linearGradient></defs>
      <rect width="100" height="100" fill="url(#as1)" />
      <g stroke="#fff" strokeWidth="7" strokeLinecap="round"><line x1="40" y1="24" x2="64" y2="66" /><line x1="60" y1="24" x2="36" y2="66" /><line x1="24" y1="66" x2="76" y2="66" /><line x1="30" y1="76" x2="26" y2="82" /></g>
    </>
  ),
  timeline: (
    <>
      <rect width="100" height="100" fill="#e8f3e3" />
      <path d="M0 70 L100 30 L100 52 L0 92Z" fill="#cfe6c4" /><path d="M30 0 L52 0 L70 100 L48 100Z" fill="#fff" />
      <path d="M20 82 C 40 70, 30 45, 55 40 S 78 22, 82 16" fill="none" stroke="#0a84ff" strokeWidth="5" strokeLinecap="round" />
      <circle cx="20" cy="82" r="6" fill="#34c759" stroke="#fff" strokeWidth="2" /><path d="M82 6 C 74 6, 72 16, 82 26 C 92 16, 90 6, 82 6Z" fill="#ff3b30" />
    </>
  ),
  paint: (
    <>
      <rect width="100" height="100" fill="#fff" />
      <path d="M14 70 C 30 40, 50 80, 70 44" fill="none" stroke="#ff9500" strokeWidth="9" strokeLinecap="round" />
      <path d="M18 34 C 40 20, 60 40, 84 26" fill="none" stroke="#0a84ff" strokeWidth="9" strokeLinecap="round" />
      <path d="M30 86 C 50 70, 66 84, 86 66" fill="none" stroke="#34c759" strokeWidth="9" strokeLinecap="round" />
      <circle cx="78" cy="48" r="7" fill="#ff2d55" />
    </>
  ),
  camera: (
    <>
      <rect width="100" height="100" fill="#8e0d16" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={i * 12.5} width="7" height="100" fill="#b3121f" />)}
      <rect x="22" y="30" width="56" height="40" rx="8" fill="#2b2b2e" /><circle cx="50" cy="50" r="14" fill="#111" stroke="#666" strokeWidth="3" /><circle cx="46" cy="46" r="4" fill="#4a90e2" opacity=".7" />
    </>
  ),
  guestbook: (
    <>
      <rect width="100" height="100" fill="none" />
      <path d="M14 14 L86 14 L86 66 L66 86 L14 86Z" fill="#ffe55c" /><path d="M86 66 L66 66 L66 86Z" fill="#e0c23a" />
      {[34, 46, 58].map((y) => <line key={y} x1="24" x2="74" y1={y} y2={y} stroke="#c9a92a" strokeWidth="3" strokeLinecap="round" />)}
    </>
  ),
  cards: (
    <>
      <rect width="100" height="100" fill="#0f7a3c" />
      <rect x="18" y="22" width="40" height="56" rx="5" fill="#fff" transform="rotate(-12 38 50)" />
      <rect x="42" y="22" width="40" height="56" rx="5" fill="#fff" transform="rotate(10 62 50)" />
      <text x="64" y="58" fontSize="26" textAnchor="middle" fill="#ff3b30" transform="rotate(10 62 50)">♥</text>
      <text x="34" y="44" fontSize="16" textAnchor="middle" fill="#111" transform="rotate(-12 38 50)">♠</text>
    </>
  ),
  snakes: (
    <>
      <defs><linearGradient id="sn1" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffd60a" /><stop offset="1" stopColor="#ff9500" /></linearGradient></defs>
      <rect width="100" height="100" fill="url(#sn1)" />
      <rect x="24" y="24" width="52" height="52" rx="10" fill="#fff" transform="rotate(12 50 50)" />
      {[[38, 38], [62, 38], [50, 50], [38, 62], [62, 62]].map(([x, y]) => <circle key={x + '' + y} cx={x} cy={y} r="5" fill="#1d1d1f" transform="rotate(12 50 50)" />)}
    </>
  ),
  activity: (
    <>
      <rect width="100" height="100" fill="#1c1c1e" />
      <rect x="10" y="14" width="80" height="72" rx="6" fill="#000" stroke="#3a3a3c" />
      <path d="M14 62 L28 62 L34 40 L42 74 L50 30 L58 66 L64 52 L86 52" fill="none" stroke="#34c759" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
    </>
  ),
  resume: (
    <>
      <rect width="100" height="100" fill="none" />
      <path d="M22 8 L66 8 L82 24 L82 92 L22 92Z" fill="#fff" stroke="#c7c7cc" strokeWidth="1.5" /><path d="M66 8 L66 24 L82 24Z" fill="#e5e5ea" />
      {[36, 46, 56, 66, 76].map((y, i) => <line key={y} x1="32" x2={i % 2 ? 62 : 72} y1={y} y2={y} stroke="#c7c7cc" strokeWidth="3" strokeLinecap="round" />)}
      <rect x="30" y="18" width="22" height="8" rx="2" fill="#ff3b30" /><text x="41" y="24.5" fontSize="6.5" fill="#fff" textAnchor="middle" fontWeight="700" fontFamily="Inter, sans-serif">PDF</text>
    </>
  ),
}

// Icons supplied as images.
const IMAGES = { store: '/icons/store.png' }

const BARE = new Set(['trash', 'projects', 'certificates', 'guestbook', 'resume'])

export default function AppIcon({ id, size = 52 }) {
  const app = APPS[id]
  if (!app) return null
  const r = size * 0.225
  if (IMAGES[id])
    return (
      <div className="app-icon bs img" style={{ width: size, height: size, borderRadius: r }}>
        <img src={IMAGES[id]} alt="" width={size} height={size} draggable="false" style={{ display: 'block', width: '100%', height: '100%', borderRadius: r }} />
      </div>
    )
  const art = ICONS[id]
  if (art)
    return (
      <div className={'app-icon bs' + (BARE.has(id) ? ' bare' : '')} style={{ width: size, height: size, borderRadius: BARE.has(id) ? 0 : r }}>
        <svg viewBox="0 0 100 100" width={size} height={size}>{art}</svg>
      </div>
    )
  const Icon = app.icon
  return (
    <div
      className="app-icon bs"
      style={{ width: size, height: size, borderRadius: r, background: `linear-gradient(170deg, ${app.grad[0]}, ${app.grad[1]})`, color: app.fg || '#fff' }}
    >
      <Icon size={size * 0.5} strokeWidth={1.9} style={{ filter: 'drop-shadow(0 1px 1.5px rgba(0,0,0,.25))' }} />
    </div>
  )
}
