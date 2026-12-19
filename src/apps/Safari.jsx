import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCw, ExternalLink, Lock, Search, House, Plus, X, ShieldAlert, Music2 } from 'lucide-react'
import { profile as p } from '../data/profile'
import { watchYouTube, loadSpotifyApi, spotifyMeta, youtubeMeta, media } from '../system/media'

const ORIGIN = typeof location !== 'undefined' ? location.origin : ''
const MAP = `https://www.openstreetmap.org/export/embed.html?bbox=${p.coords.lon - 0.2}%2C${p.coords.lat - 0.15}%2C${p.coords.lon + 0.2}%2C${p.coords.lat + 0.15}&layer=mapnik`

// Bookmarks bar: only sites that really work inside the app.
const BOOKMARKS = [
  // Lofi Girl live streams (checked Dec 2026: live + embedding allowed). Live IDs can change; the player shows an "Open on YouTube" fallback if one stops working.
  { name: 'Lofi Radio', url: 'https://www.youtube.com/watch?v=rFZHOHl-L8A', color: '#ff0000', icon: '▶' },
  { name: 'Xmas Lofi', url: 'https://www.youtube.com/watch?v=4t4AQ15yj1M', color: '#c0392b', icon: '❄' },
  { name: 'Top Hits', url: 'https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M', color: '#1db954', icon: '♫' },
  { name: 'Wikipedia', url: 'https://en.m.wikipedia.org/wiki/Main_Page', color: '#333', icon: 'W' },
  { name: 'Map', url: MAP, color: '#7ebc6f', icon: '⌖' },
]

const FAVORITES = [
  ...BOOKMARKS,
  { name: 'YouTube', url: 'https://www.youtube.com', color: '#ff0000', icon: '▶' },
  { name: 'Spotify', url: 'https://open.spotify.com', color: '#1db954', icon: '♫' },
  { name: 'Example', url: 'https://example.com', color: '#5856d6' },
  ...p.projects.filter((x) => x.url).map((x) => ({ name: x.name, url: x.url, color: x.color[0] })),
  ...p.socials.map((s) => ({ name: s.label, url: s.url, color: '#0a66c2', external: true })),
]

