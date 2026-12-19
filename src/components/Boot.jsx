import { useEffect, useState } from 'react'
import { Mic, Power, Volume2 } from 'lucide-react'
import { audioUnlocked, getAudioContext, onAudioUnlocked, soundEffectsOn, sounds } from '../system/sounds'
import Lock from './Lock'

const GREETINGS = ['hello', 'bonjour', 'Welcome to my portfolio']

// One continuous hand-drawn stroke spelling "hello" (original path, drawn like handwriting)
const HELLO_PATH =
  'M40 150 C 62 128, 96 70, 96 40 C 96 16, 72 18, 68 46 C 63 80, 62 122, 60 162 ' +
  'C 68 124, 90 104, 106 110 C 121 116, 114 146, 118 160 C 128 160, 150 148, 166 134 ' +
  'C 180 122, 172 102, 156 108 C 138 116, 140 152, 158 160 C 174 166, 196 152, 210 136 ' +
  'C 230 110, 252 70, 248 40 C 245 15, 224 20, 224 52 C 224 92, 228 140, 240 158 C 248 168, 266 160, 280 140 ' +
  'C 300 110, 320 70, 316 40 C 313 15, 292 20, 292 52 C 292 92, 296 140, 308 158 C 316 168, 334 160, 346 140 ' +
  'C 352 124, 368 106, 388 110 C 412 115, 410 160, 384 162 C 360 164, 356 128, 376 113 C 392 102, 414 110, 440 100'

// Welcome gate, shown once per visitor before the boot animation: one tap turns on sound (browsers
// only allow audio after a tap) and asks for the microphone for the voice assistant. The mic is
// optional; without it everything works and the assistant is text only. The choice is remembered,
// and a visitor whose browser already allowed or blocked the mic doesn't see the gate at all.
const GATE_KEY = 'tos.gate.v1'
const forceGate = () => new URLSearchParams(location.search).has('gate') // ?gate shows it again (for testing)
const gateDone = () => { try { return !!localStorage.getItem(GATE_KEY) } catch { return true } }
const remember = (v) => { try { localStorage.setItem(GATE_KEY, v) } catch { /* private mode */ } }

function Logo({ size = 80 }) {
  return <img src="/logo.png" alt="" className="boot-mark" style={{ height: size }} draggable="false" />
}

