// The assistant's "brain": answers questions from the portfolio content only.
// No AI service, no API key: plain keyword + fuzzy (typo-tolerant) matching over the profile.
// The profile object is patched in place by the admin panel content (content.js), so this always
// reads the newest data. When nothing matches well enough, it says so honestly instead of guessing.
import { profile as p } from '../data/profile.js'

const STOP = new Set(
  'a an the is are was were be been am i you he she it they we her his its their our my me your to of in on at for with from by and or but so do does did can could would should will shall about tell show give what whats which who whom how when where why please pls any some this that these those there here has have had just also more most very much many hai hain ka ki ke ko se me mein ne kya'.split(' ')
)

export const norm = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9₹%+#.\s]/g, ' ').replace(/\s+/g, ' ').trim()
export const tokens = (s) => norm(s).split(' ').map((w) => w.replace(/^\.+|\.+$/g, '')).filter((w) => w && !STOP.has(w))

// Edit distance (insert, delete, swap two letters) with an early stop.
function dist(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1
  const prev2 = new Array(b.length + 1)
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    let best = i
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1)
      cur[j] = v
      if (v < best) best = v
    }
    if (best > max) return max + 1
    for (let j = 0; j <= b.length; j++) prev2[j] = prev[j]
    prev = cur
  }
  return prev[b.length]
}

// How well one query word matches one text word: 1 exact, a bit less for prefixes and small typos.
export function wordMatch(q, w) {
  if (q === w) return 1
  if (q.length >= 3 && w.startsWith(q)) return 0.85
  if (w.length >= 4 && q.startsWith(w)) return 0.8
  if (q.length < 5 || q[0] !== w[0]) return 0 // typos only on longer words, and the first letter must match
  const max = q.length >= 8 ? 2 : 1
  const d = dist(q, w, max)
  return d <= max ? 0.75 - (d - 1) * 0.1 : 0
}

// Share of query words found (fuzzily) in a text: 0..1.
export function fuzzyScore(query, text) {
  const qs = Array.isArray(query) ? query : tokens(query)
  if (!qs.length) return 0
  const ws = Array.isArray(text) ? text : tokens(text)
  let sum = 0
  for (const q of qs) {
    let best = 0
    for (const w of ws) {
      const m = wordMatch(q, w)
      if (m > best) best = m
      if (best === 1) break
    }
    sum += best
  }
  return sum / qs.length
}

// ── Topics. Each has trigger words (English + a little Hinglish) and builds its answer from the profile.
const list = (a) => a.map((x) => `• ${x}`).join('\n')
const first = () => p.firstName || p.name

