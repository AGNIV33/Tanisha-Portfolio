import { useEffect, useState } from 'react'
import { Play, X, ChevronLeft, ChevronRight, Pause } from 'lucide-react'
import { profile as p } from '../data/profile'
import { player, useMusic } from '../system/music'

// Small grid images: picsum placeholders by path, Cloudinary uploads (from the admin) by a resize step.
const thumb = (src = '') =>
  src.includes('res.cloudinary.com') ? src.replace('/image/upload/', '/image/upload/w_480,c_limit/') : src.replace('/1600/1000', '/400/260')

function Slideshow({ start, onClose }) {
  const [i, setI] = useState(start)
  const [paused, setPaused] = useState(false)
  const music = useMusic()
  useEffect(() => {
    const wasPlaying = music.playing
    if (!wasPlaying) player.play()
    return () => { if (!wasPlaying) player.pause() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    if (paused) return
    const t = setTimeout(() => setI((x) => (x + 1) % p.photos.length), 5000)
    return () => clearTimeout(t)
  }, [i, paused])
  useEffect(() => {
    const k = (e) => {
      if (e.key === 'ArrowRight') setI((x) => (x + 1) % p.photos.length)
      if (e.key === 'ArrowLeft') setI((x) => (x - 1 + p.photos.length) % p.photos.length)
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div className="slideshow">
      {p.photos.map((ph, k) => (
        <img key={k} src={ph.src} alt={ph.caption} className={'ss-img' + (k === i ? ' on' : '')} style={{ animationPlayState: paused ? 'paused' : 'running' }} />
      ))}
      <div className="ss-cap">{p.photos[i].caption}<small>♪ {player.songs[music.index].title}</small></div>
      <div className="ss-ctrl glass">
        <button onClick={() => setI((i - 1 + p.photos.length) % p.photos.length)}><ChevronLeft size={18} /></button>
        <button onClick={() => setPaused(!paused)}>{paused ? <Play size={18} /> : <Pause size={18} />}</button>
        <button onClick={() => setI((i + 1) % p.photos.length)}><ChevronRight size={18} /></button>
        <button onClick={onClose}><X size={18} /></button>
      </div>
    </div>
  )
}

export default function Photos({ win }) {
  const [view, setView] = useState(win.props?.index ?? null)
  const [show, setShow] = useState(false)
  useEffect(() => {
    if (win.props?.index != null) setView(win.props.index)
  }, [win.nonce, win.props])
  return (
    <div className="photos">
      <div className="ph-bar">
        <b>Library</b>
        <span className="s-muted">{p.photos.length} photos</span>
        <button className="btn primary" onClick={() => setShow(true)}><Play size={13} /> Slideshow with music</button>
      </div>
      {view == null ? (
        <div className="ph-grid scroll">
          {p.photos.map((ph, i) => (
            <button key={i} onClick={() => setView(i)}>
              <img src={thumb(ph.src)} alt={ph.caption} loading="lazy" />
            </button>
          ))}
        </div>
      ) : (
        <div className="ph-view">
          <img src={p.photos[view].src} alt={p.photos[view].caption} />
          <div className="ph-view-bar glass">
            <button onClick={() => setView(null)}>‹ All Photos</button>
            <span>{p.photos[view].caption}</span>
            <div>
              <button onClick={() => setView((view - 1 + p.photos.length) % p.photos.length)}><ChevronLeft size={16} /></button>
              <button onClick={() => setView((view + 1) % p.photos.length)}><ChevronRight size={16} /></button>
            </div>
          </div>
        </div>
      )}
      {show && <Slideshow start={view ?? 0} onClose={() => setShow(false)} />}
    </div>
  )
}
