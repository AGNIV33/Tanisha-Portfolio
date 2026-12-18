import { APPS } from '../apps/registry'

export const voiceSupported = () => !!(window.SpeechRecognition || window.webkitSpeechRecognition)

// Listen once and return the heard phrase
export function listenOnce() {
  return new Promise((resolve, reject) => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return reject(new Error('unsupported'))
    const r = new SR()
    r.lang = 'en-US'
    r.interimResults = false
    r.maxAlternatives = 1
    r.onresult = (e) => resolve(e.results[0][0].transcript.toLowerCase())
    r.onerror = (e) => reject(e)
    r.onnomatch = () => reject(new Error('nomatch'))
    r.start()
  })
}

// Turn a phrase into an action the shell understands
export function parseCommand(text) {
  const t = text.toLowerCase().replace(/[.,!?]/g, '').trim()
  if (/recruiter|resume|\bcv\b/.test(t)) return { type: 'recruiter' }
  if (/dark mode/.test(t)) return { type: 'setting', patch: { theme: 'dark' } }
  if (/light mode/.test(t)) return { type: 'setting', patch: { theme: 'light' } }
  if (/^(play|start) (music|song)|play some music/.test(t)) return { type: 'music', action: 'play' }
  if (/(pause|stop) (music|song)/.test(t)) return { type: 'music', action: 'pause' }
  if (/next song/.test(t)) return { type: 'music', action: 'next' }
  if (/close (all|everything)/.test(t)) return { type: 'closeAll' }
  if (/^mute/.test(t)) return { type: 'setting', patch: { muted: true } }
  if (/^unmute/.test(t)) return { type: 'setting', patch: { muted: false } }
  if (/screen ?saver/.test(t)) return { type: 'screensaver' }
  const m = t.match(/(?:open|launch|show|start|go to)\s+(?:the\s+|my\s+)?(.+)/)
  const target = (m ? m[1] : t).replace(/\b(app|application|window|please)\b/g, '').trim()
  const close = /^(close|quit)\s+(.+)/.exec(t)
  const find = (q) => {
    let best = null
    for (const [id, a] of Object.entries(APPS)) {
      for (const w of [a.title.toLowerCase(), ...(a.words || [])]) {
        if (q === w || q.includes(w) || (w.includes(q) && q.length > 2)) {
          if (!best || w.length > best.len) best = { id, len: w.length }
        }
      }
    }
    return best?.id
  }
  if (close) {
    const id = find(close[2].trim())
    if (id) return { type: 'close', app: id }
  }
  const id = find(target)
  if (id) return { type: 'open', app: id }
  return null
}