const TOPICS = [
  {
    id: 'greet',
    words: ['hi', 'hey', 'hello', 'hii', 'namaste', 'yo', 'hola', 'sup', 'morning', 'evening'],
    answer: () => `Hi! 👋 I'm ${first()}'s assistant. Ask me about her skills, experience, projects, education or how to reach her.`,
  },
  {
    id: 'thanks',
    words: ['thanks', 'thank', 'thx', 'shukriya', 'dhanyavad', 'great', 'awesome', 'cool', 'nice'],
    answer: () => `Happy to help! Anything else you'd like to know about ${first()}?`,
  },
  {
    id: 'bot',
    words: ['you', 'bot', 'assistant', 'ai', 'chatgpt', 'gpt', 'real', 'human', 'work', 'how'],
    need: ['bot', 'assistant', 'ai', 'chatgpt', 'gpt', 'human', 'robot'],
    answer: () => `I'm a small offline assistant built into this portfolio. I don't use any AI service: I match your question against what's written on this site, so I only know what ${first()} has shared here.`,
  },
  {
    id: 'about',
    phrase: /\bwho is\b|kaun hai|introduce|tell me about (her|tanisha)( somani)?$/,
    words: ['who', 'about', 'introduce', 'introduction', 'yourself', 'herself', 'summary', 'overview', 'background', 'kaun', 'bio', 'profile', 'tanisha', 'somani'],
    answer: () => `${p.name} is a ${p.role} based in ${p.location}. ${p.tagline}${p.about?.[1] ? ' ' + p.about[1] : ''}`,
    cards: () => [{ app: 'about', title: 'About Me', sub: 'Open her profile', open: 'about' }, { app: 'resume', title: 'Recruiter Mode', sub: 'One-page resume', open: 'resume' }],
  },
  {
    id: 'skills',
    words: ['skill', 'skills', 'strengths', 'strength', 'good', 'expertise', 'tools', 'tech', 'stack', 'abilities', 'know', 'competencies', 'hunar', 'excel', 'software'],
    answer: () => `Here's what ${first()} works with:\n` + Object.entries(p.skills || {}).map(([k, v]) => `• **${k}:** ${v.join(', ')}`).join('\n'),
  },
  {
    id: 'projects',
    words: ['project', 'projects', 'built', 'portfolio', 'case', 'study', 'studies', 'research', 'made'],
    answer: () => (p.projects?.length ? `Some of ${first()}'s projects:\n` + list(p.projects.map((x) => `**${x.name}** (${x.category}, ${x.year}): ${x.summary}`)) : `${first()} hasn't listed projects here yet.`),
    cards: () => (p.projects || []).map((x) => ({ app: 'projects', title: x.name, sub: `${x.category} · ${x.year}`, open: 'projects' })),
  },
  {
    id: 'experience',
    words: ['experience', 'experiences', 'job', 'jobs', 'intern', 'internship', 'internships', 'worked', 'work', 'company', 'companies', 'career', 'role', 'roles', 'kaam', 'naukri', 'leadership', 'positions'],
    answer: () => (p.experience?.length ? `${first()}'s experience:\n` + list(p.experience.map((e) => `**${e.title}**, ${e.org} (${e.period})`)) + '\n\nAsk about any one of them for details, e.g. "' + (p.experience[0]?.org || 'the first one') + '".' : 'No experience is listed yet.'),
    cards: () => [{ app: 'timeline', title: 'Timeline', sub: 'Her full journey', open: 'timeline' }],
  },
  {
    id: 'education',
    words: ['education', 'study', 'studied', 'college', 'university', 'degree', 'school', 'graduate', 'graduation', 'bba', 'qualification', 'padhai', 'academic', 'academics', 'class', 'marks'],
    answer: () => list((p.education || []).map((e) => `**${e.title}**, ${e.org} (${e.period})${e.detail ? `: ${e.detail}` : ''}`)),
  },
  {
    id: 'grades',
    words: ['cgpa', 'gpa', 'grades', 'grade', 'score', 'percentage', 'marks', 'result', 'topper'],
    need: ['cgpa', 'gpa', 'grades', 'grade', 'percentage', 'marks', 'score', 'result'],
    answer: () => list((p.education || []).filter((e) => e.detail).map((e) => `${e.title}: ${e.detail}`)),
  },
  {
    id: 'contact',
    words: ['contact', 'email', 'mail', 'reach', 'connect', 'linkedin', 'message', 'touch', 'sampark', 'call', 'phone', 'number', 'socials', 'social'],
    answer: () => `You can email ${first()} at **${p.email}**${(p.socials || []).length ? `, or find her on ${p.socials.map((s) => s.label).join(', ')}` : ''}. The Mail app here sends her a message straight away, and the Calendar app shows when she's free to chat.`,
    cards: () => [{ app: 'mail', title: 'Write an email', sub: p.email, open: 'mail' }, { app: 'calendar', title: 'See availability', sub: 'Calendar', open: 'calendar' }],
  },
  {
    id: 'hire',
    phrase: /why .*hire|hire her|should (we|i) (hire|pick|choose)|good fit|right fit/,
    words: ['hire', 'hiring', 'why', 'recruit', 'recruiter', 'candidate', 'fit', 'choose', 'stand', 'unique', 'value', 'pitch'],
    need: ['hire', 'hiring', 'recruit', 'recruiter', 'candidate', 'fit', 'choose', 'pitch', 'unique'],
    answer: () => `Why ${first()}, in short:\n` + list(hireHighlights()) + `\n\nOpen Recruiter Mode for a one-page resume${p.resumePdf ? ' and the PDF' : ''}.`,
    cards: () => [{ app: 'resume', title: 'Recruiter Mode', sub: 'One-page resume', open: 'resume' }, { app: 'mail', title: 'Contact her', sub: p.email, open: 'mail' }],
  },
  {
    id: 'open',
    phrase: /open to|available|looking for|notice period|can (she|i) join|when can she/,
    words: ['open', 'available', 'availability', 'looking', 'opportunity', 'opportunities', 'free', 'seeking', 'joining', 'notice', 'relocate', 'relocation', 'remote'],
    answer: () => `Yes! ${first()} is open to: ${p.openTo}.${p.availability?.timezone ? ` She's in ${p.availability.timezone}; the Calendar app shows her usual free slots.` : ''}`,
    cards: () => [{ app: 'calendar', title: 'See availability', sub: 'Calendar', open: 'calendar' }],
  },
  {
    id: 'certs',
    words: ['certificate', 'certificates', 'certification', 'certifications', 'course', 'courses', 'badge', 'badges', 'certified'],
    answer: () => (p.certificates?.length ? list(p.certificates.map((c) => `**${c.name}** · ${c.issuer}${c.date ? ` (${c.date})` : ''}`)) : 'No certificates are listed yet.'),
    cards: () => (p.certificates || []).map((c) => ({ app: 'certificates', title: c.name, sub: c.issuer, open: 'certificates' })),
  },
  {
    id: 'awards',
    words: ['achievement', 'achievements', 'award', 'awards', 'won', 'win', 'winner', 'competition', 'competitions', 'prize', 'accomplishment', 'accomplishments', 'proud', 'honours'],
    answer: () => (p.achievements?.length ? list(p.achievements) : 'No achievements are listed yet.'),
  },
  {
    id: 'location',
    phrase: /where .*(live|based|from|stay)|kaha.* (rehti|se)/,
    words: ['where', 'location', 'live', 'lives', 'based', 'city', 'country', 'from', 'kahan', 'kaha', 'hometown'],
    need: ['where', 'location', 'live', 'lives', 'based', 'city', 'country', 'kahan', 'kaha', 'hometown'],
    answer: () => `${first()} is based in ${p.location}.`,
  },
  {
    id: 'hobbies',
    words: ['hobby', 'hobbies', 'fun', 'free', 'interests', 'interest', 'passion', 'dance', 'kathak', 'music', 'photography', 'weekend', 'outside'],
    need: ['hobby', 'hobbies', 'fun', 'interests', 'interest', 'passion', 'dance', 'kathak', 'weekend', 'outside'],
    answer: () => {
      const dance = [...(p.about || []), ...(p.achievements || [])].find((x) => /kathak|danc/i.test(x))
      return `${dance ? `${first()} is a trained Kathak dancer. ` : ''}Peek at the Photos app for her photography and the Music app for her favourite tunes. 🎶`
    },
    cards: () => [{ app: 'photos', title: 'Photos', sub: 'Gallery', open: 'photos' }, { app: 'music', title: 'Music', sub: 'Her playlist', open: 'music' }],
  },
  {
    id: 'resume',
    words: ['resume', 'cv', 'pdf', 'download', 'biodata'],
    answer: () => (p.resumePdf ? `You can download ${first()}'s resume as a PDF from Recruiter Mode (the Resume icon on the desktop).` : `Recruiter Mode (the Resume icon) shows ${first()}'s one-page resume, and you can save it as a PDF from there.`),
    cards: () => [{ app: 'resume', title: 'Recruiter Mode', sub: p.resumePdf ? 'Resume + PDF download' : 'One-page resume', open: 'resume' }],
  },
  {
    id: 'private',
    words: ['age', 'old', 'salary', 'ctc', 'expected', 'expectation', 'married', 'religion', 'caste', 'address', 'birthday', 'dob', 'born', 'pay', 'package'],
    need: ['age', 'old', 'salary', 'ctc', 'expected', 'expectation', 'married', 'religion', 'caste', 'address', 'birthday', 'dob', 'born', 'package'],
    answer: () => `That isn't shared on this portfolio, so I can't answer it. You can ask ${first()} directly at ${p.email}.`,
  },
]

