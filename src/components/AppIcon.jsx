import { APPS } from '../apps/registry'

// Big Sur-style icons drawn in SVG (original artwork, inspired by the macOS look).
const day = new Date()
const ICONS = {
  finder: (
    <>
      <defs>
        <linearGradient id="fiL" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#58c8fb" /><stop offset="1" stopColor="#1b86f5" /></linearGradient>
        <linearGradient id="fiR" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#c9efff" /><stop offset="1" stopColor="#6fc3f7" /></linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#fiR)" />
      <path d="M0 0 H55 C50 22 46 40 52 56 C46 62 44 70 46 80 C47 88 50 94 54 100 H0Z" fill="url(#fiL)" />
      <path d="M55 0 C50 22 46 40 52 56 C46 62 44 70 46 80 C47 88 50 94 54 100" fill="none" stroke="#0e2a47" strokeWidth="2.6" strokeLinecap="round" />
      <rect x="27" y="27" width="5.5" height="15" rx="2.75" fill="#0e2a47" /><rect x="66" y="27" width="5.5" height="15" rx="2.75" fill="#0e2a47" />
      <path d="M52 56 C 56 62 60 64 62 62" fill="none" stroke="#0e2a47" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M20 68 Q50 90 80 68" fill="none" stroke="#0e2a47" strokeWidth="3.4" strokeLinecap="round" />
    </>
  ),
  safari: (
    <>
      <defs>
        <linearGradient id="sfBg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#dfe6ee" /></linearGradient>
        <linearGradient id="sfC" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1fb4ff" /><stop offset="1" stopColor="#0652dd" /></linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#sfBg)" />
      <circle cx="50" cy="50" r="40" fill="#fff" stroke="#c9d3df" strokeWidth="1.5" />
      <circle cx="50" cy="50" r="36.5" fill="url(#sfC)" />
      {Array.from({ length: 60 }, (_, i) => <line key={i} x1="50" y1="15" x2="50" y2={i % 5 ? 17.5 : 20.5} stroke="#fff" strokeWidth={i % 5 ? 0.7 : 1.4} transform={`rotate(${i * 6} 50 50)`} />)}
      <g transform="rotate(45 50 50)"><path d="M50 22 L57 50 L43 50Z" fill="#ff3b30" /><path d="M50 78 L57 50 L43 50Z" fill="#f4f4f6" /></g>
      <circle cx="50" cy="50" r="2.5" fill="#fff" />
    </>
  ),
  settings: (
    <>
      <defs>
        <linearGradient id="stBg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#eceef2" /><stop offset="1" stopColor="#a6abb4" /></linearGradient>
        <linearGradient id="stG" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7f848d" /><stop offset="1" stopColor="#4b4f57" /></linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#stBg)" />
      <g fill="url(#stG)">
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x="45.5" y="9" width="9" height="15" rx="2.5" transform={`rotate(${i * 30} 50 50)`} />)}
        <circle cx="50" cy="50" r="31" />
      </g>
      <circle cx="50" cy="50" r="22.5" fill="#d4d7dd" /><circle cx="50" cy="50" r="10" fill="#5a5e66" />
      <circle cx="50" cy="50" r="22.5" fill="none" stroke="#b6bac2" strokeWidth="1.5" />
    </>
  ),
  mail: (
    <>
      <defs>
        <linearGradient id="mlBg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#5dc8ff" /><stop offset="1" stopColor="#0a63f0" /></linearGradient>
        <linearGradient id="mlFl" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#dbe7f5" /></linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#mlBg)" />
      <rect x="14" y="26" width="72" height="50" rx="6" fill="#fff" />
      <path d="M14 32 Q14 26 20 26 H80 Q86 26 86 32 L50 58Z" fill="url(#mlFl)" stroke="#c5d6ea" strokeWidth="1" />
      <path d="M14 74 L40 52 M86 74 L60 52" stroke="#d3deec" strokeWidth="1.6" />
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
      <defs><linearGradient id="muBg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ff6b81" /><stop offset="1" stopColor="#f3162d" /></linearGradient></defs>
      <rect width="100" height="100" fill="url(#muBg)" />
      <path d="M38 28 L72 20 V64" fill="none" stroke="#fff" strokeWidth="2" />
      <path d="M38 28 L72 20 V34 L38 42Z" fill="#fff" />
      <rect x="35" y="28" width="5.5" height="42" fill="#fff" /><rect x="69" y="20" width="5.5" height="42" fill="#fff" />
      <ellipse cx="30" cy="71" rx="11.5" ry="9" fill="#fff" /><ellipse cx="64" cy="63" rx="11.5" ry="9" fill="#fff" />
    </>
  ),
  notes: (
    <>
      <defs><linearGradient id="ntHd" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffe45c" /><stop offset="1" stopColor="#ffcc00" /></linearGradient></defs>
      <rect width="100" height="100" fill="#fffefa" />
      <rect width="100" height="24" fill="url(#ntHd)" />
      <line x1="0" x2="100" y1="24" y2="24" stroke="#e0b400" strokeWidth="1" />
      {[40, 54, 68, 82].map((y) => <line key={y} x1="8" x2="92" y1={y} y2={y} stroke="#e4e2da" strokeWidth="1.6" />)}
      <rect x="14" y="10" width="40" height="5" rx="2.5" fill="#a67f00" opacity=".55" />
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
      <defs><linearGradient id="abBg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f1ddb8" /><stop offset="1" stopColor="#c99a5b" /></linearGradient></defs>
      <rect width="100" height="100" fill="url(#abBg)" />
      <rect x="22" y="10" width="64" height="80" rx="5" fill="#fbf7ee" />
      <rect x="14" y="10" width="12" height="80" rx="3" fill="#a8764a" />
      {[26, 42, 58, 74].map((y) => <rect key={y} x="10" y={y} width="10" height="7" rx="2" fill="#f2c55c" />)}
      <circle cx="56" cy="40" r="12" fill="#a39b92" /><path d="M34 80 C 36 60, 76 60, 78 80Z" fill="#a39b92" />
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
  youtube: (
    <>
      <defs>
        <linearGradient id="ytBg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#ececf0" /></linearGradient>
        <linearGradient id="ytR" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ff4b3e" /><stop offset="1" stopColor="#e00000" /></linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#ytBg)" />
      <rect x="16" y="28" width="68" height="46" rx="14" fill="url(#ytR)" />
      <path d="M43 40 L61 51 L43 62Z" fill="#fff" />
    </>
  ),
  spotify: (
    <>
      <defs>
        <linearGradient id="spBg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#2a2a2a" /><stop offset="1" stopColor="#0d0d0d" /></linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#spBg)" />
      <circle cx="50" cy="50" r="31" fill="#1ed760" />
      <g fill="none" stroke="#0d0d0d" strokeLinecap="round">
        <path d="M33 41 C45 37 58 38 69 44" strokeWidth="5.5" />
        <path d="M35 51 C45 48 56 49 65 54" strokeWidth="4.6" />
        <path d="M37 60 C45 58 53 59 61 63" strokeWidth="3.8" />
      </g>
    </>
  ),
}

