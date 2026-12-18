import { MapPin, Mail, Sparkles, Briefcase, FileText } from 'lucide-react'
import { profile as p } from '../data/profile'

export default function About({ sys }) {
  return (
    <div className="about scroll">
      <div className="about-hero">
        <div className="about-avatar">{p.avatar ? <img src={p.avatar} alt={p.name} /> : p.firstName[0]}</div>
        <div>
          <h1>{p.name}</h1>
          <p className="about-role">{p.role}</p>
          <p className="about-loc"><MapPin size={13} /> {p.location} · {p.pronouns}</p>
        </div>
      </div>
      <p className="about-tag">{p.tagline}</p>
      {p.about.map((t, i) => <p key={i} className="about-p">{t}</p>)}

      <div className="about-actions">
        <button className="btn primary" onClick={() => sys.open('projects')}><Briefcase size={14} /> See my projects</button>
        <button className="btn" onClick={() => sys.ui({ recruiter: true })}><FileText size={14} /> Resume</button>
        <button className="btn" onClick={() => sys.open('assistant')}><Sparkles size={14} /> Ask my AI</button>
        <button className="btn" onClick={() => sys.open('mail')}><Mail size={14} /> Say hi</button>
      </div>

      <h3>Skills</h3>
      <div className="skill-groups">
        {Object.entries(p.skills).map(([k, v]) => (
          <div key={k} className="skill-group">
            <b>{k}</b>
            <div className="chips">{v.map((s) => <span key={s} className="chip">{s}</span>)}</div>
          </div>
        ))}
      </div>

      <h3>Find me online</h3>
      <div className="chips">
        {p.socials.map((s) => <a key={s.label} className="chip link" href={s.url} target="_blank" rel="noreferrer">{s.label} ↗</a>)}
      </div>
      <p className="about-open">✨ Open to: {p.openTo}</p>
      <p className="about-legal">A macOS-inspired fan design. Not affiliated with or endorsed by Apple Inc. Some icons: WhiteSur icon theme by vinceliuice (GPL-3.0).</p>
    </div>
  )
}