// Short "why hire her" points, built from the data (numbers first, nothing invented).
export function hireHighlights() {
  const out = []
  const deg = p.education?.[0]
  if (deg) out.push(`${deg.title} from ${deg.org}${deg.detail ? ` (${deg.detail.replace(/\.$/, '')})` : ''}`)
  const jobs = (p.experience || []).filter((e) => /intern|analyst|project/i.test(e.title))
  if (jobs.length) out.push(`${jobs.length} internships and live projects, incl. ${jobs.slice(0, 3).map((e) => e.org).join(', ')}`)
  ;(p.achievements || []).slice(0, 2).forEach((a) => out.push(a))
  const lead = (p.experience || []).find((e) => /director|president|captain|lead|coordinator/i.test(e.title))
  if (lead) out.push(`Leadership: ${lead.title}, ${lead.org}`)
  return out.slice(0, 5)
}

// Every concrete item on the portfolio, so a question about "Google" or "IIM Lucknow" finds it.
function entities() {
  const out = []
  ;(p.experience || []).forEach((e) => out.push({ kind: 'Experience', key: `${e.org} ${e.title}`, text: `${e.title} ${e.org} ${e.detail}`, answer: `**${e.title}**, ${e.org} (${e.period}): ${e.detail}`, card: { app: 'timeline', title: e.org, sub: e.title, open: 'timeline' } }))
  ;(p.projects || []).forEach((x) => out.push({ kind: 'Project', key: x.name, text: `${x.name} ${x.category} ${x.summary} ${x.description || ''} ${(x.tech || []).join(' ')}`, answer: `**${x.name}** (${x.category}, ${x.year}): ${x.description || x.summary}`, card: { app: 'projects', title: x.name, sub: x.category, open: 'projects' } }))
  ;(p.education || []).forEach((e) => out.push({ kind: 'Education', key: `${e.title} ${e.org}`, text: `${e.title} ${e.org} ${e.detail}`, answer: `**${e.title}**, ${e.org} (${e.period})${e.detail ? `: ${e.detail}` : ''}` }))
  ;(p.certificates || []).forEach((c) => out.push({ kind: 'Certificate', key: `${c.name} ${c.issuer}`, text: `${c.name} ${c.issuer} certificate`, answer: `**${c.name}**, certificate from ${c.issuer}${c.date ? ` (${c.date})` : ''}.`, card: { app: 'certificates', title: c.name, sub: c.issuer, open: 'certificates' } }))
  ;(p.achievements || []).forEach((a) => out.push({ kind: 'Achievement', key: a, text: a, answer: a }))
  Object.entries(p.skills || {}).forEach(([k, v]) => out.push({ kind: 'Skills', key: k, text: `${k} ${v.join(' ')}`, answer: `**${k}:** ${v.join(', ')}` }))
  return out
}

