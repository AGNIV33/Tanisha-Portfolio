import { useEffect, useRef, useState } from 'react'
import { Camera, Download, X } from 'lucide-react'
import { sounds } from '../system/sounds'

const FILTERS = [
  ['Normal', 'none'], ['Mono', 'grayscale(1)'], ['Sepia', 'sepia(.9)'], ['Vivid', 'saturate(1.9) contrast(1.1)'],
  ['Cool', 'hue-rotate(180deg) saturate(1.2)'], ['Dreamy', 'blur(1px) brightness(1.15) saturate(1.3)'], ['Noir', 'grayscale(1) contrast(1.6)'], ['Invert', 'invert(1)'],
]

// Photos never leave the visitor's device: everything stays in this browser tab.
export default function CameraApp() {
  const video = useRef(null)
  const [stream, setStream] = useState(null)
  const [err, setErr] = useState('')
  const [filter, setFilter] = useState(0)
  const [shots, setShots] = useState([])
  const [flash, setFlash] = useState(false)
  const [count, setCount] = useState(0)

  const start = async () => {
    setErr('')
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      setStream(s)
    } catch {
      setErr('Camera access was blocked or no camera was found. Allow camera access in your browser to take a selfie.')
    }
  }
  useEffect(() => {
    if (stream && video.current) video.current.srcObject = stream
    return () => stream?.getTracks().forEach((t) => t.stop())
  }, [stream])

  const snap = () => {
    const v = video.current
    const c = document.createElement('canvas')
    c.width = v.videoWidth
    c.height = v.videoHeight
    const ctx = c.getContext('2d')
    ctx.filter = FILTERS[filter][1]
    ctx.translate(c.width, 0)
    ctx.scale(-1, 1)
    ctx.drawImage(v, 0, 0)
    setShots((s) => [c.toDataURL('image/jpeg', 0.9), ...s].slice(0, 12))
    sounds.shutter()
    setFlash(true)
    setTimeout(() => setFlash(false), 180)
  }
  const timer = () => {
    let n = 3
    setCount(n)
    const t = setInterval(() => {
      n--
      setCount(n)
      if (!n) {
        clearInterval(t)
        snap()
      }
    }, 800)
  }

  return (
    <div className="camera">
      <div className="cam-view">
        {stream ? (
          <video ref={video} autoPlay playsInline muted style={{ filter: FILTERS[filter][1] }} />
        ) : (
          <div className="cam-off">
            <Camera size={48} />
            <p>{err || 'Take a selfie! Your photos stay on your device and are never uploaded.'}</p>
            <button className="btn primary" onClick={start}>Turn on camera</button>
          </div>
        )}
        {flash && <div className="cam-flash" />}
        {count > 0 && <div className="cam-count">{count}</div>}
      </div>
      {stream && (
        <div className="cam-bar">
          <div className="cam-filters">
            {FILTERS.map(([n], i) => <button key={n} className={filter === i ? 'on' : ''} onClick={() => setFilter(i)}>{n}</button>)}
          </div>
          <button className="cam-shutter" onClick={snap} aria-label="Take photo" />
          <button className="btn" onClick={timer}>3s timer</button>
        </div>
      )}
      {shots.length > 0 && (
        <div className="cam-shots">
          {shots.map((s, i) => (
            <div key={i} className="cam-shot">
              <img src={s} alt={'Selfie ' + (i + 1)} />
              <a href={s} download={`selfie-${i + 1}.jpg`} aria-label="Download"><Download size={12} /></a>
              <button onClick={() => setShots(shots.filter((_, k) => k !== i))} aria-label="Delete"><X size={12} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
