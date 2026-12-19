import { lazy } from 'react'
import {
  User, FolderOpen, Compass, Settings, NotebookPen, Mail, CalendarDays, Route, Images, Music, Palette, Camera,
  ShoppingBag, Activity, Sparkles, Spade, Dice5, StickyNote, SquareTerminal, Trash2, Award, Briefcase, FileText,
} from 'lucide-react'

// Each app: title, icon, gradient, lazy component, default window size, words for voice/spotlight.
export const APPS = {
  about: { title: 'About Me', icon: User, grad: ['#ff9a8b', '#ff6a88'], load: () => import('./About'), size: [640, 560], words: ['about', 'me', 'profile', 'who'] },
  finder: { title: 'Finder', icon: FolderOpen, grad: ['#5ac8fa', '#007aff'], load: () => import('./Finder'), size: [820, 520], words: ['finder', 'files', 'folder'] },
  projects: { title: 'Projects', icon: Briefcase, grad: ['#a18cd1', '#6c5ce7'], alias: { app: 'finder', props: { path: 'Projects' } }, words: ['projects', 'work', 'portfolio'] },
  safari: { title: 'Safari', icon: Compass, grad: ['#4facfe', '#0061ff'], load: () => import('./Safari'), size: [980, 640], words: ['safari', 'browser', 'internet', 'web'] },
  assistant: { title: 'Ask Tanisha AI', icon: Sparkles, grad: ['#f093fb', '#7b5cff'], load: () => import('./Assistant'), size: [460, 600], words: ['assistant', 'ai', 'chat', 'ask'] },
  mail: { title: 'Mail', icon: Mail, grad: ['#56ccf2', '#2f80ed'], load: () => import('./MailApp'), size: [900, 580], words: ['mail', 'email', 'contact', 'message'] },
  calendar: { title: 'Calendar', icon: CalendarDays, grad: ['#ffffff', '#e9e9ee'], fg: '#ff3b30', load: () => import('./CalendarApp'), size: [820, 580], words: ['calendar', 'schedule', 'availability', 'hire'] },
  timeline: { title: 'Timeline', icon: Route, grad: ['#43e97b', '#14a085'], load: () => import('./Timeline'), size: [700, 620], words: ['timeline', 'journey', 'experience', 'education', 'history'] },
  notes: { title: 'Notes', icon: NotebookPen, grad: ['#ffe259', '#ffa751'], load: () => import('./Notes'), size: [820, 560], words: ['notes', 'blog', 'posts', 'writing'] },
  photos: { title: 'Photos', icon: Images, grad: ['#fbc2eb', '#f6416c'], load: () => import('./Photos'), size: [880, 600], words: ['photos', 'photography', 'gallery', 'pictures', 'slideshow'] },
  music: { title: 'Music', icon: Music, grad: ['#fc5c7d', '#fa233b'], load: () => import('./MusicApp'), size: [760, 520], words: ['music', 'songs', 'player'] },
  store: { title: 'App Store', icon: ShoppingBag, grad: ['#36d1dc', '#1a73e8'], load: () => import('./Store'), size: [900, 620], words: ['store', 'app store', 'install'] },
  certificates: { title: 'Certificates', icon: Award, grad: ['#f6d365', '#fda085'], alias: { app: 'finder', props: { path: 'Certificates' } }, words: ['certificates', 'badges', 'certifications'] },
  paint: { title: 'Paint', icon: Palette, grad: ['#ff9966', '#ff5e62'], load: () => import('./Paint'), size: [860, 600], words: ['paint', 'draw', 'drawing', 'sketch'] },
  camera: { title: 'Photo Booth', icon: Camera, grad: ['#434343', '#1c1c1e'], load: () => import('./CameraApp'), size: [720, 600], words: ['camera', 'selfie', 'photo booth'] },
  guestbook: { title: 'Guestbook', icon: StickyNote, grad: ['#fff59d', '#fbc02d'], fg: '#7a5b00', load: () => import('./Guestbook'), size: [820, 580], words: ['guestbook', 'sticky', 'stickies', 'notes wall'] },
  cards: { title: 'Memory Cards', icon: Spade, grad: ['#2ecc71', '#0b7a3e'], load: () => import('./CardsGame'), size: [640, 620], words: ['cards', 'card game', 'memory'] },
  snakes: { title: 'Snakes & Ladders', icon: Dice5, grad: ['#f7971e', '#ffd200'], load: () => import('./SnakesLadders'), size: [820, 640], words: ['snakes', 'ladders', 'snake and ladder', 'dice', 'game'] },
  activity: { title: 'Activity Monitor', icon: Activity, grad: ['#2b2b2b', '#111'], fg: '#34c759', load: () => import('./ActivityMonitor'), size: [780, 520], words: ['task manager', 'activity', 'processes', 'system info'] },
  settings: { title: 'System Settings', icon: Settings, grad: ['#bdc3c7', '#6c7a89'], load: () => import('./SettingsApp'), size: [800, 560], words: ['settings', 'preferences', 'wallpaper'] },
  terminal: { title: 'Terminal', icon: SquareTerminal, grad: ['#3a3a3c', '#000'], load: () => import('./TerminalApp'), size: [680, 440], words: ['terminal', 'console', 'shell'] },
  trash: { title: 'Bin', icon: Trash2, grad: ['#d7dde8', '#8e9eab'], load: () => import('./TrashApp'), size: [700, 460], words: ['trash', 'bin', 'recycle', 'failed'] },
  youtube: { title: 'YouTube', icon: Music, grad: ['#ff4e45', '#d40000'], alias: { app: 'safari', props: { url: 'https://www.youtube.com' } }, words: ['youtube', 'yt', 'videos'] },
  spotify: { title: 'Spotify', icon: Music, grad: ['#1ed760', '#0b7a35'], alias: { app: 'safari', props: { url: 'https://open.spotify.com' } }, words: ['spotify', 'songs', 'playlist'] },
  resume: { title: 'Resume', icon: FileText, grad: ['#e0e0e0', '#9e9e9e'], special: 'recruiter', words: ['resume', 'cv', 'recruiter'] },
}

const lazyCache = {}
export function getComponent(id) {
  const app = APPS[id]
  if (!app?.load) return null
  // retry once if the chunk fails to load (flaky phone network, or a stale cache after a new deploy)
  return (lazyCache[id] ||= lazy(() => app.load().catch(() => new Promise((r) => setTimeout(r, 600)).then(() => app.load()))))
}

export const DOCK_APPS = ['finder', 'about', 'projects', 'safari', 'assistant', 'mail', 'calendar', 'photos', 'music', 'youtube', 'spotify', 'store', 'notes', 'settings']
export const DESKTOP_ICONS = ['resume', 'projects', 'certificates', 'timeline', 'guestbook', 'trash']
