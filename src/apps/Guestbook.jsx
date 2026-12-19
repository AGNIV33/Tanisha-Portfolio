import { useEffect, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { addNote, firestoreEnabled, loadNotes, supabaseEnabled } from '../system/backend'
import { sounds } from '../system/sounds'
import { layout } from '../system/layout'

const COLORS = ['#fff59d', '#ffcdd2', '#c8e6c9', '#bbdefb', '#e1bee7', '#ffe0b2']
const SEED = [
  { id: 's1', seed: true, name: 'Tanisha', message: 'Thanks for stopping by! Leave a note, say hi, or share some feedback. 💛', color: '#fff59d', createdAt: Date.now() },
]

export default function Guestbook() {
  const [notes, setNotes] = useState(null)
  const [form, setForm] = useState(null)
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')
  useEffect(() => { loadNotes().then((n) => setNotes(n.length ? n : SEED)) }, [])

  const submit = async (e) => {
    e.preventDefault()
    if (!form.message.trim()) return
    setSaving(true)
    setErr('')
    try {
      const saved = await addNote(form)
      setNotes((n) => [saved, ...(n || []).filter((x) => !x.seed)])
      setForm(null)
      sounds.pop()
    } catch (e2) {
      setErr(e2.message || 'Could not save the note. Please try again.')
      sounds.error()
    }
    setSaving(false)
  }

  // Drag a note out of the window and drop it on the desktop to keep a copy there.
  const dragOut = (e, n) => {
    if (e.button !== 0) return
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    const dx = e.clientX - r.left, dy = e.clientY - r.top
    const sx = e.clientX, sy = e.clientY
    let ghost = null
    const move = (ev) => {
      if (!ghost) {
        if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return
        ghost = el.cloneNode(true)
        Object.assign(ghost.style, { position: 'fixed', width: r.width + 'px', height: r.height + 'px', zIndex: 9000, pointerEvents: 'none', margin: 0, transform: 'rotate(-3deg) scale(1.04)', boxShadow: '0 18px 40px rgba(0,0,0,.4)' })
        document.body.appendChild(ghost)
      }
      ghost.style.left = ev.clientX - dx + 'px'
      ghost.style.top = ev.clientY - dy + 'px'
    }
    const up = (ev) => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      if (!ghost) return
      ghost.remove()
      const win = el.closest('.window')?.getBoundingClientRect()
      const inside = win && ev.clientX >= win.left && ev.clientX <= win.right && ev.clientY >= win.top && ev.clientY <= win.bottom
      if (!inside) {
        layout.addSticky({ x: Math.max(0, ev.clientX - dx), y: Math.max(30, ev.clientY - dy), text: n.message, color: n.color, from: n.name })
        sounds.pop()
      }
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  return (
    <div className="guestbook">
      <div className="gb-bar">
        <div>
          <b>Guestbook</b>
          <small className="s-muted">{supabaseEnabled ? 'New notes appear for everyone once Tanisha approves them.' : firestoreEnabled ? 'Notes are public and saved for everyone.' : 'Demo mode: notes are saved in this browser only.'}</small>
        </div>
        <button className="btn primary" onClick={() => setForm({ name: '', message: '', color: COLORS[Math.floor(Math.random() * COLORS.length)] })}><Plus size={14} /> Leave a note</button>
      </div>
      <div className="gb-wall scroll">
        {!notes && <div className="app-loading"><div className="spinner" /></div>}
        {notes?.map((n, i) => (
          <div key={n.id} className="sticky" title="Drag me onto the desktop" onPointerDown={(e) => dragOut(e, n)} style={{ background: n.color, '--rot': `${((i * 37) % 7) - 3}deg` }}>
            <p>{n.message}</p>
            <small>— {n.name}{n.createdAt ? ` · ${new Date(n.createdAt).toLocaleDateString()}` : ''}</small>
            {n.pending && <em className="gb-pending">Waiting for approval · only you see this</em>}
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
            {err && <small className="gb-err">{err}</small>}
            <button className="btn primary" disabled={saving}>{saving ? 'Sticking…' : 'Stick it!'}</button>
          </form>
        </div>
      )}
    </div>
  )
}