// How specific each word is across all entities (rare words like "google" count more than "intern").
function weights(ents) {
  const df = new Map()
  ents.forEach((e) => new Set(tokens(e.text)).forEach((w) => df.set(w, (df.get(w) || 0) + 1)))
  return (w) => {
    let best = 0
    for (const [k, n] of df) if (wordMatch(w, k) >= 0.75) best = Math.max(best, 1 / Math.sqrt(n))
    return best
  }
}

// Topic score, and which query words it used up.
function topicScore(t, qs, raw) {
  let hit = 0
  let needHit = !t.need
  const used = new Set()
  for (const q of qs) {
    let best = 0
    for (const w of t.words) best = Math.max(best, wordMatch(q, w))
    if (best >= 0.75) { hit += best; used.add(q) }
    if (t.need && best >= 0.75 && t.need.some((w) => wordMatch(q, w) >= 0.75)) needHit = true
  }
  if (t.phrase?.test(raw)) { hit += 1.5; needHit = true }
  return { score: needHit ? hit : 0, used }
}

// Which kind of item fits each topic (used to prefer e.g. a skill group for "marketing skills").
const KIND_FOR = { skills: 'Skills', experience: 'Experience', projects: 'Project', education: 'Education', certs: 'Certificate', awards: 'Achievement' }

