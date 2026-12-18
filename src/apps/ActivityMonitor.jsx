import { useEffect, useState } from 'react'
import { APPS } from './registry'
import { profile } from '../data/profile'

const SYSTEM = [
  ['kernel_creativity', 'root'], ['WindowServer', '_windowserver'], ['coffee_daemon', 'tanisha'], ['ideas_generator', 'tanisha'],
  ['procrastination.exe', 'nobody'], ['Spotlight', 'tanisha'], ['overthinkd', 'tanisha'], ['dock', 'tanisha'], ['music_in_head', 'tanisha'],
]
const rnd = (a, b) => a + Math.random() * (b - a)

export default function ActivityMonitor({ win, sys }) {
  const [tab, setTab] = useState(win.props?.tab || 'cpu')
  const [tick, setTick] = useState(0)
  const [hist, setHist] = useState(() => Array(40).fill(20))
  useEffect(() => { if (win.props?.tab) setTab(win.props.tab) }, [win.nonce, win.props])
  useEffect(() => {
    const t = setInterval(() => {
      setTick((x) => x + 1)
      setHist((h) => [...h.slice(1), rnd(10, 55)])
    }, 1500)
    return () => clearInterval(t)
  }, [])

  const procs = [
    ...sys.state.windows.map((w) => ({ id: w.id, name: APPS[w.app]?.title || w.app, user: 'visitor', cpu: rnd(1, 18), mem: rnd(40, 320), win: true })),
    ...SYSTEM.map(([n, u], i) => ({ id: 's' + i, name: n, user: u, cpu: n.startsWith('procrast') ? rnd(40, 90) : rnd(0, 8), mem: rnd(10, 600) })),
  ].sort((a, b) => b[tab === 'mem' ? 'mem' : 'cpu'] - a[tab === 'mem' ? 'mem' : 'cpu'])
  void tick

  const kill = (pr) => {
    if (pr.win) sys.close(pr.id)
    else sys.toast('Activity Monitor', `"${pr.name}" can't be quit. It's a core part of ${profile.firstName}.`, { app: 'activity' })
  }

  return (
    <div className="activity">
      <div className="am-bar">
        <div className="seg">
          {[['cpu', 'CPU'], ['mem', 'Memory'], ['about', 'System Info']].map(([k, l]) => (
            <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>
          ))}
        </div>
      </div>
      {tab === 'about' ? (
        <div className="am-about scroll">
          <div className="s-about-logo">T</div>
          <h2>TanishaOS <span className="s-muted">Golden Hour</span></h2>
          <p className="s-muted">Version 1.0 (Build 2026.12)</p>
          <table className="am-info">
            <tbody>
              {[
                ['Owner', profile.name], ['Chip', 'Creativity M3 Max (12 idea cores)'], ['Memory', '∞ GB curiosity'], ['Graphics', 'Eye for Detail Pro'],
                ['Storage', '1 TB of projects, 2 TB of memes'], ['Serial number', 'HIRE-ME-2026'], ['Uptime', `${Math.floor(performance.now() / 60000)} min this visit`],
                ['Your browser', navigator.userAgent.match(/(Edg|Chrome|Firefox|Safari)\/[\d.]+/)?.[0] || 'Unknown'], ['Screen', `${screen.width}×${screen.height}`],
              ].map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <div className="am-table scroll">
            <table>
              <thead><tr><th>Process Name</th><th>% CPU</th><th>Memory</th><th>User</th><th /></tr></thead>
              <tbody>
                {procs.map((pr) => (
                  <tr key={pr.id}>
                    <td>{pr.name}</td><td>{pr.cpu.toFixed(1)}</td><td>{pr.mem.toFixed(0)} MB</td><td className="s-muted">{pr.user}</td>
                    <td><button className="am-kill" onClick={() => kill(pr)}>Force Quit</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="am-foot">
            <div>System: {hist.at(-1).toFixed(1)}%<br />User: {(hist.at(-1) / 2).toFixed(1)}%<br />Idle: {(100 - hist.at(-1)).toFixed(1)}%</div>
            <svg viewBox="0 0 400 60" preserveAspectRatio="none" className="am-graph">
              <polyline points={hist.map((v, i) => `${i * 10.25},${60 - v}`).join(' ')} />
            </svg>
            <div>Threads: {1200 + (tick % 50)}<br />Processes: {procs.length}<br />Coffee: 3 cups</div>
          </div>
        </>
      )}
    </div>
  )
}
