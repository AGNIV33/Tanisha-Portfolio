import { Play, Pause, SkipBack, SkipForward, Volume2 } from 'lucide-react'
import { player, useMusic } from '../system/music'

const ARTS = [['#ff9a8b', '#ff6a88', '#7b5cff'], ['#0f2027', '#2c5364', '#5ac8fa'], ['#f6d365', '#fda085', '#ff2d55']]
const fmt = (s) => (isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00')

export default function MusicApp({ sys }) {
  const m = useMusic()
  const song = player.songs[m.index]
  const art = ARTS[m.index % ARTS.length]
  return (
    <div className="music">
      <aside className="mu-list">
        <small>Tanisha's Favourites</small>
        {player.songs.map((s, i) => (
          <button key={i} className={i === m.index ? 'on' : ''} onClick={() => player.play(i)}>
            <span className="mu-thumb" style={{ background: `linear-gradient(135deg, ${ARTS[i % 3][0]}, ${ARTS[i % 3][2]})` }}>{i === m.index && m.playing ? '♫' : i + 1}</span>
            <div><b>{s.title}</b><small>{s.artist}</small></div>
          </button>
        ))}
        <p className="mu-note">Add your own MP3s in <code>public/music</code> and list them in the profile file.</p>
      </aside>
      <section className="mu-now">
        <div className={'mu-art' + (m.playing ? ' playing' : '')} style={{ background: `linear-gradient(135deg, ${art[0]}, ${art[1]} 50%, ${art[2]})` }}>
          <div className="mu-disc" />
        </div>
        <h2>{song.title}</h2>
        <p>{song.artist}</p>
        <div className="mu-prog">
          <span>{fmt(m.progress)}</span>
          <div><i style={{ width: m.duration ? (m.progress / m.duration) * 100 + '%' : 0 }} /></div>
          <span>{fmt(m.duration)}</span>
        </div>
        <div className="mu-ctrl">
          <button onClick={player.prev}><SkipBack size={22} /></button>
          <button className="mu-play" onClick={player.toggle}>{m.playing ? <Pause size={26} /> : <Play size={26} />}</button>
          <button onClick={player.next}><SkipForward size={22} /></button>
        </div>
        <label className="mu-vol">
          <Volume2 size={15} />
          <input type="range" min="0" max="100" value={sys.state.settings.volume} onChange={(e) => sys.setSetting({ volume: +e.target.value, muted: false })} />
        </label>
      </section>
    </div>
  )
}
