import { X, Printer, Mail, Download, MapPin, ExternalLink } from 'lucide-react'
import { profile as p } from '../data/profile'
import { hireHighlights } from '../system/brain'

// Cloudinary files download instead of opening when fl_attachment is added to the URL.
const pdfHref = (u) => (u && u.includes('res.cloudinary.com') && u.includes('/upload/') && !u.includes('fl_attachment') ? u.replace('/upload/', '/upload/fl_attachment/') : u)

// A clean, distraction-free resume for busy recruiters. Also prints nicely to PDF.
export default function Recruiter({ onClose }) {
  return (
    <div className="recruiter">
      <div className="rec-toolbar no-print">
        <span>Recruiter Mode · the quick version</span>
        <div>
          {p.resumePdf
            ? <a className="btn primary" href={pdfHref(p.resumePdf)} download target="_blank" rel="noreferrer"><Download size={14} /> Download resume (PDF)</a>
            : <button className="btn primary" onClick={() => window.print()}><Download size={14} /> Save as PDF</button>}
          {p.resumePdf && <button className="btn" onClick={() => window.print()}><Printer size={14} /> Print</button>}
          <a className="btn" href={`mailto:${p.email}?subject=Opportunity for ${p.firstName}`}><Mail size={14} /> Contact</a>
          <button className="btn ghost" onClick={onClose} aria-label="Close recruiter mode"><X size={16} /> Back to desktop</button>
        </div>
      </div>
      <aside className="rec-hire no-print">
        <div>
          <b>Why hire {p.firstName}?</b>
          <ul>{hireHighlights().map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
        <div className="rec-hire-cta">
          <span>✅ Open to: {p.openTo}</span>
          <a className="btn primary" href={`mailto:${p.email}?subject=Opportunity for ${p.firstName}`}><Mail size={14} /> Hire me: get in touch</a>
        </div>
      </aside>
      <article className="rec-page">
        <header>
          {p.avatar && <img className="rec-photo" src={p.avatar} alt={p.name} />}
          <h1>{p.name}</h1>
          <p className="rec-role">{p.role}</p>
          <p className="rec-meta">
            <span><MapPin size={13} /> {p.location}</span>
            <a href={`mailto:${p.email}`}>{p.email}</a>
            {p.phone && <span>{p.phone}</span>}
            {p.socials.map((s) => <a key={s.label} href={s.url} target="_blank" rel="noreferrer">{s.label}</a>)}
          </p>
          <p className="rec-open">✅ Open to: {p.openTo}</p>
        </header>
        <section>
          <h2>Summary</h2>
          <p>{p.tagline} {p.about[1]}</p>
        </section>
        <section>
          <h2>Experience</h2>
          {p.experience.map((e) => (
            <div className="rec-item" key={e.title + e.org}>
              <div><b>{e.title}</b>, {e.org}</div><span>{e.period}</span>
              <p>{e.detail}</p>
            </div>
          ))}
        </section>
        <section>
          <h2>Projects</h2>
          {p.projects.map((x) => (
            <div className="rec-item" key={x.id}>
              <div><b>{x.name}</b> · {x.tech.join(', ')} {x.url && <a href={x.url} target="_blank" rel="noreferrer"><ExternalLink size={12} /></a>}</div><span>{x.year}</span>
              <p>{x.summary}</p>
            </div>
          ))}
        </section>
        <section>
          <h2>Education</h2>
          {p.education.map((e) => (
            <div className="rec-item" key={e.title}>
              <div><b>{e.title}</b>, {e.org}</div><span>{e.period}</span>
              <p>{e.detail}</p>
            </div>
          ))}
        </section>
        <section className="rec-two">
          <div>
            <h2>Skills</h2>
            {Object.entries(p.skills).map(([k, v]) => <p key={k}><b>{k}:</b> {v.join(', ')}</p>)}
          </div>
          <div>
            <h2>Certificates & Awards</h2>
            <ul>
              {p.certificates.map((c) => <li key={c.name}>{c.name} · {c.issuer}{c.date ? ` (${c.date})` : ''}</li>)}
              {p.achievements.map((a) => <li key={a}>{a}</li>)}
            </ul>
          </div>
        </section>
      </article>
    </div>
  )
}
