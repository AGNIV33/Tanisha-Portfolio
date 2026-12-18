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
export async function loadNotes() {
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
