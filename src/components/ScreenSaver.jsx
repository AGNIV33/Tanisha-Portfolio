import { useEffect, useRef, useState } from 'react'
import { profile } from '../data/profile'

export default function ScreenSaver({ onWake }) {
  const [t, setT] = useState(new Date())
  const [pos, setPos] = useState({ x: 30, y: 30 })
  const cb = useRef(onWake)
  cb.current = onWake
  useEffect(() => {
    const i = setInterval(() => setT(new Date()), 1000)
    const j = setInterval(() => setPos({ x: 10 + Math.random() * 60, y: 15 + Math.random() * 55 }), 6000)
    const wake = () => cb.current()
    const evs = ['pointerdown', 'keydown', 'touchstart']
    const arm = setTimeout(() => {
      evs.forEach((e) => window.addEventListener(e, wake))
      window.addEventListener('pointermove', wake)
    }, 600)
    return () => {
      clearInterval(i)
      clearInterval(j)
      clearTimeout(arm)
      evs.forEach((e) => window.removeEventListener(e, wake))
      window.removeEventListener('pointermove', wake)
    }
  }, [])
  return (
    <div className="screensaver">
      <div className="ss-blob b1" />
      <div className="ss-blob b2" />
      <div className="ss-blob b3" />
      <div className="ss-content" style={{ left: pos.x + '%', top: pos.y + '%' }}>
        <div className="ss-time">{t.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</div>
        <div className="ss-name">{profile.name}</div>
        <div className="ss-hint">move the mouse to wake up</div>
      </div>
    </div>
  )
}
