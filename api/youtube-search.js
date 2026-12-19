// Real YouTube search for the Safari app, as a Vercel serverless function.
// The API key lives only in the YOUTUBE_API_KEY environment variable and never reaches the browser.
//
// Quota (Google docs, Dec 2026): a project gets about 100 search.list calls a day for free.
// So this function works hard not to waste them:
//   - queries are normalised (lowercase, single spaces) so "Kishore  Kumar" and "kishore kumar" are one search
//   - answers are cached in memory and on Vercel's CDN for a day (same query = no API call)
//   - each visitor can search a few times a minute at most, and each instance stops at a daily cap
//   - once Google says the quota is used up, it stops calling until the next quota day
// Whenever live search can't answer, it replies 200 with { fallback: true, reason } and the
// page quietly falls back to filtering its own list. It never shows the visitor an error.

const MAX_Q = 80
const MIN_Q = 2
const RESULTS = 12
const CACHE_MS = 6 * 60 * 60 * 1000 // in-memory cache per instance
const CACHE_MAX = 400
const PER_IP_PER_MIN = 8
const DAILY_CAP = 95 // per instance, a safety net under the ~100/day free quota

const cache = new Map() // q -> { at, items }
const hits = new Map() // ip -> [timestamps]
let day = ''
let used = 0
let quotaOutUntil = 0

// YouTube quota resets at midnight Pacific time.
function pacificDay(now = Date.now()) {
  return new Date(now).toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' })
}
function nextPacificMidnight(now = Date.now()) {
  let t = now + 60 * 1000
  const d = pacificDay(now)
  // step forward in 15 min jumps until the Pacific date changes (at most ~24h, cheap)
  while (pacificDay(t) === d) t += 15 * 60 * 1000
  return t
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'" }
function decode(s = '') {
  return s.replace(/&(#x?[\da-f]+|\w+);/gi, (m, e) => {
    if (ENTITIES[e.toLowerCase()]) return ENTITIES[e.toLowerCase()]
    if (e[0] === '#') {
      const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)
      return Number.isFinite(n) ? String.fromCodePoint(n) : m
    }
    return m
  })
}

export function normalise(q) {
  return String(q || '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .slice(0, MAX_Q)
}

function send(res, status, body, cache) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', cache || 'no-store')
  res.end(JSON.stringify(body))
}
// Fallback answers are cached briefly so a burst of visitors doesn't hammer the function.
const fallback = (res, reason) => send(res, 200, { fallback: true, reason, items: [] }, 'public, max-age=0, s-maxage=120')

function rateLimited(ip, now) {
  const list = (hits.get(ip) || []).filter((t) => now - t < 60 * 1000)
  list.push(now)
  hits.set(ip, list)
  if (hits.size > 5000) hits.clear()
  return list.length > PER_IP_PER_MIN
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'GET only' })

  const url = new URL(req.url, 'http://x')
  const q = normalise(url.searchParams.get('q'))
  if (q.length < MIN_Q) return send(res, 400, { error: 'Query too short' })

  const now = Date.now()
  const hit = cache.get(q)
  if (hit && now - hit.at < CACHE_MS) {
    return send(res, 200, { items: hit.items, cached: true }, 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800')
  }

  const key = process.env.YOUTUBE_API_KEY
  if (!key) return fallback(res, 'nokey')
  if (now < quotaOutUntil) return fallback(res, 'quota')

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '?').split(',')[0].trim()
  if (rateLimited(ip, now)) return send(res, 200, { fallback: true, reason: 'busy', items: [] })

  const today = pacificDay(now)
  if (today !== day) { day = today; used = 0 }
  if (used >= DAILY_CAP) return fallback(res, 'quota')
  used++

  const params = new URLSearchParams({
    part: 'snippet',
    type: 'video',
    videoEmbeddable: 'true', // only videos that are allowed to play inside the Safari window
    safeSearch: 'moderate',
    maxResults: String(RESULTS),
    q,
    key,
    fields: 'items(id/videoId,snippet(title,channelTitle,liveBroadcastContent,thumbnails/medium/url))',
  })

  try {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 8000)
    const r = await fetch(`https://www.googleapis.com/youtube/v3/search?${params}`, {
      signal: ctrl.signal,
      // a key restricted to HTTP referrers needs this; harmless for an unrestricted key
      headers: { Referer: process.env.YOUTUBE_REFERER || 'https://somanitanisha.vercel.app/' },
    })
    clearTimeout(timer)
    const j = await r.json().catch(() => ({}))
    if (!r.ok) {
      const why = j?.error?.errors?.[0]?.reason || ''
      if (r.status === 403 && /quota|rateLimit|dailyLimit/i.test(why)) {
        quotaOutUntil = nextPacificMidnight(now)
        return fallback(res, 'quota')
      }
      console.error('youtube-search: API error', r.status, why) // never logs the key
      return fallback(res, 'error')
    }
    const items = (j.items || [])
      .filter((it) => it?.id?.videoId)
      .map((it) => ({
        id: it.id.videoId,
        title: decode(it.snippet?.title),
        ch: decode(it.snippet?.channelTitle),
        thumb: it.snippet?.thumbnails?.medium?.url || `https://i.ytimg.com/vi/${it.id.videoId}/mqdefault.jpg`,
        live: it.snippet?.liveBroadcastContent === 'live',
      }))
    if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value)
    cache.set(q, { at: now, items })
    return send(res, 200, { items }, 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800')
  } catch (e) {
    console.error('youtube-search: request failed', e?.name || 'error')
    return fallback(res, 'error')
  }
}
