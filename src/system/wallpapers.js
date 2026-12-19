// Original, code-generated wallpapers (no image files, tiny and fast).
export const WALLPAPERS = [
  // Photos: free to use (Wikimedia Commons, licences in the credits list below).
  { id: 'sierra-sunset', noTint: true, name: 'Mountain Sunset', img: '/wallpapers/sierra-sunset.webp', thumb: '/wallpapers/sierra-sunset-thumb.webp' },
  { id: 'golden-gate', name: 'Golden Gate', img: '/wallpapers/golden-gate.webp', thumb: '/wallpapers/golden-gate-thumb.webp', credit: 'Brocken Inaglory · CC BY-SA 3.0' },
  { id: 'yosemite', name: 'Yosemite Valley', img: '/wallpapers/yosemite.webp', thumb: '/wallpapers/yosemite-thumb.webp', credit: 'David Iliff (Diliff) · CC BY-SA 3.0' },
  { id: 'half-dome', name: 'Half Dome', img: '/wallpapers/half-dome.webp', thumb: '/wallpapers/half-dome-thumb.webp', credit: 'David Iliff (Diliff) · CC BY-SA 3.0' },
  { id: 'big-sur', name: 'Big Sur', img: '/wallpapers/big-sur.webp', thumb: '/wallpapers/big-sur-thumb.webp', credit: 'David Iliff (Diliff) · CC BY-SA 3.0' },
  { id: 'moraine-lake', name: 'Moraine Lake', img: '/wallpapers/moraine-lake.webp', thumb: '/wallpapers/moraine-lake-thumb.webp', credit: 'Gorgo · Public domain' },
  { id: 'himalaya', name: 'Himalaya', img: '/wallpapers/himalaya.webp', thumb: '/wallpapers/himalaya-thumb.webp', credit: 'Vyacheslav Argenberg · CC BY 4.0' },
  { id: 'sunset', name: 'Bay Sunset', css: 'radial-gradient(120% 80% at 50% 110%, #ffb36b 0%, #ff6f61 28%, #b23a7a 55%, #3b1d60 80%, #120c2b 100%)' },
  { id: 'aurora', name: 'Aurora', css: 'radial-gradient(60% 50% at 20% 30%, #3fe0c5aa, transparent), radial-gradient(50% 60% at 80% 20%, #7b5cffaa, transparent), radial-gradient(70% 70% at 60% 90%, #ff5fa2aa, transparent), #0b1026' },
  { id: 'ocean', name: 'Deep Ocean', css: 'linear-gradient(160deg, #0f2027, #203a43 45%, #2c5364)' },
  { id: 'peach', name: 'Peach', css: 'linear-gradient(135deg, #ffecd2, #fcb69f 50%, #ff9a9e)' },
  { id: 'lavender', name: 'Lavender Fields', css: 'linear-gradient(160deg, #e0c3fc, #8ec5fc)' },
  { id: 'forest', name: 'Forest', css: 'linear-gradient(160deg, #134e5e, #71b280)' },
  { id: 'midnight', name: 'Midnight', css: 'radial-gradient(80% 60% at 50% 0%, #1f2a68, #05060f 70%)' },
  { id: 'candy', name: 'Candy', css: 'conic-gradient(from 200deg at 60% 40%, #ff7eb3, #ff758c, #ffb199, #a18cd1, #ff7eb3)' },
]

// Auto wallpaper: mountains that follow the visitor's clock. Mountain Sunset stays the main look.
//   morning 05:00–16:30 → Moraine Lake (bright mountain lake)
//   evening 16:30–19:30 → Mountain Sunset
//   night   19:30–05:00 → Mountain Sunset after dark (dimmed, bluer, with stars)
export function timeOfDay(date = new Date()) {
  const h = date.getHours() + date.getMinutes() / 60
  if (h >= 5 && h < 16.5) return 'morning'
  if (h >= 16.5 && h < 19.5) return 'evening'
  return 'night'
}
export const AUTO_WP = { morning: 'moraine-lake', evening: 'sierra-sunset', night: 'sierra-sunset' }
export const TIME_LABEL = { morning: 'Morning', evening: 'Evening', night: 'Night' }

// Live wallpaper phases by hour
export function livePhase(date = new Date()) {
  const h = date.getHours() + date.getMinutes() / 60
  if (h >= 5 && h < 8) return 'dawn'
  if (h >= 8 && h < 17) return 'day'
  if (h >= 17 && h < 19.5) return 'dusk'
  return 'night'
}

export const LIVE = {
  dawn: { sky: 'linear-gradient(180deg, #3a4a7a 0%, #b56a80 42%, #ffb089 70%, #ffe0b0 100%)', sun: '#ffd9a0', sunY: 56, hills: ['#5a4670', '#3b2c52'], sea: ['#e7a38e', '#4a3c66'], bridge: '#e0562f', rock: ['#2a1f28', '#4d3a3c'] },
  day: { sky: 'linear-gradient(180deg, #2f80ed 0%, #6ec1f5 55%, #cdeeff 100%)', sun: '#fff6c9', sunY: 18, hills: ['#4b8a7a', '#2e6256'], sea: ['#7cc7e8', '#1d5f88'], bridge: '#d9482b', rock: ['#3a302c', '#6a5a4e'] },
  dusk: { sky: 'linear-gradient(180deg, #4a5a86 0%, #b9778c 30%, #f0997a 55%, #ffc27a 78%, #ffe2a6 100%)', sun: '#ffcf8a', sunY: 56, hills: ['#7d5a73', '#4a3350'], sea: ['#f3b28a', '#4b3a63'], bridge: '#e5532a', rock: ['#241a22', '#5a3f3c'] },
  night: { sky: 'linear-gradient(180deg, #02030a 0%, #0b1230 55%, #28306a 100%)', sun: '#f4f1de', sunY: 16, hills: ['#141a38', '#0a0d20'], sea: ['#1c2650', '#070a1c'], bridge: '#5a2a30', rock: ['#0b0a12', '#241f2c'] },
}
