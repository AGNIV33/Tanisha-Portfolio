import { X, ExternalLink } from 'lucide-react'
import { useSystem } from '../system/store'
import { profile } from '../data/profile'

export function Badge({ cert, big }) {
  return (
    <div className={'badge' + (big ? ' big' : '')} style={{ '--bc': cert.color || '#007aff' }}>
      {cert.image ? (
        <img src={cert.image} alt={cert.name} loading="lazy" />
      ) : (
        <>
          <div className="badge-ribbon" />
          <div className="badge-medal">★</div>
          <div className="badge-name">{cert.name}</div>
          <div className="badge-issuer">{cert.issuer}</div>
        </>
      )}
    </div>
  )
}

export default function QuickLook() {
  const { state, ui } = useSystem()
  const q = state.ui.quicklook
  if (!q) return null
  const close = () => ui({ quicklook: null })
  return (
    <div className="ql-scrim" onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <div className="quicklook glass">
        <div className="ql-bar">
          <button className="light red" onClick={close} aria-label="Close" />
          <span>{q.title}</span>
          <button className="ql-x" onClick={close}><X size={14} /></button>
        </div>
        <div className="ql-body">
          {q.kind === 'cert' && (
            <div className="ql-cert">
              <Badge cert={q.data} big />
              <div className="ql-cert-info">
                <h2>{q.data.name}</h2>
                <p>Issued by <b>{q.data.issuer}</b> · {q.data.date}</p>
                <p>Awarded to {profile.name}</p>
                {q.data.url && <a className="btn" href={q.data.url} target="_blank" rel="noreferrer">Verify <ExternalLink size={13} /></a>}
              </div>
            </div>
          )}
          {q.kind === 'text' && <pre className="ql-text">{q.data}</pre>}
          {q.kind === 'image' && <img className="ql-img" src={q.data} alt={q.title} />}
        </div>
      </div>
    </div>
  )
}