export default function Boot({ quick, startOff, visitors, onDone }) {
  const [stage, setStage] = useState(startOff ? 'power' : (forceGate() || (!quick && !gateDone())) && navigator.mediaDevices?.getUserMedia ? 'gate' : 'loading')
  const [progress, setProgress] = useState(0)
  const [word, setWord] = useState(0)

  const [startedFromOff, setStartedFromOff] = useState(false)
  const powerOn = () => {
    if (stage !== 'power') return
    onAudioUnlocked(() => sounds.startup()) // the click itself unlocks audio; the chime follows a moment later
    setStartedFromOff(true)
    setStage('loading')
  }

  useEffect(() => {
    const onKey = () => powerOn()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // Mic already allowed or blocked in this browser: nothing to ask, skip the gate.
  useEffect(() => {
    if (stage !== 'gate' || forceGate()) return
    navigator.permissions?.query({ name: 'microphone' }).then((st) => {
      if (st.state !== 'prompt') { remember(st.state); setStage((x) => (x === 'gate' ? 'loading' : x)) }
    }).catch(() => { /* Firefox can't tell: keep the gate */ })
  }, [stage])

  function allow(withMic) {
    getAudioContext()?.resume?.().catch?.(() => {}) // the tap itself unlocks sound
    if (withMic) {
      // Ask right inside the tap (iPhone Safari needs that), then let go of the mic at once:
      // nothing is listened to or recorded until the visitor talks to Siri.
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then((st) => { st.getTracks().forEach((t) => t.stop()); remember('granted') })
        .catch(() => remember('denied'))
    } else remember('skipped')
    setStage('loading')
  }

  useEffect(() => {
    if (stage !== 'loading') return
    let p = 0
    const t = setInterval(() => {
      p += Math.random() * (quick ? 22 : 9)
      setProgress(Math.min(100, p))
      if (p >= 100) {
        clearInterval(t)
        setTimeout(() => setStage(quick || startedFromOff ? 'login' : 'hello'), 350)
      }
    }, 90)
    return () => clearInterval(t)
  }, [stage, quick])

  useEffect(() => {
    if (stage !== 'hello') return
    if (word >= GREETINGS.length) {
      setStage('login')
      return
    }
    const t = setTimeout(() => setWord((w) => w + 1), word === 0 ? 3900 : word === GREETINGS.length - 1 ? 2900 : 2300)
    return () => clearTimeout(t)
  }, [stage, word])

  // Welcome chime: plays right away if the browser allows sound, otherwise on the visitor's first
  // click, tap or key press (browsers block audio until then). A small hint invites that tap.
  const [needTap, setNeedTap] = useState(() => {
    getAudioContext() // create it now, so a browser that already allows sound starts it at once
    return !audioUnlocked()
  })
  useEffect(() => {
    if (quick || startOff) return
    return onAudioUnlocked(() => {
      setNeedTap(false)
      sounds.startup()
    })
  }, [quick, startOff])
  const tapHint =
    !quick && !startOff && needTap && soundEffectsOn() && (stage === 'loading' || stage === 'hello') ? (
      <div className="boot-sound-hint">
        <Volume2 size={15} /> Tap anywhere for sound
      </div>
    ) : null

  if (stage === 'gate')
    return (
      <div className="boot boot-gate">
        <div className="gate-card" role="dialog" aria-labelledby="gate-title">
          <div className="gate-icons"><span><Volume2 size={22} /></span><span><Mic size={22} /></span></div>
          <h2 id="gate-title">Sound on?</h2>
          <p>Allow sound and the microphone to talk to Siri, Tanisha's voice assistant. The mic is only used while you talk to her, and nothing is recorded.</p>
          <button className="gate-main" onClick={() => allow(true)} autoFocus>Allow sound &amp; mic</button>
          <button className="gate-alt" onClick={() => allow(false)}>Sound only (not now for the mic)</button>
        </div>
      </div>
    )

  if (stage === 'power')
    return (
      <div className="boot boot-power" onClick={powerOn}>
        <button className="power-btn" aria-label="Power on">
          <Power size={34} />
        </button>
        <p>Click anywhere to power on</p>
      </div>
    )

  if (stage === 'loading')
    return (
      <div className="boot boot-loading">
        <Logo />
        <div className="boot-bar">
          <div style={{ width: progress + '%' }} />
        </div>
        {tapHint}
      </div>
    )

  if (stage === 'hello')
    return (
      <div className="boot boot-hello">
        {word === 0 ? (
          <svg key="hello" viewBox="0 0 480 200" className="hello-svg">
            <defs>
              <linearGradient id="hg" x1="0" x2="1">
                <stop offset="0" stopColor="#5ac8fa" />
                <stop offset="0.35" stopColor="#af52de" />
                <stop offset="0.65" stopColor="#ff2d55" />
                <stop offset="1" stopColor="#ff9500" />
              </linearGradient>
              <filter id="hglow"><feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            </defs>
            <path d={HELLO_PATH} pathLength="1" className="hello-path" filter="url(#hglow)" />
          </svg>
        ) : (
          <svg key={word} viewBox={word === GREETINGS.length - 1 ? '0 80 800 160' : '130 40 540 220'} className={'hello-svg word' + (word === GREETINGS.length - 1 ? ' long' : '')}>
            <defs>
              <linearGradient id="hg2" x1="0" x2="1">
                <stop offset="0" stopColor="#5ac8fa" />
                <stop offset="0.35" stopColor="#af52de" />
                <stop offset="0.65" stopColor="#ff2d55" />
                <stop offset="1" stopColor="#ff9500" />
              </linearGradient>
            </defs>
            <text x="400" y="200" textAnchor="middle" className="hello-word">{GREETINGS[word]}</text>
          </svg>
        )}
        {tapHint}
        <button className="boot-skip" onClick={() => setStage('login')}>
          Skip
        </button>
      </div>
    )

  if (stage === 'sleep')
    return <div className="boot boot-sleep" onClick={() => setStage('login')} onKeyDown={() => setStage('login')} tabIndex={0} autoFocus />

  // lock screen
  return (
    <Lock
      visitors={visitors}
      onUnlock={onDone}
      onSleep={() => setStage('sleep')}
      onRestart={() => { sessionStorage.removeItem('tos.booted'); location.reload() }}
      onShutDown={() => { setProgress(0); setWord(0); setStage('power') }}
    />
  )
}
