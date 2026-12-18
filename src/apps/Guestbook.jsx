import { useEffect, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { addNote, firestoreEnabled, loadNotes } from '../system/backend'
import { sounds } from '../system/sounds'

const COLORS = ['#fff59d', '#ffcdd2', '#c8e6c9', '#bbdefb', '#e1bee7', '#ffe0b2']
const SEED = [
  { id: 's1', name: 'Tanisha', message: 'Thanks for stopping by! Leave a note, say hi, or share some feedback. 💛', color: '#fff59d', createdAt: Date.now() },
]

export default function Guestbook() {
  const [notes, setNotes] = useState(null)
  const [form, setForm] = useState(null)
  const [saving, setSaving] = useState(false)
  useEffect(() => { loadNotes().then((n) => setNotes(n.length ? n : SEED)) }, [])

  const submit = async (e) => {
    e.preventDefault()
    if (!form.message.trim()) return
    setSaving(true)
    const saved = await addNote(form)
    setNotes((n) => [saved, ...(n || []).filter((x) => !x.id.startsWith('s'))])
    setSaving(false)
    setForm(null)
    sounds.pop()
  }

  return (
    <div className="guestbook">
      <div className="gb-bar">
        <div>
          <b>Guestbook</b>
          <small className="s-muted">{firestoreEnabled ? 'Notes are public and saved for everyone.' : 'Demo mode: notes are saved in this browser only.'}</small>
        </div>
        <button className="btn primary" onClick={() => setForm({ name: '', message: '', color: COLORS[Math.floor(Math.random() * COLORS.length)] })}><Plus size={14} /> Leave a note</button>
      </div>
      <div className="gb-wall scroll">
        {!notes && <div className="app-loading"><div className="spinner" /></div>}
        {notes?.map((n, i) => (
          <div key={n.id} className="sticky" style={{ background: n.color, '--rot': `${((i * 37) % 7) - 3}deg` }}>
            <p>{n.message}</p>
            <small>— {n.name}{n.createdAt ? ` · ${new Date(n.createdAt).toLocaleDateString()}` : ''}</small>
          </div>
        ))}
      </div>
      {form && (
        <div className="gb-modal">
          <form className="sticky new" style={{ background: form.color }} onSubmit={submit}>
            <button type="button" className="gb-x" onClick={() => setForm(null)}><X size={14} /></button>
            <textarea autoFocus maxLength={280} placeholder="Write something nice…" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            <input maxLength={40} placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <div className="gb-colors">
              {COLORS.map((c) => <button type="button" key={c} style={{ background: c }} className={form.color === c ? 'on' : ''} onClick={() => setForm({ ...form, color: c })} />)}
            </div>
            <button className="btn primary" disabled={saving}>{saving ? 'Sticking…' : 'Stick it!'}</button>
          </form>
        </div>
      )}
    </div>
  )
}
