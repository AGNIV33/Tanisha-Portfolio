import { useEffect, useState } from 'react'
import { ArrowRight, Moon, RotateCw, Power, Fingerprint, Laptop } from 'lucide-react'
import Wallpaper from './Wallpaper'
import { profile } from '../data/profile'
import { sounds } from '../system/sounds'

// macOS-style lock screen: big clock, user avatar, password pill, power options.
export default function Lock({ visitors, onUnlock, onSleep, onRestart, onShutDown }) {
  const [now, setNow] = useState(new Date())
  const [pw, setPw] = useState('')
  const [leaving, setLeaving] = useState(false)
  const [shake, setShake] = useState(false)
  const [hint, setHint] = useState(false)

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const unlock = () => {
    if (leaving) return
    sounds.success()
    setLeaving(true)
    setTimeout(onUnlock, 450)
  }

  const submit = (e) => {
    e.preventDefault()
    // Any password works. An empty one gently nudges the visitor.
    if (!pw) {
      setShake(true)
      setHint(true)
      sounds.error()
      setTimeout(() => setShake(false), 450)
      return
    }
    unlock()
  }

  const time = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/i, '')

  return (
    <div className={'lock' + (leaving ? ' leaving' : '')}>
      <Wallpaper />
      <div className="lock-shade" />
      <div className="lock-clock">
        <div className="lock-date">{now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</div>
        <div className="lock-time">{time}</div>
      </div>

      <div className="lock-user">
        <div className="lock-avatar">{profile.avatar ? <img src={profile.avatar} alt="" /> : profile.firstName[0]}</div>
        <div className="lock-name">{profile.name}</div>
        <form className={'lock-pw' + (shake ? ' shake' : '')} onSubmit={submit}>
          <input
            type="password"
            autoFocus
            autoComplete="off"
            placeholder="Enter any password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            aria-label="Password"
          />
          <button type="submit" aria-label="Log in"><ArrowRight size={15} strokeWidth={2.5} /></button>
        </form>
        <button className="lock-touch" onClick={unlock} type="button">
          <Fingerprint size={15} /> Touch ID or enter any password
        </button>
        {hint && <div className="lock-hint">Hint: any password works. Type anything and press Enter.</div>}
      </div>

      <div className="lock-power">
        <button onClick={onSleep}><span><Moon size={17} /></span>Sleep</button>
        <button onClick={onRestart}><span><RotateCw size={17} /></span>Restart</button>
        <button onClick={onShutDown}><span><Power size={17} /></span>Shut Down</button>
      </div>
      {/* shown on phones only (see MobileShell.css) */}
      <div className="lock-pc-note"><Laptop size={15} /> For a better experience, use a laptop or PC</div>
      <button className="lock-mobile-tap" onClick={unlock} aria-label="Tap to unlock">Tap to unlock</button>
    </div>
  )
}