// The YouTube and Spotify home pages can't be shown inside another site, so Safari draws its own
// home page for each, and every video / playlist on it plays right here in the embedded player.
const YT_VIDEOS = [
  // every one checked Dec 2026: plays and allows embedding
  { id: 'rFZHOHl-L8A', title: 'lofi hip hop radio 📚 beats to relax/study to', ch: 'Lofi Girl', cat: 'Lofi', live: true },
  { id: '4t4AQ15yj1M', title: 'christmas lofi radio 🎄 cozy ambience to relax to', ch: 'Lofi Girl', cat: 'Lofi', live: true },
  { id: 'CwPCy1GLS38', title: 'sad lofi radio ☔ beats for rainy days', ch: 'Lofi Girl', cat: 'Lofi', live: true },
  { id: 'VAlMDl00mYY', title: 'sleep lofi radio 🌌 relaxing music to sleep/dream to', ch: 'Lofi Girl', cat: 'Lofi', live: true },
  { id: '3PFJ9SETS4M', title: 'lofi house radio 🌅 lounge music to vibe/chill to', ch: 'Lofi Girl', cat: 'Lofi', live: true },
  { id: '1Tl2FtV06qo', title: 'asian lofi radio ⛩️ beats to relax/study to', ch: 'Lofi Girl', cat: 'Lofi', live: true },
  { id: '0muHFBSiybw', title: 'summer lofi radio ☀️ music to put you in a better mood', ch: 'Lofi Girl', cat: 'Lofi', live: true },
  { id: 'GSfT7H87zq4', title: 'synth ambient radio 🌌 deep space music to sleep to', ch: 'Lofi Girl', cat: 'Lofi', live: true },
  { id: 'BddP6PYo2gs', title: 'Kesariya - Brahmāstra', ch: 'Sony Music India', cat: 'Bollywood' },
  { id: 'gvyUuxdRdR4', title: 'Raataan Lambiyan - Shershaah', ch: 'Sony Music India', cat: 'Bollywood' },
  { id: 'ElZfdU54Cp8', title: 'Apna Bana Le - Bhediya', ch: 'Zee Music Company', cat: 'Bollywood' },
  { id: 'Umqb9KENgmk', title: 'Tum Hi Ho - Aashiqui 2', ch: 'T-Series', cat: 'Bollywood' },
  { id: 'sK7riqg2mr4', title: 'Agar Tum Saath Ho - Tamasha', ch: 'T-Series', cat: 'Bollywood' },
  { id: '8of5w7RgcTc', title: 'Pal Pal', ch: 'Afusic', cat: 'Bollywood' },
  { id: 'JGwWNGJdvx8', title: 'Ed Sheeran - Shape of You', ch: 'Ed Sheeran', cat: 'Global' },
  { id: 'lp-EO5I60KA', title: 'Ed Sheeran - Thinking Out Loud', ch: 'Ed Sheeran', cat: 'Global' },
  { id: 'kJQP7kiw5Fk', title: 'Luis Fonsi - Despacito ft. Daddy Yankee', ch: 'Luis Fonsi', cat: 'Global' },
  { id: 'OPf0YbXqDm0', title: 'Mark Ronson - Uptown Funk ft. Bruno Mars', ch: 'Mark Ronson', cat: 'Global' },
  { id: 'hT_nvWreIhg', title: 'OneRepublic - Counting Stars', ch: 'OneRepublic', cat: 'Global' },
  { id: 'RgKAFK5djSk', title: 'Wiz Khalifa - See You Again ft. Charlie Puth', ch: 'Wiz Khalifa', cat: 'Global' },
  { id: 'YQHsXMglC9A', title: 'Adele - Hello', ch: 'Adele', cat: 'Global' },
  { id: '09R8_2nJtjg', title: 'Maroon 5 - Sugar', ch: 'Maroon 5', cat: 'Global' },
  { id: '60ItHLz5WEA', title: 'Alan Walker - Faded', ch: 'Alan Walker', cat: 'Global' },
  { id: 'fJ9rUzIMcZQ', title: 'Queen - Bohemian Rhapsody', ch: 'Queen', cat: 'Global' },
  { id: 'vGJTaP6anOU', title: "Elvis Presley - Can't Help Falling In Love", ch: 'Elvis Presley', cat: 'Global' },
]
const SP_LISTS = [
  { id: '37i9dQZF1DXcBWIGoYBM5M', name: 'Today’s Top Hits', color: '#1db954', img: 'https://i.scdn.co/image/ab67706f00000002cfa356453951f3504f0e4f41' },
  { id: '37i9dQZF1DX0XUfTFmNBRM', name: 'Hot Hits Hindi', color: '#e8115b', img: 'https://i.scdn.co/image/ab67706f0000000258cd57f05820580b88ad0c3f' },
  { id: '37i9dQZEVXbLZ52XmnySJg', name: 'Top 50 - India', color: '#2d46b9', img: 'https://charts-images.scdn.co/assets/locale_en/regional/daily/region_in_default.jpg' },
  { id: '37i9dQZEVXbMDoHDwVN2tF', name: 'Top 50 - Global', color: '#509bf5', img: 'https://charts-images.scdn.co/assets/locale_en/regional/daily/region_global_default.jpg' },
  { id: '37i9dQZF1DXdpQPPZq3F7n', name: 'Bollywood Mush', color: '#af2896', img: 'https://i.scdn.co/image/ab67706f00000002164c38af269ce895fc154a45' },
  { id: '37i9dQZF1DWWQRwui0ExPn', name: 'lofi beats', color: '#8c67ab', img: 'https://i.scdn.co/image/ab67706f00000002266beb50b0032b0f140a749e' },
  { id: '37i9dQZF1DX4WYpdgoIcn6', name: 'Chill Hits', color: '#27856a', img: 'https://i.scdn.co/image/ab67706f000000020408713c731caaf1f800615a' },
  { id: '37i9dQZF1DX4sWSpwq3LiO', name: 'Peaceful Piano', color: '#4a7c9b', img: 'https://i.scdn.co/image/ab67706f0000000270e1fb7db7b45809d6a80377' },
  { id: '37i9dQZF1DWXRqgorJj26U', name: 'Rock Classics', color: '#b49bc8', img: 'https://i.scdn.co/image/ab67706f00000002694bf33281695f3b7542a09a' },
  { id: '37i9dQZF1DX0XUsuxWHRQd', name: 'RapCaviar', color: '#e13300', img: 'https://i.scdn.co/image/ab67706f0000000286f86265bd52c98d3a266724' },
]

