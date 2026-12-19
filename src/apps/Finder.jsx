import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Folder, FileText, Award, Briefcase, Image, LayoutGrid, List, Trash2, AppWindow, Lock, ExternalLink, Code2, Download, Monitor } from 'lucide-react'
import AppIcon from '../components/AppIcon'
import { Badge } from '../components/QuickLook'
import { APPS } from './registry'
import { profile as p } from '../data/profile'
import { sounds } from '../system/sounds'

const SECRETS = [
  { name: 'diary.txt', text: "Dear diary,\nToday someone found my hidden folder. They're clearly detail-oriented.\nThey should probably hire me. Or at least say hi in the guestbook. 💌" },
  { name: 'konami.txt', text: 'Psst… on the desktop, press: ↑ ↑ ↓ ↓ ← → ← → B A' },
  { name: 'future_plans.md', text: '1. Build things people love\n2. Learn something new every week\n3. Adopt a dog named Pixel\n4. Run a business one day (placeholder)' },
  { name: 'dont_open.exe', exe: true },
]

function FileIcon({ kind, color }) {
  const map = { folder: Folder, doc: FileText, cert: Award, project: Briefcase, image: Image, lock: Lock }
  const I = map[kind] || FileText
  return (
    <div className={'f-icon f-' + kind} style={color ? { '--fc': color } : undefined}>
      <I size={34} strokeWidth={1.5} />
    </div>
  )
}

