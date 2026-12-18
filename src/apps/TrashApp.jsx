import { useState } from 'react'
import { FileX, AlertTriangle } from 'lucide-react'
import { profile as p } from '../data/profile'
import { sounds } from '../system/sounds'

export default function TrashApp({ sys }) {
  const [items, setItems] = useState([...p.failedProjects, { name: 'DO_NOT_OPEN.exe', note: 'Seriously. Do not.', exe: true }])
  const [sel, setSel] = useState(null)
  const empty = () => {
    sounds.trash()
    setItems([])
    sys.toast('Bin', 'Emptied! (They will be back on refresh. Failure is part of the process.)', { app: 'trash' })
  }
  const open = (it) => (it.exe ? (sounds.error(), sys.ui({ bsod: true })) : setSel(it))
  return (
    <div className="trash">
      <div className="tr-bar">
        <span className="s-muted">{items.length} items · my "failed" projects and what they taught me</span>
        <button className="btn" onClick={empty} disabled={!items.length}>Empty</button>
      </div>
      <div className="tr-grid scroll">
        {items.map((it) => (
          <button key={it.name} className={'tr-item' + (sel?.name === it.name ? ' sel' : '')} onClick={() => setSel(it)} onDoubleClick={() => open(it)}>
            {it.exe ? <AlertTriangle size={34} color="#ff9500" /> : <FileX size={34} strokeWidth={1.4} />}
            <span>{it.name}</span>
          </button>
        ))}
        {!items.length && <p className="s-muted" style={{ gridColumn: '1/-1', textAlign: 'center', marginTop: 60 }}>The Bin is empty. Very clean. Very responsible.</p>}
      </div>
      {sel && (
        <div className="tr-note">
          <b>{sel.name}</b>
          <p>{sel.note}</p>
          {sel.exe && <button className="btn" onClick={() => open(sel)}>Open anyway…</button>}
        </div>
      )}
    </div>
  )
}
