import { useEffect, useRef, useState } from 'react'
import { ArrowUp, Mic, MicOff, X } from 'lucide-react'
import { useSystem } from '../system/store'
import { liveSupported, startLive } from '../system/live'
import { startWake, wakeSupported } from '../system/wake'
import { runAction } from '../system/osActions'
import { sounds } from '../system/sounds'
import { profile as p } from '../data/profile'
import './SiriOrb.css'

// The Siri-style voice orb in the corner. Tap it (or say "Hey Siri" where the browser can listen
// for it) and it talks with Gemini Live: it pulses with its voice while speaking and turns
// cyan-green while listening. Anyone who would rather type gets a text box that opens the same
// assistant as a chat. If voice can't start (no mic, quota used up, browser too old), the chat
// opens instead, quietly.
const WAKE_KEY = 'tos.heySiri'
const LABEL = { idle: 'Tap the orb to talk', connecting: 'Connecting…', listening: 'Listening…', speaking: 'Speaking', muted: 'Mic is off' }

export default function SiriOrb({ phone = false }) {
  const sys = useSystem()
  const [open, setOpen] = useState(false)
  const [state, setState] = useState('idle')
  const [muted, setMuted] = useState(false)
  const [text, setText] = useState('')
  const [said, setSaid] = useState('')
  const [wakeOn, setWakeOn] = useState(() => wakeSupported() && localStorage.getItem(WAKE_KEY) === '1')
  const live = useRef(null)
  const orb = useRef(null)
  const big = useRef(null)
  const canWake = wakeSupported()

  const level = (v) => {
    for (const el of [orb.current, big.current]) el?.style.setProperty('--lvl', v.toFixed(3))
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
    setOpen(true)
    setSaid('')
    if (!liveSupported()) return toChat()
    setState('connecting')
    try {
      const s = await startLive({
        state: setState,
        level,
        tool: (name, args) => {
          const r = runAction(sys, name, args)
          setSaid(r.message)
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
    onWake.denied = () => { setWakeOn(false); localStorage.removeItem(WAKE_KEY) }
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
    setOpen(false)
  }

  function toggleWake() {
    const v = !wakeOn
    setWakeOn(v)
    if (v) localStorage.setItem(WAKE_KEY, '1')
    else localStorage.removeItem(WAKE_KEY)
  }

  function toggleMute() {
    const v = !muted
    setMuted(v)
    live.current?.setMuted(v)
  }

  const active = state !== 'idle'
  // On the phone an open app fills the screen: keep the corner clear until it's closed
  // (a running conversation stays on screen so it can still be stopped).
  const appOpen = sys.state.windows.some((w) => !w.minimized)
  if (phone && appOpen && !open && !active) return null
  return (
    <div className={'siri-orb' + (open ? ' open' : '')} data-state={state}>
      {open && (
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
                <button className={'siri-icon' + (muted ? ' on' : '')} onClick={toggleMute} aria-label={muted ? 'Turn mic on' : 'Turn mic off'} title={muted ? 'Turn mic on' : 'Turn mic off'}>
                  {muted ? <MicOff size={15} /> : <Mic size={15} />}
                </button>
              )}
              <button className="siri-icon" onClick={close} aria-label="Close"><X size={15} /></button>
            </div>
          </div>
          <form className="siri-type" onSubmit={(e) => { e.preventDefault(); const q = text.trim(); setText(''); toChat(q) }}>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Or type a message…" aria-label="Type a message" />
            <button className="siri-icon send" disabled={!text.trim()} aria-label="Send"><ArrowUp size={15} /></button>
          </form>
          <div className="siri-foot">
            {canWake ? (
              <label className="siri-wake"><input type="checkbox" checked={wakeOn} onChange={toggleWake} /> Listen for "Hey Siri"</label>
            ) : (
              <span>Tap the orb to talk</span>
            )}
            <span>Nothing is recorded</span>
          </div>
        </div>
      )}
      <button
        ref={orb}
        className="siri-ball"
        data-state={state}
        onClick={() => (open ? close() : talk())}
        aria-label={open ? 'Close Siri' : `Talk to ${p.firstName}'s assistant`}
        title={open ? 'Close' : wakeOn ? 'Tap or say "Hey Siri"' : 'Tap to talk'}
      >
        <i /><i /><i /><b />
        {wakeOn && !active && <em className="siri-ear" aria-hidden="true" />}
      </button>
    </div>
  )
}
