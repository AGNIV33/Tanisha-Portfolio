import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import AppIcon from './AppIcon'
import { APPS } from '../apps/registry'
import { useSystem } from '../system/store'

// Full-screen grid of every app, like Launchpad.
export default function Launchpad() {
  const { open, ui } = useSystem()
  const [q, setQ] = useState('')
  const [leaving, setLeaving] = useState(false)
  const close = () => { setLeaving(true); setTimeout(() => ui({ launchpad: false }), 180) }

  const apps = useMemo(() => {
    const s = q.toLowerCase().trim()
    return Object.entries(APPS)
      .filter(([, a]) => !s || a.title.toLowerCase().includes(s) || a.words?.some((w) => w.includes(s)))
      .map(([id, a]) => ({ id, title: a.title }))
  }, [q])

  useEffect(() => {
    const k = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className={'launchpad' + (leaving ? ' leaving' : '')} onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <label className="lp-search" onPointerDown={(e) => e.stopPropagation()}>
        <Search size={14} />
        <input autoFocus placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && apps[0]) { close(); open(apps[0].id) } }} />
      </label>
      <div className="lp-grid" onPointerDown={(e) => e.target === e.currentTarget && close()}>
        {apps.map((a, i) => (
          <button key={a.id} className="lp-app" style={{ '--i': i }} onClick={() => { close(); open(a.id) }}>
            <AppIcon id={a.id} size={84} />
            <span>{a.title}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
