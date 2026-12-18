import { useEffect, useState } from 'react'
import { RotateCw } from 'lucide-react'
import { sounds } from '../system/sounds'

const FACES = ['🎨', '💻', '📷', '🎵', '☕', '🚀', '✨', '🌸']
const deal = () =>
  [...FACES, ...FACES]
    .map((f, i) => ({ id: i, f, r: Math.random() }))
    .sort((a, b) => a.r - b.r)

// Memory match card game
export default function CardsGame() {
  const [cards, setCards] = useState(deal)
  const [open, setOpen] = useState([])
  const [done, setDone] = useState([])
  const [moves, setMoves] = useState(0)
  const [time, setTime] = useState(0)
  const [best, setBest] = useState(() => Number(localStorage.getItem('tos.cardsBest')) || null)
  const won = done.length === cards.length

  useEffect(() => {
    if (won || !moves) return
    const t = setInterval(() => setTime((x) => x + 1), 1000)
    return () => clearInterval(t)
  }, [won, moves])

  useEffect(() => {
    if (won) {
      sounds.success()
      if (!best || moves < best) {
        setBest(moves)
        localStorage.setItem('tos.cardsBest', moves)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [won])

  const flip = (c) => {
    if (open.length === 2 || open.includes(c.id) || done.includes(c.id)) return
    sounds.click()
    const o = [...open, c.id]
    setOpen(o)
    if (o.length === 2) {
      setMoves((m) => m + 1)
      const [a, b] = o.map((id) => cards.find((x) => x.id === id))
      if (a.f === b.f) {
        setTimeout(() => { setDone((d) => [...d, a.id, b.id]); setOpen([]); sounds.pop() }, 350)
      } else setTimeout(() => setOpen([]), 850)
    }
  }
  const reset = () => { setCards(deal()); setOpen([]); setDone([]); setMoves(0); setTime(0) }

  return (
    <div className="cards-game">
      <div className="cg-bar">
        <span>Moves: <b>{moves}</b></span>
        <span>Time: <b>{time}s</b></span>
        <span>Best: <b>{best ?? '–'}</b></span>
        <button className="btn" onClick={reset}><RotateCw size={13} /> New game</button>
      </div>
      <div className="cg-grid">
        {cards.map((c) => (
          <button key={c.id} className={'cg-card' + (open.includes(c.id) || done.includes(c.id) ? ' up' : '') + (done.includes(c.id) ? ' done' : '')} onClick={() => flip(c)}>
            <span className="cg-back">T</span>
            <span className="cg-face">{c.f}</span>
          </button>
        ))}
      </div>
      {won && (
        <div className="cg-win glass">
          <h2>🎉 You won!</h2>
          <p>{moves} moves in {time}s</p>
          <button className="btn primary" onClick={reset}>Play again</button>
        </div>
      )}
    </div>
  )
}
