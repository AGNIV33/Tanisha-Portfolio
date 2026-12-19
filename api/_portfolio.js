// Shared by the api/ functions (the leading _ keeps Vercel from serving it as its own endpoint):
// Tanisha's public portfolio content, from the same Supabase rows the site uses, over profile.js.
import { profile as builtIn } from '../src/data/profile.js'

const CONTENT_MS = 5 * 60 * 1000 // how long the Supabase content is reused
let content = null // { at, profile }

const SECTION_KEYS = ['about', 'socials', 'skills', 'education', 'experience', 'projects', 'certificates', 'achievements', 'availability']
const BASIC_KEYS = ['name', 'firstName', 'pronouns', 'role', 'tagline', 'location', 'email', 'openTo', 'resumePdf']
const sameType = (a, b) => Array.isArray(a) === Array.isArray(b) && typeof a === typeof b

export function merge(base, rows) {
  const out = { ...base }
  if (!Array.isArray(rows)) return out
  for (const row of rows) {
    if (!row || typeof row.key !== 'string' || row.data == null) continue
    if (row.key === 'basics' && typeof row.data === 'object' && !Array.isArray(row.data)) {
      for (const k of BASIC_KEYS) {
        const v = row.data[k]
        if (v != null && (base[k] === undefined || sameType(v, base[k]))) out[k] = v
      }
    } else if (SECTION_KEYS.includes(row.key) && sameType(row.data, base[row.key])) {
      out[row.key] = row.data
    }
  }
  return out
}

export async function loadProfile(now = Date.now()) {
  if (content && now - content.at < CONTENT_MS) return content.profile
  let prof = builtIn
  const url = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '').replace(/\/$/, '')
  const key = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY
  if (url && key) {
    try {
      const ctrl = new AbortController()
      const timer = setTimeout(() => ctrl.abort(), 2500)
      const r = await fetch(`${url}/rest/v1/site_content?select=key,data`, {
        headers: { apikey: key, ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}) },
        signal: ctrl.signal,
      })
      clearTimeout(timer)
      if (r.ok) prof = merge(builtIn, await r.json())
    } catch {
      /* Supabase slow or down: use the built-in profile */
    }
  }
  content = { at: now, profile: prof }
  return prof
}

// Only public portfolio facts go to the model (no phone, photos, coordinates or visitor data).
export function facts(p) {
  return {
    name: p.name,
    pronouns: p.pronouns,
    role: p.role,
    tagline: p.tagline,
    location: p.location,
    email: p.email,
    socials: (p.socials || []).map((s) => ({ label: s.label, url: s.url })),
    openTo: p.openTo,
    timezone: p.availability?.timezone,
    about: p.about,
    skills: p.skills,
    education: p.education,
    experience: p.experience,
    projects: (p.projects || []).map((x) => ({ name: x.name, category: x.category, year: x.year, summary: x.summary, description: x.description, tech: x.tech })),
    certificates: p.certificates,
    achievements: p.achievements,
    resume: p.resumePdf ? 'Downloadable as a PDF from Recruiter Mode (the Resume icon).' : 'Shown in Recruiter Mode (the Resume icon).',
  }
}