// Big sites that refuse to be shown inside another website. We show a clean card instead of a blank page.
const BLOCKED = ['google.com', 'github.com', 'linkedin.com', 'instagram.com', 'facebook.com', 'x.com', 'twitter.com', 'reddit.com', 'amazon.com', 'amazon.in', 'netflix.com', 'chatgpt.com', 'openai.com', 'whatsapp.com', 'pinterest.com', 'tiktok.com', 'stackoverflow.com', 'medium.com', 'flipkart.com', 'discord.com', 'twitch.tv', 'spotify.com', 'apple.com', 'microsoft.com', 'notion.so', 'figma.com', 'canva.com', 'dribbble.com', 'behance.net', 'claude.ai']

function toUrl(input) {
  const t = input.trim()
  if (!t) return ''
  if (/^spotify:/i.test(t)) return t
  if (/^https?:\/\//i.test(t)) return t
  const map = t.match(/^maps?\s+(.+)/i)
  if (map) return `https://maps.google.com/maps?q=${encodeURIComponent(map[1])}&output=embed`
  if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(t)) return 'https://' + t
  return `https://en.m.wikipedia.org/w/index.php?search=${encodeURIComponent(t)}`
}

const secs = (t) => {
  if (!t) return 0
  if (/^\d+$/.test(t)) return +t
  const m = t.match(/(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?/)
  return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0
}

// Turns any link into something that can play / show inside the app.
function resolve(url) {
  if (!url) return { kind: 'start' }
  if (/^spotify:/i.test(url)) return { kind: 'spotify', uri: url, label: 'Spotify', link: `https://open.spotify.com/${url.split(':').slice(1).join('/')}` }
  let u
  try { u = new URL(url) } catch { return { kind: 'blocked', host: url, label: url } }
  const h = u.hostname.replace(/^(www|m|music)\./, '')

  if (h === 'youtu.be' || h === 'youtube.com' || h === 'youtube-nocookie.com') {
    const id = h === 'youtu.be' ? u.pathname.slice(1).split('/')[0] : u.searchParams.get('v') || (u.pathname.match(/^\/(shorts|live|embed)\/([\w-]{6,})/) || [])[2]
    const list = u.searchParams.get('list')
    const q = new URLSearchParams({ enablejsapi: '1', origin: ORIGIN, autoplay: '1', playsinline: '1', rel: '0' })
    const start = secs(u.searchParams.get('t') || u.searchParams.get('start'))
    if (start) q.set('start', start)
    if (list) q.set('list', list)
    if (id && id !== 'videoseries') return { kind: 'youtube', id, src: `https://www.youtube.com/embed/${id}?${q}`, label: 'YouTube' }
    if (list) return { kind: 'youtube', src: `https://www.youtube.com/embed/videoseries?${q}`, label: 'YouTube' }
    return { kind: 'ythome', label: 'YouTube', q: u.searchParams.get('search_query') || '' }
  }
  if (h === 'open.spotify.com') {
    const m = u.pathname.match(/(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]+)/)
    if (m) return { kind: 'spotify', uri: `spotify:${m[1]}:${m[2]}`, label: 'Spotify', link: url }
    return { kind: 'sphome', label: 'Spotify' }
  }
  if (h === 'vimeo.com') {
    const m = u.pathname.match(/^\/(\d+)/)
    if (m) return { kind: 'page', src: `https://player.vimeo.com/video/${m[1]}?autoplay=1`, label: 'Vimeo' }
  }
  if (h === 'codepen.io') {
    const m = u.pathname.match(/^\/([^/]+)\/(pen|full|details)\/(\w+)/)
    if (m) return { kind: 'page', src: `https://codepen.io/${m[1]}/embed/${m[3]}?default-tab=result`, label: 'CodePen' }
  }
  if (h === 'loom.com') {
    const m = u.pathname.match(/^\/share\/(\w+)/)
    if (m) return { kind: 'page', src: `https://www.loom.com/embed/${m[1]}`, label: 'Loom' }
  }
  if (h === 'maps.google.com' || (/^google\.[a-z.]+$/.test(h) && u.pathname.startsWith('/maps'))) {
    if (u.searchParams.get('output') === 'embed' || u.pathname.startsWith('/maps/embed')) return { kind: 'page', src: url, label: 'Maps' }
    const place = u.searchParams.get('q') || decodeURIComponent((u.pathname.match(/\/maps\/(?:search|place)\/([^/@]+)/) || [])[1] || '').replace(/\+/g, ' ')
    if (place) return { kind: 'page', src: `https://maps.google.com/maps?q=${encodeURIComponent(place)}&output=embed`, label: 'Maps' }
  }
  if (BLOCKED.some((b) => h === b || h.endsWith('.' + b))) return { kind: 'blocked', host: h, label: h }
  return { kind: 'page', src: url, label: h }
}

