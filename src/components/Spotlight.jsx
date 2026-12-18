import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import AppIcon from './AppIcon'
import { APPS } from '../apps/registry'
import { useSystem } from '../system/store'
import { profile } from '../data/profile'

export default function Spotlight() {
  const { open, ui } = useSystem()
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const close = () => ui({ spotlight: false })

  const results = useMemo(() => {
    const s = q.toLowerCase().trim()
    const apps = Object.entries(APPS)
      .filter(([, a]) => !s || a.title.toLowerCase().includes(s) || a.words?.some((w) => w.includes(s)))
      .map(([id, a]) => ({ kind: 'App', id, label: a.title, run: () => open(id) }))
    if (!s) return apps
    const projects = profile.projects
      .filter((p) => (p.name + p.summary + p.tech.join(' ')).toLowerCase().includes(s))
      .map((p) => ({ kind: 'Project', id: 'projects', label: p.name, sub: p.summary, run: () => open('finder', { path: 'Projects', select: p.id }) }))
    const skills = Object.values(profile.skills).flat().filter((x) => x.toLowerCase().includes(s))
      .map((x) => ({ kind: 'Skill', id: 'about', label: x, sub: 'Skill', run: () => open('about') }))
    const ask = [{ kind: 'Ask AI', id: 'assistant', label: `Ask Tanisha AI: "${q}"`, run: () => open('assistant', { ask: q }) }]
    return [...apps, ...projects, ...skills, ...ask]
  }, [q, open])

  const go = (r) => {
    close()
    r.run()
  }

  return (
    <div className="spot-scrim" onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <div className="spotlight glass">
        <div className="spot-input">
          <Search size={20} />
          <input
            autoFocus
            placeholder="Spotlight Search: apps, projects, skills…"
            value={q}
            onChange={(e) => { setQ(e.target.value); setI(0) }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') setI((x) => Math.min(x + 1, results.length - 1))
              if (e.key === 'ArrowUp') setI((x) => Math.max(x - 1, 0))
              if (e.key === 'Enter' && results[i]) go(results[i])
            }}
          />
        </div>
        {q ? (
          <div className="spot-list">
            {results.slice(0, 9).map((r, k) => (
              <button key={k} className={'spot-row' + (k === i ? ' on' : '')} onPointerEnter={() => setI(k)} onClick={() => go(r)}>
                <AppIcon id={r.id} size={26} />
                <span>{r.label}{r.sub && <small> · {r.sub}</small>}</span>
                <em>{r.kind}</em>
              </button>
            ))}
          </div>
        ) : (
          <div className="spot-grid">
            {results.map((r) => (
              <button key={r.id} className="app-tile" onClick={() => go(r)}>
                <AppIcon id={r.id} size={54} />
                <span>{r.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
