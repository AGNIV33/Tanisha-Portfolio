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
  let blocked = 0
  let paused = false
  const resume = () => { if (!stopped) { paused = false; begin() } }
  const begin = () => {
    if (stopped || paused || document.hidden) return
    try { rec?.abort() } catch { /* ignore */ }
    rec = new SR()
    rec.lang = 'en-IN'
    rec.continuous = true
    rec.interimResults = true
    rec.onstart = () => { blocked = 0 }
    rec.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript
        if (/siri/i.test(t) || (e.results[i].isFinal && WAKE.test(t))) {
          fails = 0
          blocked = 0
          stop()
          onWake()
          return
        }
      }
    }
    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        // Some browsers (Chrome on Android) only start listening after a tap: wait for the next one.
        // A second refusal right after a tap means the mic is blocked: turn "Hey Siri" off.
        blocked++
        paused = true
        if (blocked >= 2) { stop(); onWake.denied?.(); return }
        window.addEventListener('pointerdown', resume, { once: true, capture: true })
      } else if (e.error !== 'no-speech' && e.error !== 'aborted') fails++
    }
    rec.onend = () => { if (!stopped && !paused) restartTimer = setTimeout(begin, Math.min(8000, 250 + fails * 1000)) }
    try { rec.start() } catch { /* already started */ }
  }
  const onVis = () => { if (document.hidden) { try { rec?.abort() } catch { /* ignore */ } } else if (!stopped) { clearTimeout(restartTimer); begin() } }
  function stop() {
    stopped = true
    clearTimeout(restartTimer)
    document.removeEventListener('visibilitychange', onVis)
    window.removeEventListener('pointerdown', resume, { capture: true })
    try { rec?.abort() } catch { /* ignore */ }
  }
  document.addEventListener('visibilitychange', onVis)
  begin()
  return stop
}

// Is "Hey Siri" on? The visitor's own pick wins; until they pick, it's on once they allowed the mic
// on the welcome screen (and only where the browser can listen for it).
export function heySiriOn(settings) {
  if (!wakeSupported()) return false
  const pref = settings?.heySiri
  if (pref === true || pref === false) return pref
  try { return localStorage.getItem('tos.gate.v1') === 'granted' } catch { return false }
}
