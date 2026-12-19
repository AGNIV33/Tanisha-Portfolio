import { useEffect, useRef, useState } from 'react'
import { ArrowUp, Keyboard, Mic, MicOff, X } from 'lucide-react'
import { useSystem } from '../system/store'
import { liveSupported, startLive } from '../system/live'
import { heySiriOn, startWake, wakeSupported } from '../system/wake'
import { runAction } from '../system/osActions'
import { sounds } from '../system/sounds'
import { profile as p } from '../data/profile'
import './SiriOrb.css'

// The Siri-style voice orb in the corner. It stays hidden until it's needed: say "Hey Siri" (where
// the browser can listen for it, after turning it on in Control Center) or start it from the menu
// bar mic, Control Center, Spotlight or the phone's home mic. It talks with Gemini Live: it pulses with its voice while speaking and turns
// cyan-green while listening. Anyone who would rather type gets a text box that opens the same
// assistant as a chat. If voice can't start (no mic, quota used up, browser too old), the chat
// opens instead, quietly.
const IDLE_MS = 15000 // vanish after 15 seconds with no talking, listening or typing
const LABEL = { idle: 'Tap the orb to talk', connecting: 'Connecting…', listening: 'Listening…', speaking: 'Speaking', muted: 'Mic is off' }

export default function SiriOrb({ phone = false }) {
  const sys = useSystem()
  const [open, setOpen] = useState(false)
  const [state, setState] = useState('idle')
  const [muted, setMuted] = useState(false)
  const [text, setText] = useState('')
  const [said, setSaid] = useState('')
  const [leaving, setLeaving] = useState(false)
  const canWake = wakeSupported()
  const wakeOn = heySiriOn(sys.state.settings)
  const [typing, setTyping] = useState(false)
  const live = useRef(null)
  const big = useRef(null)
  const lastActive = useRef(Date.now())
  const hideTimer = useRef(0)
  const poke = () => { lastActive.current = Date.now() }

  const level = (v) => {
    big.current?.style.setProperty('--lvl', v.toFixed(3))
    if (v > 0.2) poke() // someone is talking
  }

  function toChat(q) {
    stop()
    setOpen(false)
    sys.open('assistant', q ? { ask: q } : undefined)
  }

  function stop() {
    live.current?.stop()
    live.current = null
    setState('idle')
    setMuted(false)
    level(0)
  }

  async function talk() {
    if (live.current || state === 'connecting') return
    clearTimeout(hideTimer.current)
    setOpen(true)
    setTyping(false)
    setLeaving(false)
    setSaid('')
    poke()
    if (!liveSupported()) return toChat()
    setState('connecting')
    try {
      const s = await startLive({
        state: (st) => { setState(st); if (st === 'speaking') poke() },
        level,
        tool: (name, args) => {
          const r = runAction(sys, name, args)
          setSaid(r.message)
          poke()
          return r
        },
        end: (reason) => {
          live.current = null
          level(0)
          setState('idle')
          setMuted(false)
          if (reason === 'unavailable') toChat()
          if (reason === 'timeup') setSaid('That was a long chat! Tap the orb to keep going.')
        },
      })
      if (s) { live.current = s; sounds.notify?.() }
    } catch (e) {
      live.current = null
      setState('idle')
      if (e?.name === 'NotAllowedError' || e?.name === 'SecurityError') {
        sys.toast('Microphone is off', `Allow the mic to talk, or type to ${p.firstName}'s assistant instead.`, { app: 'assistant' })
      }
      toChat()
    }
  }

  // "Hey Siri": only while the orb is closed or idle, and only if the visitor turned it on.
  useEffect(() => {
    if (!wakeOn || live.current || state !== 'idle') return
    const onWake = () => talk()
    onWake.denied = () => sys.setSetting({ heySiri: false })
    return startWake(onWake)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wakeOn, state])

  // Close everything when the page goes away or the orb unmounts (lock screen, recruiter mode…).
  useEffect(() => () => live.current?.stop(), [])
  useEffect(() => {
    const f = () => talk()
    window.addEventListener('tos:siri', f)
    return () => window.removeEventListener('tos:siri', f)
  })

  function close() {
    stop()
    setLeaving(true) // fade out, then hide
    clearTimeout(hideTimer.current)
    hideTimer.current = setTimeout(() => { setOpen(false); setLeaving(false) }, 260)
  }

  function toggleWake() {
    sys.setSetting({ heySiri: !wakeOn })
  }

  // 15 seconds with nobody talking or typing: end the conversation and hide the orb.
  useEffect(() => {
    if (!open) return
    const t = setInterval(() => {
      if (state === 'speaking' || state === 'connecting') return poke()
      if (Date.now() - lastActive.current > IDLE_MS) close()
    }, 1000)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, state])

  function toggleMute() {
    const v = !muted
    setMuted(v)
    live.current?.setMuted(v)
  }

  const active = state !== 'idle'
  if (!open) {
    // Hidden. While "Hey Siri" is on, a small orange dot shows the mic is in use (like macOS).
    return wakeOn ? <span className={'siri-mic-dot' + (phone ? ' phone' : '')} title='Listening for "Hey Siri" (turn off in Control Center)' aria-label='Listening for Hey Siri' role="status" /> : null
  }
  return (
    <div className={'siri-orb open' + (leaving ? ' leaving' : '')} data-state={state}>
      <div className="siri-card" role="dialog" aria-label="Siri">
        <div className="siri-top">
          <button ref={big} className="siri-ball big" data-state={state} onClick={() => (active ? stop() : talk())} aria-label={active ? 'Stop talking' : 'Talk'}>
            <i /><i /><i /><b />
          </button>
          <div className="siri-status">
            <strong>{LABEL[state]}</strong>
            <small>{said || (active ? `Ask about ${p.firstName}, or say "open projects"` : `Voice chat about ${p.firstName}`)}</small>
          </div>
          <div className="siri-btns">
            {active && state !== 'connecting' && (
              <button className={'siri-icon' + (muted ? ' on' : '')} onClick={() => { poke(); toggleMute() }} aria-label={muted ? 'Turn mic on' : 'Turn mic off'} title={muted ? 'Turn mic on' : 'Turn mic off'}>
                {muted ? <MicOff size={15} /> : <Mic size={15} />}
              </button>
            )}
            <button className={'siri-icon' + (typing ? ' sel' : '')} onClick={() => { poke(); setTyping(!typing) }} aria-label="Type instead" title="Type instead"><Keyboard size={15} /></button>
            <button className="siri-icon" onClick={close} aria-label="Close"><X size={15} /></button>
          </div>
        </div>
        {typing && <form className="siri-type" onSubmit={(e) => { e.preventDefault(); const q = text.trim(); setText(''); toChat(q) }}>
          <input autoFocus value={text} onChange={(e) => { poke(); setText(e.target.value) }} onFocus={poke} placeholder="Type a message…" aria-label="Type a message" />
          <button className="siri-icon send" disabled={!text.trim()} aria-label="Send"><ArrowUp size={15} /></button>
        </form>}
        <div className="siri-foot">
          {canWake ? (
            <label className="siri-wake"><input type="checkbox" checked={wakeOn} onChange={toggleWake} /> Listen for "Hey Siri"</label>
          ) : (
            <span>"Hey Siri" doesn't work in this browser, tap to talk</span>
          )}
          {canWake && <span>Nothing is recorded</span>}
        </div>
      </div>
    </div>
  )
}