let tabSeq = 1
const newTab = (url = '') => ({ id: tabSeq++, hist: [url], i: 0, reload: 0 })

export default function Safari({ win, sys }) {
  const wifi = sys.state.settings.wifi
  const [tabs, setTabs] = useState(() => [newTab()])
  const [active, setActive] = useState(() => tabs[0].id)
  const [input, setInput] = useState('')
  const tab = tabs.find((t) => t.id === active) || tabs[0]
  const url = tab.hist[tab.i]

  const patch = (id, fn) => setTabs((ts) => ts.map((t) => (t.id === id ? fn(t) : t)))
  const go = (raw, id = tab.id) => {
    const u = toUrl(raw)
    patch(id, (t) => { const hist = [...t.hist.slice(0, t.i + 1), u]; return { ...t, hist, i: hist.length - 1 } })
  }
  const addTab = () => { const t = newTab(); setTabs((ts) => [...ts, t]); setActive(t.id) }
  const closeTab = (id) => {
    if (tabs.length === 1) { const t = newTab(); setTabs([t]); setActive(t.id); return }
    const idx = tabs.findIndex((t) => t.id === id)
    const rest = tabs.filter((t) => t.id !== id)
    setTabs(rest)
    if (id === tab.id) setActive(rest[Math.max(0, idx - 1)].id)
  }

  useEffect(() => {
    const u = win.props?.url
    if (!u) return
    if (!url) return go(u) // empty tab: use it
    const t = newTab(toUrl(u)) // otherwise open it in a new tab, like a real browser
    setTabs((ts) => [...ts, t])
    setActive(t.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [win.nonce])
  useEffect(() => setInput(url), [url, tab.id])
  // the Now Playing widget can ask to jump to the tab that's playing
  useEffect(() => {
    const f = (e) => e.detail?.winId === win.id && setActive(e.detail.tabId)
    window.addEventListener('tos:sf-tab', f)
    return () => window.removeEventListener('tos:sf-tab', f)
  }, [win.id])

  const r = resolve(url)
  const openUrl = r.link || url

  return (
    <div className="safari">
      {tabs.length > 1 && (
        <div className="sf-tabs">
          {tabs.map((t) => {
            const tr = resolve(t.hist[t.i])
            return (
              <div key={t.id} className={'sf-tab' + (t.id === tab.id ? ' on' : '')} onClick={() => setActive(t.id)}>
                {(tr.kind === 'youtube' || tr.kind === 'spotify') && <Music2 size={11} />}
                <span>{tr.kind === 'start' ? 'Start Page' : tr.label}</span>
                <button onClick={(e) => { e.stopPropagation(); closeTab(t.id) }} aria-label="Close tab"><X size={11} /></button>
              </div>
            )
          })}
        </div>
      )}
      <div className="sf-bar">
        <button onClick={() => patch(tab.id, (t) => ({ ...t, i: t.i - 1 }))} disabled={tab.i === 0} aria-label="Back"><ChevronLeft size={18} /></button>
        <button onClick={() => patch(tab.id, (t) => ({ ...t, i: t.i + 1 }))} disabled={tab.i >= tab.hist.length - 1} aria-label="Forward"><ChevronRight size={18} /></button>
        <button onClick={() => go('')} aria-label="Home"><House size={15} /></button>
        <form className="sf-url" onSubmit={(e) => { e.preventDefault(); go(input) }}>
          {url ? <Lock size={12} /> : <Search size={12} />}
          <input value={input} onChange={(e) => setInput(e.target.value)} onFocus={(e) => e.target.select()} placeholder="Search, or paste a YouTube / Spotify link" />
        </form>
        <button onClick={() => patch(tab.id, (t) => ({ ...t, reload: t.reload + 1 }))} aria-label="Reload"><RotateCw size={15} /></button>
        {url && <a href={openUrl} target="_blank" rel="noreferrer" title="Open in a real tab"><ExternalLink size={15} /></a>}
        <button onClick={addTab} aria-label="New tab"><Plus size={16} /></button>
      </div>
      <div className="sf-bookmarks">
        {BOOKMARKS.map((b) => (
          <button key={b.name} onClick={() => go(b.url)}>
            <i style={{ background: b.color }}>{b.icon}</i>{b.name}
          </button>
        ))}
      </div>
      <div className="sf-page">
        {!wifi && (
          <div className="sf-offline sf-over">
            <div className="sf-dino">🦖</div>
            <h2>You Are Not Connected to the Internet</h2>
            <p>Someone turned off the Wi-Fi in Control Center. Turn it back on to keep browsing.</p>
            <button className="btn primary" onClick={() => sys.setSetting({ wifi: true })}>Turn Wi-Fi On</button>
          </div>
        )}
        {wifi && tabs.map((t) => (
          <TabPage key={t.id} tab={t} on={t.id === tab.id} winId={win.id} go={(u) => go(u, t.id)} />
        ))}
      </div>
    </div>
  )
}

function TabPage({ tab, on, winId, go }) {
  const url = tab.hist[tab.i]
  const r = resolve(url)
  const mkey = `sf-${winId}-${tab.id}`
  return (
    <div className={'sf-tabpage' + (on ? '' : ' off')}>
      {r.kind === 'start' && <StartPage go={go} />}
      {r.kind === 'blocked' && <Blocked r={r} url={url} />}
      {r.kind === 'youtube' && <YouTube key={r.src + tab.reload} r={r} url={url} mkey={mkey} winId={winId} tabId={tab.id} />}
      {r.kind === 'spotify' && <Spotify key={r.uri + tab.reload} r={r} mkey={mkey} winId={winId} tabId={tab.id} />}
      {r.kind === 'ythome' && <YtHome q={r.q} go={go} />}
      {r.kind === 'sphome' && <SpHome go={go} />}
      {r.kind === 'page' && <Page key={r.src + tab.reload} r={r} url={url} />}
    </div>
  )
}

function StartPage({ go }) {
  const [txt, setTxt] = useState('')
  return (
    <div className="sf-start scroll">
      <h2>Favorites</h2>
      <div className="sf-favs">
        {FAVORITES.map((f) => (
          <button key={f.name} onClick={() => (f.external ? window.open(f.url, '_blank') : go(f.url))}>
            <span style={{ background: f.color }}>{f.icon || f.name[0]}</span>
            {f.name}
          </button>
        ))}
      </div>
      <form className="sf-paste" onSubmit={(e) => { e.preventDefault(); txt.trim() && go(txt) }}>
        <Music2 size={16} />
        <input value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Paste a YouTube or Spotify link to play it here" />
        <button className="btn primary">Play</button>
      </form>
      <div className="sf-note">
        <b>Good to know</b>
        <p>YouTube videos, Spotify songs, Wikipedia, maps (type <i>map Paris</i>), Vimeo and CodePen open right here. While music plays, a Now Playing widget shows on the home screen. Sites like Google, GitHub or Instagram don't allow being shown inside other sites, so they open in a new tab.</p>
      </div>
    </div>
  )
}

// Live YouTube search goes through our own /api/youtube-search (the API key stays on the server).
// Answers are kept for the session so the same search never costs quota twice.
const ytCache = new Map()
const ytNorm = (t) => t.replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 80)
async function ytSearch(q) {
  if (ytCache.has(q)) return ytCache.get(q)
  try {
    const r = await fetch(`/api/youtube-search?q=${encodeURIComponent(q)}`)
    const j = r.headers.get('content-type')?.includes('json') ? await r.json() : null
    const out = j && !j.fallback && Array.isArray(j.items) ? { items: j.items } : { fallback: j?.reason || 'off' }
    if (out.items || out.fallback === 'quota' || out.fallback === 'nokey') ytCache.set(q, out)
    return out
  } catch {
    return { fallback: 'off' }
  }
}
const YT_FALLBACK = {
  quota: 'Live YouTube search has hit its free daily limit, it comes back tomorrow.',
  busy: 'Searching a bit too fast, try again in a minute.',
}

function YtHome({ q, go }) {
  const [txt, setTxt] = useState(q)
  const f = txt.trim().toLowerCase()
  const [cat, setCat] = useState('All')
  const [live, setLive] = useState(null) // { q, items } | { q, fallback } | { q, loading }
  const cats = ['All', ...new Set(YT_VIDEOS.map((v) => v.cat))]
  const list = YT_VIDEOS.filter((v) => (cat === 'All' || v.cat === cat) && (!f || (v.title + ' ' + v.ch).toLowerCase().includes(f)))
  const run = (t) => {
    const nq = ytNorm(t)
    if (nq.length < 2) return
    setCat('All')
    setLive({ q: nq, loading: true })
    ytSearch(nq).then((r) => setLive((cur) => (cur?.q === nq ? { q: nq, ...r } : cur)))
  }
  useEffect(() => { if (q && !/youtu\.?be/i.test(q)) run(q) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const submit = (e) => {
    e.preventDefault()
    const t = txt.trim()
    if (/youtu\.?be/i.test(t)) go(t) // a pasted video link plays right here
    else run(t)
  }
  const edit = (v) => {
    setTxt(v)
    if (live && ytNorm(v) !== live.q) setLive(null) // typing again goes back to the quick local filter
  }
  const showLive = live && (live.loading || live.items)
  const note = live?.fallback ? YT_FALLBACK[live.fallback] || 'Live YouTube search isn\'t available right now.' : null
  const card = (v) => (
    <button key={v.id} className="yt-card" onClick={() => go(`https://www.youtube.com/watch?v=${v.id}`)}>
      <span className="yt-thumb">
        <img src={v.thumb || `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" loading="lazy" />
        {v.live && <i>LIVE</i>}
      </span>
      <b>{v.title}</b>
      <small>{v.ch}</small>
    </button>
  )
  return (
    <div className="yt-home scroll">
      <form className="yt-top" onSubmit={submit}>
        <span className="yt-logo"><b>▶</b>YouTube</span>
        <input value={txt} onChange={(e) => edit(e.target.value)} placeholder="Search YouTube, or paste a link" />
        <button className="yt-go" aria-label="Search"><Search size={16} /></button>
      </form>
      <div className="yt-chips">
        {cats.map((c) => <button key={c} type="button" className={!showLive && c === cat ? 'on' : ''} onClick={() => { setLive(null); setTxt(''); setCat(c) }}>{c === 'Lofi' ? 'Lofi Live' : c}</button>)}
      </div>
      {note && <p className="yt-note">{note}{list.length ? ' Showing matches from the list below.' : ''}</p>}
      {showLive ? (
        <div className="yt-grid">
          {live.loading
            ? Array.from({ length: 8 }, (_, i) => <div key={i} className="yt-card yt-skel"><span className="yt-thumb" /><b /><small /></div>)
            : live.items.map(card)}
        </div>
      ) : (
        <div className="yt-grid">{list.map(card)}</div>
      )}
      {showLive && !live.loading && !live.items.length && <p className="yt-more">No videos found for "{live.q}".</p>}
      {f && !/youtu\.?be/i.test(f) && !showLive && (
        <p className="yt-more">
          {list.length ? (live ? 'Want something else?' : 'Press Enter to search all of YouTube.') : live ? `Nothing here for "${txt.trim()}".` : `Press Enter to search YouTube for "${txt.trim()}".`}{' '}
          {live && <>Copy any video's link from YouTube and paste it above, it plays right here.{' '}
          <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(txt.trim())}`} target="_blank" rel="noreferrer">Search on YouTube ↗</a></>}
        </p>
      )}
    </div>
  )
}

