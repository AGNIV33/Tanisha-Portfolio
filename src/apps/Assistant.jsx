import { useEffect, useRef, useState } from 'react'
import { ArrowUp, Mic, Plus } from 'lucide-react'
import AppIcon from '../components/AppIcon'
import { useSystem } from '../system/store'
import { listenOnce, voiceSupported } from '../system/voice'
import { profile as p } from '../data/profile'
import { answer as think, suggestions } from '../system/brain'
import { localCommand, runAction } from '../system/osActions'

// Answers come from the portfolio content. First /api/assistant is asked (Gemini free tier, key stays
// on the server, grounded in the same content); if it is missing, busy, out of quota or slow, the
// built-in keyword assistant (src/system/brain.js) answers instead, silently.
// Turn **bold** into <b>.
async function askAI(q) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 10000)
  try {
    const r = await fetch('/api/assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q }), signal: ctrl.signal })
    if (!r.ok) return null
    const j = await r.json()
    const text = typeof j?.text === 'string' ? j.text.replace(/\*/g, '').trim() : ''
    const actions = Array.isArray(j?.actions) ? j.actions : []
    return text || actions.length ? { text, actions } : null
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

const rich = (text) => text.split(/(\*\*[^*]+\*\*)/g).map((x, i) => (x.startsWith('**') ? <b key={i}>{x.slice(2, -2)}</b> : x))

export default function Assistant({ win }) {
  const sys = useSystem()
  const { open, toast } = sys
  const [more, setMore] = useState(false)
  const [listening, setListening] = useState(false)
  const [msgs, setMsgs] = useState([{ role: 'assistant', content: `Hi! I'm ${p.firstName}'s assistant ✨ Ask me anything about her. I answer only from what's on this portfolio, and I'll tell you when I don't know.` }])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const end = useRef(null)
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs, busy])
  useEffect(() => {
    if (win.props?.ask) send(win.props.ask)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [win.nonce])

  async function send(text) {
    const q = (text ?? input).trim()
    if (!q || busy) return
    setInput('')
    const next = [...msgs, { role: 'user', content: q }]
    setMsgs(next)
    setBusy(true)
    // 1. A clear command ("open projects", "brightness kam karo") runs right away, no AI needed.
    const cmd = localCommand(q)
    if (cmd) {
      await new Promise((res) => setTimeout(res, 200))
      const r = runAction(sys, cmd.name, cmd.args)
      setMsgs((m) => [...m, { role: 'assistant', content: r.message, ai: true }])
      return setBusy(false)
    }
    // 2. Gemini (free tier, through our server). It may also ask to do things on the site.
    const local = think(q)
    const ai = await askAI(q)
    if (!ai) await new Promise((res) => setTimeout(res, 250 + Math.random() * 250)) // feels like Siri thinking
    let content = ai?.text || ''
    if (ai?.actions?.length) {
      const done = ai.actions.map((a) => runAction(sys, a.name, a.args).message)
      content = content || done.join(' ')
    }
    // 3. Otherwise the built-in assistant answers. Shortcut cards come from it when it is sure of the topic.
    const cards = ai ? (local.confident && !ai.actions?.length ? local.cards : []) : local.cards
    setMsgs((m) => [...m, { role: 'assistant', content: content || local.text, cards, ai: Boolean(content) }])
    setBusy(false)
  }

  async function mic() {
    if (!voiceSupported()) return toast('Voice', 'Your browser does not support speech recognition. Try Chrome, Edge or Safari.', { app: 'assistant' })
    setListening(true)
    try { const heard = await listenOnce(); if (heard) send(heard) } catch { /* ignore */ }
    setListening(false)
  }

  return (
    <div className="assistant siri">
      <div className="as-who">{p.avatarSm && <img src={p.avatarSm} alt="" />}<span>{p.firstName}'s AI<small>Answers from this portfolio only</small></span></div>
      <div className="as-msgs scroll">
        {msgs.map((m, i) => (
          <div key={i} className={'as-msg ' + m.role}>
            <div>{m.role === 'assistant' && !m.ai ? rich(m.content) : m.content}</div>
            {m.cards?.length > 0 && (
              <div className="as-cards">
                {(i === msgs.length - 1 && !more ? m.cards.slice(0, 3) : m.cards).map((c) => (
                  <button key={c.title} className="as-card" onClick={() => open(c.open)}>
                    <AppIcon id={c.app} size={28} />
                    <span><b>{c.title}</b><small>{c.sub}</small></span>
                  </button>
                ))}
                {i === msgs.length - 1 && !more && m.cards.length > 3 && <button className="as-more" onClick={() => setMore(true)}><AppIcon id="finder" size={16} /> Show More</button>}
              </div>
            )}
          </div>
        ))}
        {busy && <div className="as-msg assistant"><div className="as-typing"><i /><i /><i /></div></div>}
        <div ref={end} />
      </div>
      {msgs.length < 3 && (
        <div className="as-suggest">
          {suggestions().map((s) => <button key={s} className="chip" onClick={() => send(s)}>{s}</button>)}
        </div>
      )}
      <form className="as-bar" onSubmit={(e) => { e.preventDefault(); send() }}>
        <button type="button" className="as-circle" aria-label="Clear chat" onClick={() => { setMsgs(msgs.slice(0, 1)); setMore(false) }}><Plus size={18} /></button>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={listening ? 'Listening…' : `Ask about ${p.firstName}`} />
        {input.trim() ? <button className="as-circle send" aria-label="Send"><ArrowUp size={16} /></button>
          : <button type="button" className={'as-circle' + (listening ? ' live' : '')} aria-label="Voice" onClick={mic}><Mic size={17} /></button>}
      </form>
    </div>
  )
}
