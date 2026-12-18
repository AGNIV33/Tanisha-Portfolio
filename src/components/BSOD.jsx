import { useEffect, useRef, useState } from 'react'

// The fake "blue screen" joke. Restarts itself after a few seconds.
export default function BSOD({ onDone }) {
  const [pct, setPct] = useState(0)
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    const t = setInterval(() => setPct((p) => {
      if (p >= 100) {
        clearInterval(t)
        setTimeout(() => done.current(), 900)
        return 100
      }
      return p + Math.ceil(Math.random() * 9)
    }), 250)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="bsod" onClick={onDone}>
      <div className="bsod-inner">
        <div className="bsod-face">:(</div>
        <p>Your Mac ran into a problem that only happens on other computers, and it got confused.</p>
        <p>We're just collecting some error info (and snacks), and then we'll restart for you.</p>
        <p className="bsod-pct">{Math.min(100, pct)}% complete</p>
        <div className="bsod-small">
          <div className="bsod-qr">{Array.from({ length: 49 }, (_, i) => <i key={i} style={{ opacity: (i * 7) % 3 ? 1 : 0 }} />)}</div>
          <div>
            <p>For more information about this issue, hire Tanisha. She would never let this happen.</p>
            <p>Stop code: TOO_MUCH_TALENT_DETECTED</p>
            <p>(Relax, it's a joke. Click anywhere to go back.)</p>
          </div>
        </div>
      </div>
    </div>
  )
}
