import { useEffect, useRef, useState } from 'react'
import { ArrowUp, Mic, Plus } from 'lucide-react'
import AppIcon from '../components/AppIcon'
import { useSystem } from '../system/store'
import { listenOnce, voiceSupported } from '../system/voice'
import { profile as p } from '../data/profile'

const SUGGEST = ['Who is Tanisha?', 'What are her skills?', 'Show me her projects', 'How can I contact her?', 'Is she open to work?']

// Offline answers from the profile file, used when the AI server isn't set up (or fails).
function localAnswer(q) {
  const t = q.toLowerCase()
  const list = (a) => a.map((x) => `• ${x}`).join('\n')
  if (/skill|stack|tech|tools|know/.test(t)) return `Here's what ${p.firstName} works with:\n` + Object.entries(p.skills).map(([k, v]) => `• ${k}: ${v.join(', ')}`).join('\n')
  if (/project|built|work on|portfolio/.test(t)) return `Some of ${p.firstName}'s projects:\n` + list(p.projects.map((x) => `${x.name} (${x.category}): ${x.summary}`)) + '\n\nOpen the Projects folder to see more!'
  if (/experience|job|intern|company|worked/.test(t)) return list(p.experience.map((e) => `${e.title} at ${e.org} (${e.period}): ${e.detail}`))
  if (/educat|study|college|university|degree|school/.test(t)) return list(p.education.map((e) => `${e.title}, ${e.org} (${e.period})`))
  if (/contact|email|reach|hire|mail/.test(t)) return `You can email ${p.firstName} at ${p.email}, or use the Mail app here. The Calendar app shows when she's free to chat.`
  if (/open to|available|looking|opportunit/.test(t)) return `Yes! ${p.firstName} is open to: ${p.openTo}.`
  if (/certif|course|badge/.test(t)) return list(p.certificates.map((c) => `${c.name} · ${c.issuer} (${c.date})`))
  if (/achiev|award|win|won/.test(t)) return list(p.achievements)
  if (/where|location|live|from/.test(t)) return `${p.firstName} is based in ${p.location}.`
  if (/hobby|fun|free time|like/.test(t)) return `Peek at the Photos app for her photography, and the Music app for her favourite tunes. 🎶`
  if (/who|about|tell me|tanisha|herself|introduce/.test(t)) return `${p.name} is a ${p.role} based in ${p.location}. ${p.tagline} ${p.about[1]}`
  if (/^(hi|hey|hello|yo)\b/.test(t)) return `Hi! 👋 I'm Tanisha's assistant. Ask me about her skills, projects, experience or how to reach her.`
  return `I'm not sure about that one. Try asking about ${p.firstName}'s skills, projects, experience, education or how to contact her.`
}

// Rich result cards (like Siri's result list) for some questions.
function cardsFor(q) {
  const t = q.toLowerCase()
  if (/project|built|work on/.test(t)) return p.projects.map((x) => ({ app: 'projects', title: x.name, sub: x.category + ' · ' + x.year, open: 'projects' }))
  if (/certif|course|badge/.test(t)) return p.certificates.map((c) => ({ app: 'certificates', title: c.name, sub: c.issuer + ' · ' + c.date, open: 'certificates' }))
  if (/contact|email|reach|hire|mail/.test(t)) return [{ app: 'mail', title: 'Write an email', sub: p.email, open: 'mail' }, { app: 'calendar', title: 'See availability', sub: 'Calendar', open: 'calendar' }]
  return []
}

// Turn **bold** into <b>.
const rich = (text) => text.split(/(\*\*[^*]+\*\*)/g).map((x, i) => (x.startsWith('**') ? <b key={i}>{x.slice(2, -2)}</b> : x))

export default function Assistant({ win }) {
  const { open, toast } = useSystem()
  const [more, setMore] = useState(false)
  const [listening, setListening] = useState(false)
  const [msgs, setMsgs] = useState([{ role: 'assistant', content: `Hi! I'm ${p.firstName}'s AI assistant ✨ Ask me anything about her.` }])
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
    let answer = ''
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: next.slice(-10) }) })
      if (r.ok) answer = (await r.json()).reply
    } catch { /* use local fallback */ }
    if (!answer) {
      await new Promise((res) => setTimeout(res, 500))
      answer = localAnswer(q)
    }
    setMsgs((m) => [...m, { role: 'assistant', content: answer, cards: cardsFor(q) }])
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
      <div className="as-who">{p.avatarSm && <img src={p.avatarSm} alt="" />}<span>{p.firstName}'s AI<small>Ask me anything about her</small></span></div>
      <div className="as-msgs scroll">
        {msgs.map((m, i) => (
          <div key={i} className={'as-msg ' + m.role}>
            <div>{m.role === 'assistant' ? rich(m.content) : m.content}</div>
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
          {SUGGEST.map((s) => <button key={s} className="chip" onClick={() => send(s)}>{s}</button>)}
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
