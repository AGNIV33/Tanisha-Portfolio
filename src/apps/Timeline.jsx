import { useEffect, useRef } from 'react'
import { GraduationCap, Briefcase, Flag, Rocket } from 'lucide-react'
import { profile as p } from '../data/profile'

// Education + work history as a journey, newest at the top
// newest first: the end of a period like "Apr 2025 – Jul 2025" or "2023"
const when = (e) => {
  const end = e.period.split('–').pop().trim()
  const year = +(end.match(/\d{4}/)?.[0] || 0)
  const month = 'JanFebMarAprMayJunJulAugSepOctNovDec'.indexOf(end.slice(0, 3))
  return year * 12 + (month < 0 ? 6 : month / 3)
}

export default function Timeline() {
  const ref = useRef(null)
  const steps = [
    { title: "What's next?", org: 'Maybe your team!', period: 'Future', detail: p.openTo, kind: 'next' },
    ...[...p.experience.map((e) => ({ ...e, kind: 'work' })), ...p.education.map((e) => ({ ...e, kind: 'edu' }))].sort((a, b) => when(b) - when(a)),
    { title: 'The journey begins', org: 'Akola, India', period: 'Start', detail: 'School days in Akola.', kind: 'start' },
  ]
  useEffect(() => {
    const root = ref.current
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('in')), { root, threshold: 0.2 })
    root.querySelectorAll('.tl-step').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  const Icon = { work: Briefcase, edu: GraduationCap, start: Flag, next: Rocket }
  return (
    <div className="timeline scroll" ref={ref}>
      <h2>My journey so far</h2>
      <p className="s-muted">Scroll down to travel back in time.</p>
      <div className="tl-track">
        {steps.map((s, i) => {
          const I = Icon[s.kind]
          return (
            <div key={i} className={'tl-step ' + s.kind + (i % 2 ? ' right' : ' left')}>
              <div className="tl-dot"><I size={16} /></div>
              <div className="tl-card">
                <small>{s.period}</small>
                <h3>{s.title}</h3>
                <b>{s.org}</b>
                <p>{s.detail}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