export default function Finder({ win, sys }) {
  const [path, setPath] = useState(win.props?.path || 'Projects')
  const [hist, setHist] = useState([path])
  const [hi, setHi] = useState(0)
  const [view, setView] = useState('grid')
  const [sel, setSel] = useState(win.props?.select || null)
  const { open, ui, state } = sys

  useEffect(() => {
    if (win.props?.path) go(win.props.path)
    if (win.props?.select) setSel(win.props.select)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [win.nonce])

  function go(to) {
    if (to === path) return
    const h = [...hist.slice(0, hi + 1), to]
    setHist(h)
    setHi(h.length - 1)
    setPath(to)
    setSel(null)
  }
  const nav = (d) => {
    const n = hi + d
    if (n < 0 || n >= hist.length) return
    setHi(n)
    setPath(hist[n])
    setSel(null)
  }

  const side = [
    ['Favorites', [['Desktop', Monitor], ['Applications', AppWindow], ['Documents', FileText], ['Projects', Briefcase], ['Certificates', Award], ['Photos', Image]]],
    ['Locations', [['Bin', Trash2], ...(state.showHidden ? [['.secrets', Lock]] : [])]],
  ]

  let items = []
  if (path === 'Projects') items = p.projects.map((x) => ({ key: x.id, name: x.name, kind: 'project', color: x.color[0], open: () => setSel(x.id), meta: x.category }))
  if (path === 'Certificates') items = p.certificates.map((c) => ({ key: c.name, name: c.name, kind: 'cert', color: c.color, open: () => ui({ quicklook: { title: c.name, kind: 'cert', data: c } }), meta: c.issuer, cert: c }))
  if (path === 'Applications') items = Object.keys(APPS).map((id) => ({ key: id, name: APPS[id].title, app: id, open: () => open(id), meta: 'Application' }))
  if (path === 'Desktop') items = ['resume', 'projects', 'certificates', 'timeline', 'guestbook'].map((id) => ({ key: id, name: id === 'resume' ? 'Resume.pdf' : APPS[id].title, app: id, open: () => open(id), meta: 'Alias' }))
  if (path === 'Documents')
    items = [
      { key: 'resume', name: 'Resume.pdf', kind: 'doc', open: () => ui({ recruiter: true }), meta: 'PDF Document' },
      { key: 'about', name: 'About Me.txt', kind: 'doc', open: () => open('about'), meta: 'Text' },
      { key: 'blog', name: 'Blog Posts', kind: 'folder', open: () => open('notes'), meta: 'Folder' },
      { key: 'timeline', name: 'My Journey', kind: 'folder', open: () => open('timeline'), meta: 'Folder' },
    ]
  if (path === 'Photos') items = p.photos.map((ph, i) => ({ key: i, name: ph.caption + '.jpg', thumb: ph.src.includes('res.cloudinary.com') ? ph.src.replace('/image/upload/', '/image/upload/w_240,c_limit/') : ph.src.replace('/1600/1000', '/240/160'), open: () => open('photos', { index: i }), meta: 'JPEG image' }))
  if (path === 'Bin') items = [{ key: 'bin', name: 'Open Bin', app: 'trash', open: () => open('trash'), meta: '' }]
  if (path === '.secrets')
    items = SECRETS.map((f) => ({
      key: f.name, name: f.name, kind: f.exe ? 'lock' : 'doc', meta: f.exe ? 'Application' : 'Secret',
      open: () => (f.exe ? (sounds.error(), ui({ bsod: true })) : ui({ quicklook: { title: f.name, kind: 'text', data: f.text } })),
    }))

  const project = path === 'Projects' && p.projects.find((x) => x.id === sel)

  return (
    <div className="finder">
      <aside className="f-side">
        {side.map(([h, list]) => (
          <div key={h}>
            <small>{h}</small>
            {list.map(([name, I]) => (
              <button key={name} className={path === name ? 'on' : ''} onClick={() => go(name)}>
                <I size={15} /> {name}
              </button>
            ))}
          </div>
        ))}
      </aside>
      <section className="f-main">
        <div className="f-toolbar">
          <button onClick={() => nav(-1)} disabled={hi === 0}><ChevronLeft size={17} /></button>
          <button onClick={() => nav(1)} disabled={hi >= hist.length - 1}><ChevronRight size={17} /></button>
          <b>{path}</b>
          <div className="seg">
            <button className={view === 'grid' ? 'on' : ''} onClick={() => setView('grid')}><LayoutGrid size={14} /></button>
            <button className={view === 'list' ? 'on' : ''} onClick={() => setView('list')}><List size={14} /></button>
          </div>
        </div>
        <div className="f-content">
          <div className={'f-items ' + view}>
            {items.map((it) => (
              <button
                key={it.key}
                className={'f-item' + (sel === it.key ? ' sel' : '')}
                onClick={() => { setSel(it.key); it.open() }}
                onKeyDown={(e) => e.key === 'Enter' && it.open()}
              >
                {it.app ? <AppIcon id={it.app} size={view === 'grid' ? 52 : 22} /> : it.thumb ? <img className="f-thumb" src={it.thumb} alt="" loading="lazy" /> : it.cert && view === 'grid' ? <div className="f-badge"><Badge cert={it.cert} /></div> : <FileIcon kind={it.kind} color={it.color} />}
                <span>{it.name}</span>
                {view === 'list' && <em>{it.meta}</em>}
              </button>
            ))}
          </div>
          {project && (
            <div className="f-preview">
              <div className="f-prev-art" style={{ background: `linear-gradient(135deg, ${project.color[0]}, ${project.color[1]})` }}>
                <Briefcase size={40} />
              </div>
              <h3>{project.name}</h3>
              <small>{project.category} · {project.year}</small>
              <p>{project.description}</p>
              <div className="chips">{project.tech.map((t) => <span className="chip" key={t}>{t}</span>)}</div>
              <div className="f-prev-btns">
                {project.url && <button className="btn primary" onClick={() => open('safari', { url: project.url })}><ExternalLink size={13} /> Open in Safari</button>}
                {project.repo && <a className="btn" href={project.repo} target="_blank" rel="noreferrer"><Code2 size={13} /> Code</a>}
                <button className="btn" onClick={() => open('store', { highlight: project.id })}><Download size={13} /> Get in Store</button>
              </div>
            </div>
          )}
        </div>
        <div className="f-status">{items.length} items{path === 'Projects' && !project ? ' · click a project to preview it' : ''}</div>
      </section>
    </div>
  )
}
