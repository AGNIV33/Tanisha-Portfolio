import { useEffect, useRef, useState } from 'react'
import { Camera, Download, SwitchCamera, X } from 'lucide-react'
import { sounds } from '../system/sounds'
import './CameraApp.css'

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

  const [facing, setFacing] = useState('user') // 'user' = front camera, 'environment' = back camera
  const [cams, setCams] = useState(0)
  const [note, setNote] = useState('')
  const streamRef = useRef(null)
  streamRef.current = stream

  // Phones only allow one camera at a time, so the old stream is stopped before asking for the other.
  const start = async (mode = facing, exact = false) => {
    setErr('')
    streamRef.current?.getTracks().forEach((t) => t.stop())
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: exact ? { exact: mode } : { ideal: mode } }, audio: false })
      setFacing(s.getVideoTracks()[0]?.getSettings?.().facingMode || mode)
      setStream(s)
      const devs = (await navigator.mediaDevices.enumerateDevices?.()) || []
      setCams(devs.filter((d) => d.kind === 'videoinput').length)
      return true
    } catch (e) {
      if (exact) return false
      setStream(null)
      setErr(e?.name === 'NotAllowedError' || e?.name === 'SecurityError'
        ? 'Camera access was blocked. Allow camera access for this site in your browser settings, then try again.'
        : 'No camera was found on this device.')
      return false
    }
  }
  const flip = async () => {
    const next = facing === 'environment' ? 'user' : 'environment'
    setNote('')
    if (await start(next, true)) return
    await start(facing)
    setNote('Only one camera is available on this device.')
    setTimeout(() => setNote(''), 2600)
  }
  const mirrored = facing !== 'environment'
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
    if (mirrored) {
      ctx.translate(c.width, 0)
      ctx.scale(-1, 1)
    }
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
          <video ref={video} autoPlay playsInline muted style={{ filter: FILTERS[filter][1], transform: mirrored ? 'scaleX(-1)' : 'none' }} />
        ) : (
          <div className="cam-off">
            <Camera size={48} />
            <p>{err || 'Take a selfie! Your photos stay on your device and are never uploaded.'}</p>
            <button className="btn primary" onClick={() => start()}>Turn on camera</button>
          </div>
        )}
        {flash && <div className="cam-flash" />}
        {count > 0 && <div className="cam-count">{count}</div>}
        {note && <div className="cam-note" role="status">{note}</div>}
      </div>
      {stream && (
        <div className="cam-bar">
          <div className="cam-filters">
            {FILTERS.map(([n], i) => <button key={n} className={filter === i ? 'on' : ''} onClick={() => setFilter(i)}>{n}</button>)}
          </div>
          <button className="cam-shutter" onClick={snap} aria-label="Take photo" />
          <div className="cam-right">
            <button className="btn" onClick={timer}>3s timer</button>
            {(cams > 1 || window.matchMedia('(pointer: coarse)').matches) && (
              <button className="cam-flip" onClick={flip} aria-label={facing === 'environment' ? 'Switch to front camera' : 'Switch to back camera'}><SwitchCamera size={20} /></button>
            )}
          </div>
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
