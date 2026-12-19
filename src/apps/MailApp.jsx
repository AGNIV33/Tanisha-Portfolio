import { useEffect, useState } from 'react'
import { Inbox, Send, FileText, Star, Archive, Trash2, PenSquare, Paperclip, Reply } from 'lucide-react'
import { profile as p } from '../data/profile'
import { sendContact } from '../system/backend'
import { sounds } from '../system/sounds'

const INBOX = [
  { id: 1, from: p.name, subject: 'Thanks for visiting! 💌', time: 'Now', body: `Hi there,\n\nThanks for exploring my portfolio. If you'd like to work together, have a question, or just want to say hi, hit "New message" and write to me. It lands straight in my real inbox.\n\nCurrently open to: ${p.openTo}.\n\nTalk soon,\n${p.firstName}` },
  { id: 2, from: 'TanishaOS', subject: 'Tips for exploring this computer', time: '9:41 AM', body: 'Click desktop icons, try the AI assistant, say "open projects" with the mic, and look out for hidden secrets. 👀' },
  { id: 3, from: 'Recruiter Mode', subject: 'In a hurry? Here is the 30-second version', time: 'Yesterday', body: 'Click "Recruiter Mode" in the top bar for a clean, printable resume.' },
]

export default function MailApp({ win }) {
  const [folder, setFolder] = useState('Inbox')
  const [sel, setSel] = useState(win.props?.compose ? 'compose' : 1)
  const [form, setForm] = useState({ name: '', email: '', subject: win.props?.subject || '', message: '' })
  const [status, setStatus] = useState('')
  const [errMsg, setErrMsg] = useState('')
  const [sent, setSent] = useState(() => JSON.parse(localStorage.getItem('tos.sent') || '[]'))

  useEffect(() => {
    if (win.props?.compose) {
      setSel('compose')
      setForm((f) => ({ ...f, subject: win.props.subject || f.subject }))
    }
  }, [win.nonce, win.props])

  const submit = async (e) => {
    e.preventDefault()
    setStatus('sending')
    try {
      const how = await sendContact(form, p.email)
      sounds.success()
      const item = { id: Date.now(), from: 'Me → ' + p.firstName, subject: form.subject, time: 'Just now', body: form.message }
      const next = [item, ...sent].slice(0, 20)
      setSent(next)
      localStorage.setItem('tos.sent', JSON.stringify(next))
      setStatus(how === 'mailto' ? 'mailto' : 'sent')
      setForm({ name: form.name, email: form.email, subject: '', message: '' })
    } catch (err) {
      sounds.error()
      setErrMsg(err?.message && err.message !== 'send failed' ? err.message : '')
      setStatus('error')
    }
  }

  const list = folder === 'Sent' ? sent : folder === 'Inbox' ? INBOX : []
  const msg = list.find((m) => m.id === sel)
  const folders = [['Inbox', Inbox, INBOX.length], ['Sent', Send, sent.length], ['Drafts', FileText], ['Starred', Star], ['Archive', Archive], ['Deleted', Trash2]]

  return (
    <div className={'mail' + (sel ? ' has-sel' : '')}>
      <aside className="m-nav">
        <button className="btn primary m-new" onClick={() => { setSel('compose'); setStatus('') }}><PenSquare size={14} /> New message</button>
        {folders.map(([f, I, n]) => (
          <button key={f} className={folder === f ? 'on' : ''} onClick={() => { setFolder(f); setSel(null) }}>
            <I size={15} /> {f} {n ? <em>{n}</em> : null}
          </button>
        ))}
      </aside>
      <div className="m-list">
        <div className="m-list-h">{folder}</div>
        {list.map((m) => (
          <button key={m.id} className={sel === m.id ? 'on' : ''} onClick={() => setSel(m.id)}>
            <div><b>{m.from}</b><small>{m.time}</small></div>
            <span>{m.subject}</span>
            <small>{m.body.slice(0, 60)}…</small>
          </button>
        ))}
        {!list.length && <p className="s-muted" style={{ padding: 16 }}>Nothing here yet.</p>}
      </div>
      <section className="m-read scroll">
        {sel === 'compose' ? (
          <form className="m-compose" onSubmit={submit}>
            <button type="button" className="n-back" onClick={() => setSel(null)}>‹ Back</button>
            <div className="m-field"><label>To</label><span className="chip">{p.name} &lt;{p.email}&gt;</span></div>
            <div className="m-field"><label>From</label><input required maxLength={80} placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="m-field"><label>Email</label><input required maxLength={120} type="email" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div className="m-field"><label>Subject</label><input required maxLength={150} placeholder="Let's work together!" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></div>
            <textarea required maxLength={3000} placeholder={`Hi ${p.firstName},`} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            <div className="m-actions">
              <button className="btn primary" disabled={status === 'sending'}><Send size={14} /> {status === 'sending' ? 'Sending…' : 'Send'}</button>
              <button type="button" className="btn ghost" title="Attachments are not supported"><Paperclip size={14} /></button>
              {status === 'sent' && <span className="ok">✓ Sent! {p.firstName} will reply soon.</span>}
              {status === 'mailto' && <span className="ok">Opening your email app to send…</span>}
              {status === 'error' && <span className="err">{errMsg || 'Could not send.'} You can also email {p.email}.</span>}
            </div>
          </form>
        ) : msg ? (
          <div className="m-msg">
            <button className="n-back" onClick={() => setSel(null)}>‹ Back</button>
            <h2>{msg.subject}</h2>
            <div className="m-from"><span className="m-av">{msg.from === p.name && p.avatarSm ? <img src={p.avatarSm} alt="" /> : msg.from[0]}</span><div><b>{msg.from}</b><small>to you · {msg.time}</small></div></div>
            <pre>{msg.body}</pre>
            <button className="btn" onClick={() => { setSel('compose'); setForm((f) => ({ ...f, subject: 'Re: ' + msg.subject })) }}><Reply size={14} /> Reply</button>
          </div>
        ) : (
          <div className="m-empty">No message selected</div>
        )}
      </section>
    </div>
  )
}