const UNKNOWN = () => `I'm not sure about that one, and I only answer from what's on this portfolio, so I won't guess. Try asking about ${first()}'s skills, experience, projects, education, achievements or how to contact her.`

// Main entry: { text, cards, confident }
export function answer(question) {
  const raw = norm(question)
  const qs = tokens(question)
  if (!qs.length) return { text: UNKNOWN(), cards: [], confident: false }

  // 1. Best topic (skills, contact, hire…)
  let topic = null
  let tScore = 0
  let used = new Set()
  for (const t of TOPICS) {
    const r = topicScore(t, qs, raw)
    if (r.score > tScore) { tScore = r.score; topic = t; used = r.used }
  }
  if (topic && (tScore < 0.75 || (topic.id === 'bot' && tScore < 1))) { topic = null; used = new Set() }

  // 2. Best specific item, using only the words the topic did not explain ("google" in "did she work at google").
  const rest = qs.filter((q) => !used.has(q))
  const ents = entities()
  const wOf = weights(ents)
  let ent = null
  let eScore = 0
  for (const e of ents) {
    const ws = tokens(e.text)
    let s = 0
    for (const q of rest) {
      const w = wOf(q)
      if (w < 0.3) continue
      let best = 0
      for (const x of ws) best = Math.max(best, wordMatch(q, x))
      if (best >= 0.75) s += best * w
    }
    if (topic && KIND_FOR[topic.id] === e.kind) s *= 1.5
    if (s > eScore) { eScore = s; ent = e }
  }

  // 3. A named thing (Google, IIM Lucknow, Kathak…) is the most specific answer.
  if (ent && eScore >= 0.5) {
    const more = ents.filter((e) => e !== ent && e.kind === ent.kind && fuzzyScore(rest, e.key) >= 0.6).slice(0, 2)
    return { text: [ent.answer, ...more.map((m) => m.answer)].join('\n\n'), cards: ent.card ? [ent.card] : [], confident: true }
  }
  if (topic) {
    // Asked about a skill that is not on the site ("does she know python")? Say so instead of pretending.
    const unknown = rest.filter((q) => q.length > 2 && !ents.some((e) => fuzzyScore([q], e.text) >= 0.75) && !TOPICS.some((t) => t.words.some((w) => wordMatch(q, w) >= 0.75)))
    if (topic.id === 'skills' && unknown.length) {
      return { text: `I don't see "${unknown.join(' ')}" listed on this portfolio. ` + topic.answer(), cards: [], confident: false }
    }
    return { text: topic.answer(), cards: topic.cards?.() || [], confident: true }
  }
  if (ent && eScore >= 0.3) {
    return { text: `I think you mean this:\n${ent.answer}`, cards: ent.card ? [ent.card] : [], confident: false }
  }
  return { text: UNKNOWN(), cards: [], confident: false }
}

export const suggestions = () => [`Who is ${first()}?`, 'Why should we hire her?', 'What are her skills?', 'Tell me about her internships', 'What did she win?', 'How can I contact her?']
