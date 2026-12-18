import { useEffect, useRef } from 'react'
import { useSystem } from '../system/store'

// Konami code secret: confetti + a hidden message + unlocks the .secrets folder
export default function Konami({ onDone }) {
  const ref = useRef(null)
  const { dispatch, toast } = useSystem()
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    dispatch({ type: 'hidden', value: true })
    toast('🎮 Cheat code unlocked!', 'You found the Konami secret. A hidden ".secrets" folder just appeared on the desktop.', { app: 'terminal' })
    const c = ref.current
    const ctx = c.getContext('2d')
    c.width = innerWidth
    c.height = innerHeight
    const colors = ['#ff2d55', '#ff9500', '#ffcc00', '#34c759', '#5ac8fa', '#af52de']
    const parts = Array.from({ length: 220 }, () => ({
      x: innerWidth / 2, y: innerHeight / 2,
      vx: (Math.random() - 0.5) * 18, vy: Math.random() * -18 - 4,
      r: Math.random() * 6 + 3, c: colors[(Math.random() * colors.length) | 0], a: Math.random() * 6,
    }))
    let raf
    let frame = 0
    const loop = () => {
      ctx.clearRect(0, 0, c.width, c.height)
      parts.forEach((p) => {
        p.vy += 0.45
        p.x += p.vx
        p.y += p.vy
        p.a += 0.2
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.a)
        ctx.fillStyle = p.c
        ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 1.6)
        ctx.restore()
      })
      if (++frame < 220) raf = requestAnimationFrame(loop)
      else done.current()
    }
    loop()
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div className="konami">
      <canvas ref={ref} />
      <div className="konami-msg">↑↑↓↓←→←→BA<br /><span>Player 2 has entered the game. Tanisha is impressed.</span></div>
    </div>
  )
}
