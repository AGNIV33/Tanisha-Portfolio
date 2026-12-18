import { useRef, useState } from 'react'
import { RotateCw } from 'lucide-react'
import { sounds } from '../system/sounds'

const LADDERS = { 4: 25, 13: 46, 33: 49, 42: 63, 50: 69, 62: 81, 74: 92 }
const SNAKES = { 27: 5, 40: 3, 43: 18, 54: 31, 66: 45, 76: 58, 89: 53, 99: 41 }
const DICE = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅']

// cell number (1..100) → grid position (row from top, col from left)
function pos(n) {
  const i = n - 1
  const rowFromBottom = Math.floor(i / 10)
  let col = i % 10
  if (rowFromBottom % 2) col = 9 - col
  return { r: 9 - rowFromBottom, c: col }
}
const center = (n) => { const { r, c } = pos(n); return [c * 10 + 5, r * 10 + 5] }
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

export default function SnakesLadders() {
  const [players, setPlayers] = useState([1, 1])
  const [turn, setTurn] = useState(0)
  const [dice, setDice] = useState(null)
  const [busy, setBusy] = useState(false)
  const [log, setLog] = useState('Roll the dice to start! You are pink, the computer is blue.')
  const [winner, setWinner] = useState(null)
  const ref = useRef(players)
  ref.current = players

  const setP = (who, v) => setPlayers((p) => p.map((x, i) => (i === who ? v : x)))

  async function play(who) {
    setBusy(true)
    for (let k = 0; k < 6; k++) { setDice(1 + Math.floor(Math.random() * 6)); await wait(70) }
    const roll = 1 + Math.floor(Math.random() * 6)
    setDice(roll)
    sounds.click()
    let at = ref.current[who]
    const name = who === 0 ? 'You' : 'Computer'
    if (at + roll > 100) {
      setLog(`${name} rolled ${roll}, need exactly ${100 - at} to win.`)
    } else {
      for (let s = 0; s < roll; s++) { at++; setP(who, at); await wait(180) }
      let msg = `${name} rolled ${roll}.`
      if (LADDERS[at]) { await wait(200); at = LADDERS[at]; setP(who, at); sounds.success(); msg += ' 🪜 Climbed a ladder!' }
      else if (SNAKES[at]) { await wait(200); at = SNAKES[at]; setP(who, at); sounds.error(); msg += ' 🐍 Bitten by a snake!' }
      setLog(msg)
      if (at === 100) { setWinner(who); setBusy(false); return }
    }
    if (roll === 6) { setLog((l) => l + ' Rolled a 6: go again!'); setBusy(false); if (who === 1) { await wait(700); return play(1) } return }
    const next = 1 - who
    setTurn(next)
    setBusy(false)
    if (next === 1) { await wait(800); play(1) }
  }

  const reset = () => { setPlayers([1, 1]); setTurn(0); setDice(null); setWinner(null); setLog('New game! Your turn.') }

  return (
    <div className="snl">
      <div className="snl-board">
        {Array.from({ length: 100 }, (_, i) => {
          const n = 100 - i
          const { r, c } = pos(n)
          return (
            <div key={n} className={'snl-cell' + ((r + c) % 2 ? ' alt' : '')} style={{ gridRow: r + 1, gridColumn: c + 1 }}>
              <span>{n}</span>
            </div>
          )
        })}
        <svg viewBox="0 0 100 100" className="snl-svg">
          {Object.entries(LADDERS).map(([a, b]) => {
            const [x1, y1] = center(+a)
            const [x2, y2] = center(+b)
            const dx = (y2 - y1) / Math.hypot(x2 - x1, y2 - y1) * 1.6
            const dy = -(x2 - x1) / Math.hypot(x2 - x1, y2 - y1) * 1.6
            return (
              <g key={a} className="ladder">
                <line x1={x1 + dx} y1={y1 + dy} x2={x2 + dx} y2={y2 + dy} />
                <line x1={x1 - dx} y1={y1 - dy} x2={x2 - dx} y2={y2 - dy} />
                {Array.from({ length: 6 }, (_, k) => {
                  const t = (k + 0.5) / 6
                  const x = x1 + (x2 - x1) * t
                  const y = y1 + (y2 - y1) * t
                  return <line key={k} x1={x + dx} y1={y + dy} x2={x - dx} y2={y - dy} className="rung" />
                })}
              </g>
            )
          })}
          {Object.entries(SNAKES).map(([a, b]) => {
            const [x1, y1] = center(+a)
            const [x2, y2] = center(+b)
            const mx = (x1 + x2) / 2 + (y2 - y1) * 0.25
            const my = (y1 + y2) / 2 - (x2 - x1) * 0.25
            return (
              <g key={a} className="snake">
                <path d={`M${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`} />
                <circle cx={x1} cy={y1} r="1.9" />
              </g>
            )
          })}
          {players.map((n, i) => {
            const [x, y] = center(n)
            return <circle key={i} cx={x + (i ? 2 : -2)} cy={y + 1.5} r="2.6" className={'token t' + i} />
          })}
        </svg>
      </div>
      <aside className="snl-side">
        <h3>Snakes & Ladders</h3>
        <div className="snl-players">
          <div className={turn === 0 ? 'on' : ''}><i className="t0" /> You · {players[0]}</div>
          <div className={turn === 1 ? 'on' : ''}><i className="t1" /> Computer · {players[1]}</div>
        </div>
        <div className="snl-dice">{dice ? DICE[dice - 1] : '🎲'}</div>
        {winner == null ? (
          <button className="btn primary snl-roll" disabled={busy || turn !== 0} onClick={() => play(0)}>{turn === 0 ? 'Roll dice' : 'Computer is playing…'}</button>
        ) : (
          <div className="snl-win">{winner === 0 ? '🎉 You win!' : '🤖 Computer wins!'}</div>
        )}
        <p className="snl-log">{log}</p>
        <button className="btn" onClick={reset} disabled={busy}><RotateCw size={13} /> Restart</button>
      </aside>
    </div>
  )
}
