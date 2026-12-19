// Live content from Supabase (edited in the separate admin panel).
// profile.js stays the fallback: if Supabase is not configured, slow or down, the site uses it as is.
// Each row in the `site_content` table is one section of the profile: { key, data }.
// The key `basics` holds the simple fields (name, role, email, avatar…); every other key replaces
// the profile field with the same name (about, skills, projects, certificates, photos…).
import { profile } from '../data/profile.js'

const URL_ = import.meta.env.VITE_SUPABASE_URL
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY
export const liveContentEnabled = Boolean(URL_ && KEY)

const CACHE = 'tos.content.v1'
const TIMEOUT_MS = 2500

export const SECTION_KEYS = [
  'about', 'socials', 'skills', 'education', 'experience', 'projects', 'certificates',
  'achievements', 'availability', 'photos', 'songs', 'failedProjects',
]
const BASIC_KEYS = [
  'name', 'firstName', 'pronouns', 'role', 'tagline', 'location', 'coords', 'email', 'phone',
  'avatar', 'avatarSm', 'resumePdf', 'openTo',
]

const sameType = (a, b) => Array.isArray(a) === Array.isArray(b) && typeof a === typeof b

// Copy rows onto the shared profile object, in place, so every app that imported it sees the change.
// A value with the wrong shape is skipped, so a bad row can never break the site.
export function applyContent(rows) {
  if (!Array.isArray(rows)) return false
  let changed = false
  for (const row of rows) {
    if (!row || typeof row.key !== 'string' || row.data == null) continue
    if (row.key === 'basics' && typeof row.data === 'object' && !Array.isArray(row.data)) {
      for (const k of BASIC_KEYS) {
        const v = row.data[k]
        if (v === undefined || v === null) continue
        if (profile[k] !== undefined && !sameType(v, profile[k])) continue
        profile[k] = v
        changed = true
      }
    } else if (SECTION_KEYS.includes(row.key) && sameType(row.data, profile[row.key])) {
      profile[row.key] = row.data
      changed = true
    }
  }
  return changed
}

async function fetchRows() {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  try {
    const r = await fetch(`${URL_}/rest/v1/site_content?select=key,data`, {
      headers: { apikey: KEY, ...(KEY.startsWith('eyJ') ? { Authorization: `Bearer ${KEY}` } : {}) },
      signal: ctrl.signal,
      cache: 'no-store',
    })
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    return await r.json()
  } finally {
    clearTimeout(timer)
  }
}

// Called once before the app renders. Never throws.
export async function loadLiveContent() {
  if (!liveContentEnabled) return
  // 1. Last good copy from this browser, so a slow network still shows the newest content we know.
  try {
    applyContent(JSON.parse(localStorage.getItem(CACHE)))
  } catch {
    /* no cache yet */
  }
  // 2. Fresh copy from Supabase (waits at most TIMEOUT_MS).
  try {
    const rows = await fetchRows()
    if (Array.isArray(rows) && rows.length) {
      applyContent(rows)
      try {
        localStorage.setItem(CACHE, JSON.stringify(rows))
      } catch {
        /* storage full or blocked */
      }
    }
  } catch {
    /* offline, slow or Supabase down: keep the cached or built-in profile */
  }
}