function SpHome({ go }) {
  const [thumbs, setThumbs] = useState({})
  const [txt, setTxt] = useState('')
  useEffect(() => {
    let dead = false
    SP_LISTS.forEach((l) => spotifyMeta(`https://open.spotify.com/playlist/${l.id}`).then((m) => !dead && m?.thumb && setThumbs((t) => ({ ...t, [l.id]: m.thumb }))))
    return () => { dead = true }
  }, [])
  const hour = new Date().getHours()
  return (
    <div className="sp-home scroll">
      <h2>{hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'}</h2>
      <form className="sp-paste" onSubmit={(e) => { e.preventDefault(); /spotify/i.test(txt) && go(txt.trim()) }}>
        <Search size={15} />
        <input value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Paste a Spotify song, album or playlist link" />
      </form>
      <div className="sp-grid">
        {SP_LISTS.map((l) => (
          <button key={l.id} className="sp-card" onClick={() => go(`https://open.spotify.com/playlist/${l.id}`)}>
            <span className="sp-cover" style={{ background: l.color }}>
              {thumbs[l.id] || l.img ? <img src={thumbs[l.id] || l.img} alt="" /> : <Music2 size={28} />}
            </span>
            <b>{l.name}</b>
            <small>Playlist · Spotify</small>
          </button>
        ))}
      </div>
    </div>
  )
}

function Blocked({ r, url }) {
  return (
    <div className="sf-card-wrap">
      <div className="sf-card glass">
        <img src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(r.host)}&sz=64`} alt="" onError={(e) => { e.currentTarget.style.display = 'none' }} />
        <h3>{r.host}</h3>
        <p>
          {r.tip === 'yt' ? 'The YouTube home page can\'t open inside other sites. Open a video, copy its link and paste it here. It will play right in this window.'
            : r.tip === 'sp' ? 'Paste a Spotify song, album or playlist link and it will play right here.'
            : 'This site doesn\'t allow being shown inside other websites. It opens fine in a new tab.'}
        </p>
        <a className="btn primary" href={url} target="_blank" rel="noreferrer">Open in new tab <ExternalLink size={12} /></a>
        <small><ShieldAlert size={11} /> Their rule, not a bug</small>
      </div>
    </div>
  )
}

function Page({ r, url }) {
  const [loading, setLoading] = useState(true)
  const [slow, setSlow] = useState(false)
  useEffect(() => { const t = setTimeout(() => setSlow(true), 4000); return () => clearTimeout(t) }, [])
  return (
    <>
      {loading && <div className="sf-progress" />}
      <iframe
        src={r.src}
        title={r.label}
        onLoad={() => setLoading(false)}
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      />
      {!loading && <a className="sf-chip" href={url} target="_blank" rel="noreferrer">Blank page? Open in new tab ↗</a>}
      {slow && loading && (
        <div className="sf-blocked glass">
          Page not showing? <b>{r.label}</b> may block embedding.
          <a className="btn primary" href={url} target="_blank" rel="noreferrer">Open in new tab <ExternalLink size={12} /></a>
          <button className="btn ghost" onClick={() => setSlow(false)}>Dismiss</button>
        </div>
      )}
    </>
  )
}

function YouTube({ r, url, mkey, winId, tabId }) {
  const ref = useRef()
  const [err, setErr] = useState(null)
  useEffect(() => {
    let dead = false
    const bm = BOOKMARKS.find((b) => b.url === url)
    const stop = watchYouTube(mkey, ref.current, {
      source: 'youtube', title: bm?.name || 'YouTube video', artist: 'YouTube', url, winId, tabId,
      thumb: r.id ? `https://i.ytimg.com/vi/${r.id}/mqdefault.jpg` : '',
    }, (code) => setErr(code ?? 'x'))
    // The title shows right away, even if the browser blocks autoplay and the player stays quiet.
    youtubeMeta(url).then((m) => !dead && m && media.update(mkey, m))
    return () => { dead = true; stop() }
  }, [mkey, r.id, url, winId, tabId])
  const watch = url.replace(/^https?:\/\/(www\.)?youtube-nocookie\.com/, 'https://www.youtube.com')
  return (
    <div className="sf-media sf-yt">
      <iframe ref={ref} src={r.src} title="YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
      {err !== null ? (
        <div className="sf-card-wrap">
          <div className="sf-card glass">
            <div className="sf-yt-badge">▶</div>
            <h3>This video can't play here</h3>
            <p>{err === 101 || err === 150 || err === 153 ? 'The owner of this video doesn\'t allow it to play on other websites.' : 'It may be private, removed, or a live stream that has ended.'} It still opens fine on YouTube.</p>
            <a className="btn primary" href={watch} target="_blank" rel="noreferrer">Open on YouTube <ExternalLink size={12} /></a>
          </div>
        </div>
      ) : (
        <a className="sf-chip" href={watch} target="_blank" rel="noreferrer">Not playing? Open on YouTube ↗</a>
      )}
    </div>
  )
}

