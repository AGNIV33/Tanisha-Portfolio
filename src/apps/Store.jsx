import { useEffect, useState } from 'react'
import { Star, Briefcase } from 'lucide-react'
import { profile as p } from '../data/profile'
import { sounds } from '../system/sounds'

function Row({ x, sys, highlight }) {
  const installed = sys.state.installed.includes(x.id)
  const [prog, setProg] = useState(null)
  const install = () => {
    if (installed) return x.url ? sys.open('safari', { url: x.url }) : sys.open('finder', { path: 'Projects', select: x.id })
    let v = 0
    setProg(0)
    const t = setInterval(() => {
      v += Math.random() * 14 + 3
      if (v >= 100) {
        clearInterval(t)
        setProg(null)
        sys.dispatch({ type: 'install', id: x.id })
        sounds.success()
        sys.toast('Installed ✓', `${x.name} is ready. Click Open to try it.`, { silent: true, app: 'store' })
      } else setProg(v)
    }, 180)
  }
  return (
    <div className={'st-row' + (highlight ? ' hl' : '')}>
      <div className="st-icon" style={{ background: `linear-gradient(135deg, ${x.color[0]}, ${x.color[1]})` }}><Briefcase size={28} /></div>
      <div className="st-info">
        <b>{x.name}</b>
        <small>{x.summary}</small>
        <span className="st-meta"><Star size={11} fill="currentColor" /> {x.rating} · {x.category} · {x.size}</span>
      </div>
      {prog != null ? (
        <div className="st-prog" aria-label="Installing"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" /><circle cx="18" cy="18" r="15" className="fg" style={{ strokeDashoffset: 94 - (94 * prog) / 100 }} /></svg></div>
      ) : (
        <button className={'st-get' + (installed ? ' open' : '')} onClick={install}>{installed ? 'OPEN' : 'GET'}</button>
      )}
    </div>
  )
}

export default function Store({ win, sys }) {
  const [hl, setHl] = useState(win.props?.highlight)
  useEffect(() => { setHl(win.props?.highlight) }, [win.nonce, win.props])
  const feat = p.projects[0]
  return (
    <div className="store scroll">
      <div className="st-hero" style={{ background: `linear-gradient(120deg, ${feat.color[0]}, ${feat.color[1]})` }}>
        <small>FEATURED BY {p.firstName.toUpperCase()}</small>
        <h2>{feat.name}</h2>
        <p>{feat.summary}</p>
      </div>
      <h3>All my projects</h3>
      <p className="s-muted">“Install” a project to unlock it, then open it.</p>
      <div className="st-list">
        {p.projects.map((x) => <Row key={x.id} x={x} sys={sys} highlight={hl === x.id} />)}
      </div>
    </div>
  )
}