// Icons supplied as images.
const WS = '/icons/whitesur/' // WhiteSur icon theme (GPL-3.0), see public/icons/whitesur/README.txt
const IMAGES = {
  store: '/icons/store.png',
  finder: WS + 'finder.svg', safari: WS + 'safari.svg', settings: WS + 'settings.svg', music: WS + 'music.svg', photos: WS + 'photos.svg',
  terminal: WS + 'terminal.svg', camera: WS + 'camera.svg', paint: WS + 'paint.svg', activity: WS + 'activity.svg', trash: WS + 'trash.svg',
}
const SQUARE = new Set(Object.keys(IMAGES).filter((k) => k !== 'store')) // WhiteSur art carries its own shape and shadow

const BARE = new Set(['trash', 'projects', 'certificates', 'guestbook', 'resume'])

export default function AppIcon({ id, size = 52 }) {
  const app = APPS[id]
  if (!app) return null
  const r = size * 0.225
  if (IMAGES[id])
    return (
      <div className={'app-icon bs img' + (SQUARE.has(id) ? ' bare' : '')} style={{ width: size, height: size, borderRadius: SQUARE.has(id) ? 0 : r }}>
        <img src={IMAGES[id]} alt="" width={size} height={size} draggable="false" style={{ display: 'block', width: '100%', height: '100%', borderRadius: SQUARE.has(id) ? 0 : r, transform: SQUARE.has(id) ? 'scale(1.1)' : undefined }} />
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