function Spotify({ r, mkey, winId, tabId }) {
  const box = useRef()
  const [err, setErr] = useState(false)
  useEffect(() => {
    let dead = false
    let ctl
    media.update(mkey, { source: 'spotify', title: 'Spotify', artist: 'Spotify', url: r.link, winId, tabId })
    spotifyMeta(r.link).then((m) => !dead && m && media.update(mkey, { title: m.title, thumb: m.thumb }))
    loadSpotifyApi().then((API) => {
      if (dead || !box.current) return
      const el = document.createElement('div')
      box.current.appendChild(el)
      API.createController(el, { uri: r.uri, width: '100%', height: '100%' }, (c) => {
        if (dead) return c.destroy()
        ctl = c
        let started = false // resume() does nothing before the first play()
        media.register(mkey, { play: () => (started ? c.resume() : c.play()), pause: () => c.pause() })
        c.addListener('playback_update', (e) => {
          const d = e?.data || {}
          if (d.isBuffering) return
          if (!d.isPaused) started = true
          media.update(mkey, { playing: !d.isPaused })
        })
      })
    }).catch(() => !dead && setErr(true))
    return () => { dead = true; media.unregister(mkey); try { ctl?.destroy() } catch { /* ignore */ } }
  }, [mkey, r.uri, r.link, winId, tabId])
  return (
    <div className="sf-media sf-sp" ref={box}>
      {err && <div className="sf-card-wrap"><div className="sf-card glass"><h3>Spotify didn't load</h3><p>Check your connection, or open it on Spotify.</p><a className="btn primary" href={r.link} target="_blank" rel="noreferrer">Open Spotify <ExternalLink size={12} /></a></div></div>}
    </div>
  )
}
