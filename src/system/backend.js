// Supabase (same project as the admin panel). Public key only: it can call the three submit/log
// functions and read approved guestbook notes, nothing else (see the admin repo, supabase/002_visitors.sql).
const SB_URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/$/, '')
const SB_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY
export const supabaseEnabled = Boolean(SB_URL && SB_KEY)
const sbHeaders = () => ({ apikey: SB_KEY, 'Content-Type': 'application/json', ...(SB_KEY.startsWith('eyJ') ? { Authorization: `Bearer ${SB_KEY}` } : {}) })

async function rpc(name, args) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${name}`, { method: 'POST', headers: sbHeaders(), body: JSON.stringify(args), keepalive: true })
  if (!r.ok) {
    const j = await r.json().catch(() => ({}))
    throw new Error(/too many/i.test(j.message || '') ? 'Too many messages from you just now. Please try again later.' : j.message || 'Could not send')
  }
}

// Visits and app opens for the admin's Analytics page. Fire and forget: never blocks or breaks the site.
export function logEvent(kind, app) {
  if (!supabaseEnabled) return
  if (kind === 'visit') {
    if (sessionStorage.getItem('tos.visitLogged')) return
    sessionStorage.setItem('tos.visitLogged', '1')
  }
  rpc('log_event', { p_kind: kind, p_app: app ?? null }).catch(() => {})
}

// Firestore via its REST API (no SDK = tiny bundle). Works on the free Spark plan.
// Set VITE_FIREBASE_PROJECT_ID and VITE_FIREBASE_API_KEY to enable; otherwise we fall back to localStorage.
const PROJECT = import.meta.env.VITE_FIREBASE_PROJECT_ID
const KEY = import.meta.env.VITE_FIREBASE_API_KEY
export const firestoreEnabled = Boolean(PROJECT && KEY)
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`

const toFields = (obj) =>
  Object.fromEntries(
    Object.entries(obj).map(([k, v]) => [k, typeof v === 'number' ? { integerValue: String(v) } : { stringValue: String(v) }])
  )
const fromFields = (f = {}) =>
  Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.stringValue ?? Number(v.integerValue ?? v.doubleValue ?? 0)]))

// ── Guestbook ───────────────────────────────────────────────
const LOCAL_NOTES = 'tos.guestbook'
// Notes this browser sent that are still waiting for approval (shown only to their writer).
const PENDING = 'tos.guestbook.pending'
const myPending = () => { try { return JSON.parse(localStorage.getItem(PENDING)) || [] } catch { return [] } }

export async function loadNotes() {
  if (supabaseEnabled) {
    try {
      const r = await fetch(`${SB_URL}/rest/v1/guestbook?select=id,name,message,color,created_at&order=created_at.desc&limit=80`, { headers: sbHeaders(), cache: 'no-store' })
      if (r.ok) {
        const rows = (await r.json()).map((x) => ({ id: x.id, name: x.name, message: x.message, color: x.color, createdAt: Date.parse(x.created_at) }))
        // Drop my pending notes once they are live (same text), keep the rest at the top.
        const live = new Set(rows.map((x) => x.message))
        const pend = myPending().filter((x) => !live.has(x.message) && Date.now() - x.createdAt < 30 * 864e5)
        localStorage.setItem(PENDING, JSON.stringify(pend))
        return [...pend, ...rows]
      }
    } catch {
      /* fall through */
    }
  }
  if (firestoreEnabled) {
    try {
      const r = await fetch(`${BASE}:runQuery?key=${KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          structuredQuery: {
            from: [{ collectionId: 'guestbook' }],
            orderBy: [{ field: { fieldPath: 'createdAt' }, direction: 'DESCENDING' }],
            limit: 60,
          },
        }),
      })
      const rows = await r.json()
      if (Array.isArray(rows))
        return rows.filter((x) => x.document).map((x) => ({ id: x.document.name, ...fromFields(x.document.fields) }))
    } catch {
      /* fall through */
    }
  }
  try {
    return JSON.parse(localStorage.getItem(LOCAL_NOTES)) || []
  } catch {
    return []
  }
}

export async function addNote(note) {
  const clean = {
    name: String(note.name || 'Anonymous').slice(0, 40),
    message: String(note.message || '').slice(0, 280),
    color: String(note.color || '#fff59d').slice(0, 9),
    createdAt: Date.now(),
  }
  if (supabaseEnabled) {
    await rpc('submit_guestbook', { p_name: clean.name, p_message: clean.message, p_color: clean.color }) // throws on error / rate limit
    const saved = { id: 'pending-' + clean.createdAt, ...clean, pending: true }
    localStorage.setItem(PENDING, JSON.stringify([saved, ...myPending()].slice(0, 10)))
    return saved
  }
  if (firestoreEnabled) {
    try {
      const r = await fetch(`${BASE}/guestbook?key=${KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: toFields(clean) }),
      })
      if (r.ok) return { id: (await r.json()).name, ...clean }
    } catch {
      /* fall through */
    }
  }
  const list = await loadNotesLocal()
  const saved = { id: 'local-' + clean.createdAt, ...clean, local: true }
  localStorage.setItem(LOCAL_NOTES, JSON.stringify([saved, ...list].slice(0, 60)))
  return saved
}
function loadNotesLocal() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_NOTES)) || []
  } catch {
    return []
  }
}

// ── Visitor counter ─────────────────────────────────────────
export async function countVisit() {
  const seen = sessionStorage.getItem('tos.counted')
  if (firestoreEnabled) {
    try {
      const doc = `projects/${PROJECT}/databases/(default)/documents/stats/visitors`
      if (!seen) {
        await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents:commit?key=${KEY}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            writes: [{ transform: { document: doc, fieldTransforms: [{ fieldPath: 'count', increment: { integerValue: '1' } }] } }],
          }),
        })
        sessionStorage.setItem('tos.counted', '1')
      }
      const r = await fetch(`${BASE}/stats/visitors?key=${KEY}`)
      const j = await r.json()
      const n = Number(j?.fields?.count?.integerValue)
      if (n) return n
    } catch {
      /* fall through */
    }
  }
  // Fallback: a friendly, slowly growing number
  const base = 1200 + Math.floor((Date.now() - Date.UTC(2026, 0, 1)) / 36e5)
  const mine = Number(localStorage.getItem('tos.visits') || 0) + (seen ? 0 : 1)
  localStorage.setItem('tos.visits', String(mine))
  sessionStorage.setItem('tos.counted', '1')
  return base + mine
}

// ── Contact form ────────────────────────────────────────────
export async function sendContact({ name, email, subject, message }, fallbackTo) {
  if (supabaseEnabled) {
    await rpc('submit_contact', { p_name: name, p_email: email, p_subject: subject, p_message: message })
    return 'sent'
  }
  const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT
  if (endpoint) {
    const r = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ name, email, subject, message }),
    })
    if (!r.ok) throw new Error('send failed')
    return 'sent'
  }
  const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`)
  window.location.href = `mailto:${fallbackTo}?subject=${encodeURIComponent(subject)}&body=${body}`
  return 'mailto'
}
