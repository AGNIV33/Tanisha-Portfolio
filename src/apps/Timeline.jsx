import { useEffect, useRef } from 'react'
import { GraduationCap, Briefcase, Flag, Rocket } from 'lucide-react'
import { profile as p } from '../data/profile'

// Education + work history as a journey, newest at the top
export default function Timeline() {
  const ref = useRef(null)
  const steps = [
    { title: "What's next?", org: 'Maybe your team!', period: 'Future', detail: p.openTo, kind: 'next' },
    ...p.experience.map((e) => ({ ...e, kind: 'work' })),
    ...p.education.map((e) => ({ ...e, kind: 'edu' })),
    { title: 'The journey begins', org: p.location, period: 'Start', detail: 'A curious kid who loved taking things apart.', kind: 'start' },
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
