import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import AppIcon from './AppIcon'
import { APPS } from '../apps/registry'
import { useSystem } from '../system/store'
import { profile } from '../data/profile'
import { fuzzyScore, norm } from '../system/brain'

// Spotlight (Ctrl/⌘ + K or Ctrl/⌘ + Space): apps, projects, experience, skills, certificates and quick
// actions, with typo-tolerant matching. Enter opens the highlighted result.
function useIndex() {
  const { open, ui, setSetting, state } = useSystem()
  return useMemo(() => {
    const p = profile
    const items = []
    const add = (kind, id, label, sub, words, run) => items.push({ kind, id, label, sub, hay: `${label} ${sub || ''} ${words || ''}`, run })
    Object.entries(APPS).forEach(([id, a]) => add('Applications', id, a.title, '', (a.words || []).join(' '), () => open(id)))
    add('Actions', 'resume', 'Recruiter Mode', 'One-page resume', 'resume cv hire recruiter pdf', () => ui({ recruiter: true }))
    if (p.resumePdf) add('Actions', 'resume', 'Download resume (PDF)', 'Resume', 'resume cv pdf download', () => window.open(p.resumePdf, '_blank', 'noopener'))
    add('Actions', 'mail', `Email ${p.firstName}`, p.email, 'contact mail email message write hire', () => open('mail', { compose: true }))
    add('Actions', 'assistant', 'Siri', `Talk to ${p.firstName}'s assistant`, 'siri voice talk speak hey siri mic', () => window.dispatchEvent(new Event('tos:siri')))
    add('Actions', 'assistant', `Ask ${p.firstName}'s assistant`, 'Questions about her', 'assistant ai siri chat ask question', () => open('assistant'))
    add('Actions', 'settings', state.settings.theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode', 'Appearance', 'dark light mode theme night', () => setSetting({ theme: state.settings.theme === 'dark' ? 'light' : 'dark' }))
    add('Actions', 'settings', state.settings.uiSounds ? 'Turn off sound effects' : 'Turn on sound effects', 'Sound', 'sound effects mute audio clicks', () => setSetting({ uiSounds: !state.settings.uiSounds }))
    add('Actions', 'settings', 'Change Wallpaper', 'Settings', 'wallpaper background desktop picture', () => open('settings', { tab: 'wallpaper' }))
    add('Actions', 'terminal', 'Open Terminal', 'Type "help"', 'terminal console command shell', () => open('terminal'))
    ;(p.projects || []).forEach((x) => add('Projects', 'projects', x.name, x.summary, `${x.category} ${(x.tech || []).join(' ')} ${x.description || ''}`, () => open('finder', { path: 'Projects', select: x.id })))
    ;(p.experience || []).forEach((e) => add('Experience', 'timeline', `${e.title}, ${e.org}`, e.period, e.detail, () => open('timeline')))
    ;(p.education || []).forEach((e) => add('Education', 'timeline', e.title, e.org, e.detail, () => open('timeline')))
    Object.entries(p.skills || {}).forEach(([group, list]) => list.forEach((x) => add('Skills', 'about', x, group, group, () => open('about'))))
    ;(p.certificates || []).forEach((c) => add('Certificates', 'certificates', c.name, c.issuer, 'certificate course', () => open('certificates')))
    ;(p.achievements || []).forEach((a) => add('Achievements', 'timeline', a, '', 'award achievement won', () => open('timeline')))
    return items
  }, [open, ui, setSetting, state.settings.theme, state.settings.uiSounds])
}

const ORDER = ['Applications', 'Actions', 'Projects', 'Experience', 'Education', 'Skills', 'Certificates', 'Achievements', 'Ask']

export default function Spotlight() {
  const { open, ui } = useSystem()
  const index = useIndex()
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const close = () => ui({ spotlight: false })

  const results = useMemo(() => {
    const s = norm(q)
    if (!s) return index.filter((r) => r.kind === 'Applications')
    const scored = []
    for (const r of index) {
      const title = norm(r.label)
      let score = fuzzyScore(s, r.hay)
      if (title.startsWith(s)) score += 1
      else if (title.includes(s)) score += 0.5
      if (score >= 0.6) scored.push({ ...r, score })
    }
    scored.sort((a, b) => b.score - a.score || ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind))
    const top = scored.slice(0, 1).map((r) => ({ ...r, top: true }))
    // Group the rest by kind (top hit first), a few per group, like macOS.
    const rest = scored.slice(1)
    const groups = ORDER.flatMap((k) => rest.filter((r) => r.kind === k).slice(0, k === 'Skills' ? 4 : 5))
    return [...top, ...groups, { kind: 'Ask', id: 'assistant', label: `Ask ${profile.firstName}'s assistant: "${q.trim()}"`, run: () => open('assistant', { ask: q.trim() }) }]
  }, [q, index, open])

  const go = (r) => {
    close()
    r.run()
  }

  let lastKind = null
  return (
    <div className="spot-scrim" onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <div className="spotlight glass" role="dialog" aria-label="Spotlight Search">
        <div className="spot-input">
          <Search size={20} />
          <input
            autoFocus
            enterKeyHint="go"
            aria-label="Spotlight Search"
            placeholder="Spotlight Search"
            value={q}
            onChange={(e) => { setQ(e.target.value); setI(0) }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setI((x) => Math.min(x + 1, results.length - 1)) }
              if (e.key === 'ArrowUp') { e.preventDefault(); setI((x) => Math.max(x - 1, 0)) }
              if (e.key === 'Enter' && results[i]) go(results[i])
            }}
          />
          <kbd className="spot-kbd">{/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K'}</kbd>
        </div>
        {q ? (
          <div className="spot-list scroll">
            {results.map((r, k) => {
              const head = r.top ? 'Top Hit' : r.kind
              const showHead = head !== lastKind
              lastKind = head
              return (
                <div key={k}>
                  {showHead && <div className="spot-head">{head === 'Ask' ? 'Siri Suggestions' : head}</div>}
                  <button className={'spot-row' + (k === i ? ' on' : '') + (r.top ? ' top' : '')} onPointerEnter={() => setI(k)} onClick={() => go(r)}>
                    <AppIcon id={r.id} size={r.top ? 34 : 24} />
                    <span>{r.label}{r.sub && <small> · {r.sub}</small>}</span>
                    {r.top && <em>{r.kind === 'Applications' ? 'Application' : r.kind}</em>}
                  </button>
                </div>
              )
            })}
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
