// "Hey Siri" wake word, using the browser's own speech recognition.
// Honest limits: it only works where the Web Speech API can listen continuously (Chrome and Edge
// on desktop and Android, desktop Safari mostly). Firefox has no speech recognition, and iPhone
// Safari stops listening on its own, so there it's off and the visitor taps the orb instead.
// It only runs after the visitor turns it on (that click asks for mic permission), it pauses while
// the tab is hidden or the orb is talking, and nothing it hears is kept.
const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null
const isIOS = typeof navigator !== 'undefined' && (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))
const isAndroid = typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent)
export const wakeSupported = () => !!SR && !isIOS && (!/Mobi/i.test(navigator.userAgent) || isAndroid)

const WAKE = /\b(siri|seri|sirri|siree|ciri)\b/i

export function startWake(onWake) {
  if (!wakeSupported()) return () => {}
  let stopped = false
  let rec = null
  let restartTimer = 0
  let fails = 0
  const begin = () => {
    if (stopped || document.hidden) return
    rec = new SR()
    rec.lang = 'en-IN'
    rec.continuous = true
    rec.interimResults = true
    rec.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript
        if (/siri/i.test(t) || (e.results[i].isFinal && WAKE.test(t))) {
          fails = 0
          stop()
          onWake()
          return
        }
      }
    }
    rec.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { stopped = true; onWake.denied?.() } else fails++ }
    rec.onend = () => { if (!stopped) restartTimer = setTimeout(begin, Math.min(10000, 300 + fails * 1500)) }
    try { rec.start() } catch { /* already started */ }
  }
  const onVis = () => { if (document.hidden) { try { rec?.abort() } catch { /* ignore */ } } else if (!stopped) { clearTimeout(restartTimer); begin() } }
  function stop() {
    stopped = true
    clearTimeout(restartTimer)
    document.removeEventListener('visibilitychange', onVis)
    try { rec?.abort() } catch { /* ignore */ }
  }
  document.addEventListener('visibilitychange', onVis)
  begin()
  return stop
}
