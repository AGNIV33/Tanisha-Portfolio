import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCw, ExternalLink, Lock, Search, House } from 'lucide-react'
import { profile as p } from '../data/profile'

// Sites that allow being shown inside a frame work here. Others (Google, GitHub, LinkedIn…) block it,
// so we always offer an "open in a real tab" escape hatch.
const FAVORITES = [
  { name: 'Wikipedia', url: 'https://en.m.wikipedia.org/wiki/Main_Page', color: '#333' },
  { name: 'Map', url: `https://www.openstreetmap.org/export/embed.html?bbox=${p.coords.lon - 0.2}%2C${p.coords.lat - 0.15}%2C${p.coords.lon + 0.2}%2C${p.coords.lat + 0.15}&layer=mapnik`, color: '#7ebc6f' },
  { name: 'Lofi Radio', url: 'https://www.youtube.com/embed/jfKfPfyJRdk', color: '#ff0000' },
  { name: 'Example', url: 'https://example.com', color: '#5856d6' },
  ...p.projects.filter((x) => x.url).map((x) => ({ name: x.name, url: x.url, color: x.color[0] })),
  ...p.socials.map((s) => ({ name: s.label, url: s.url, color: '#0a66c2', external: true })),
]

function toUrl(input) {
  const t = input.trim()
  if (!t) return ''
  if (/^https?:\/\//i.test(t)) return t
  if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(t)) return 'https://' + t
  return `https://en.m.wikipedia.org/w/index.php?search=${encodeURIComponent(t)}`
}

export default function Safari({ win, sys }) {
  const wifi = sys.state.settings.wifi
  const [hist, setHist] = useState([''])
  const [i, setI] = useState(0)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [slow, setSlow] = useState(false)
  const [reload, setReload] = useState(0)
  const timer = useRef()
  const url = hist[i]

  const go = (raw) => {
    const u = toUrl(raw)
    const h = [...hist.slice(0, i + 1), u]
    setHist(h)
    setI(h.length - 1)
    setInput(u)
  }

  useEffect(() => {
    if (win.props?.url) go(win.props.url)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [win.nonce])

  useEffect(() => {
    setInput(url)
    if (!url) return
    setLoading(true)
    setSlow(false)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setSlow(true), 3500)
    return () => clearTimeout(timer.current)
  }, [url, reload])

  const host = url ? new URL(url).hostname.replace(/^www\./, '') : ''

  return (
    <div className="safari">
      <div className="sf-bar">
        <button onClick={() => i > 0 && setI(i - 1)} disabled={i === 0}><ChevronLeft size={18} /></button>
        <button onClick={() => i < hist.length - 1 && setI(i + 1)} disabled={i >= hist.length - 1}><ChevronRight size={18} /></button>
        <button onClick={() => go('')} aria-label="Home"><House size={15} /></button>
        <form className="sf-url" onSubmit={(e) => { e.preventDefault(); go(input) }}>
          {url ? <Lock size={12} /> : <Search size={12} />}
          <input value={input} onChange={(e) => setInput(e.target.value)} onFocus={(e) => e.target.select()} placeholder="Search or enter website name" />
        </form>
        <button onClick={() => setReload((r) => r + 1)} aria-label="Reload"><RotateCw size={15} className={loading ? 'spin' : ''} /></button>
        {url && <a href={url} target="_blank" rel="noreferrer" title="Open in a real tab"><ExternalLink size={15} /></a>}
      </div>
      {loading && url && <div className="sf-progress" />}
      <div className="sf-page">
        {!wifi ? (
          <div className="sf-offline">
            <div className="sf-dino">🦖</div>
            <h2>You Are Not Connected to the Internet</h2>
            <p>Someone turned off the Wi-Fi in Control Center. Turn it back on to keep browsing.</p>
            <button className="btn primary" onClick={() => sys.setSetting({ wifi: true })}>Turn Wi-Fi On</button>
          </div>
        ) : !url ? (
          <div className="sf-start scroll">
            <h2>Favorites</h2>
            <div className="sf-favs">
              {FAVORITES.map((f) => (
                <button key={f.name} onClick={() => (f.external ? window.open(f.url, '_blank', 'noopener') : go(f.url))}>
                  <span style={{ background: f.color }}>{f.name[0]}</span>
                  {f.name}
                </button>
              ))}
            </div>
            <div className="sf-note">
              <b>Good to know</b>
              <p>This is a real browser window. Type a website or search Wikipedia. Some sites (Google, GitHub, LinkedIn, Instagram) don't allow being shown inside other sites, so use the ↗ button to open them in a new tab.</p>
            </div>
          </div>
        ) : (
          <>
            <iframe
              key={url + reload}
              src={url}
              title={host}
              onLoad={() => { setLoading(false); clearTimeout(timer.current) }}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation"
              allow="autoplay; encrypted-media; picture-in-picture"
            />
            {!slow && !loading && (
              <a className="sf-chip" href={url} target="_blank" rel="noreferrer">Blank page? Open in new tab ↗</a>
            )}
            {slow && loading && (
              <div className="sf-blocked glass">
                Page not showing? <b>{host}</b> may block embedding.
                <a className="btn primary" href={url} target="_blank" rel="noreferrer">Open in new tab <ExternalLink size={12} /></a>
                <button className="btn ghost" onClick={() => setSlow(false)}>Dismiss</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
