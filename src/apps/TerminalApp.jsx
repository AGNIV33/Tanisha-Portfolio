import { useEffect, useRef, useState } from 'react'
import { profile as p } from '../data/profile'
import { APPS } from './registry'
import { sounds } from '../system/sounds'
import { answer, hireHighlights, wordMatch } from '../system/brain'

const PROMPT = `visitor@${p.firstName.toLowerCase()}-mac ~ %`
const strip = (t) => t.replace(/\*\*/g, '')

// Every command reads the live portfolio content (the admin panel updates it).
const HELP = [
  ['help', 'show this list'],
  ['about', `who ${p.firstName} is`],
  ['skills', 'what she works with'],
  ['experience', 'internships and roles'],
  ['education', 'degrees and schools'],
  ['projects', 'her projects'],
  ['certs', 'certificates'],
  ['awards', 'achievements'],
  ['contact', 'how to reach her'],
  ['resume', 'open the one-page resume'],
  ['hire', 'why hire her, in short'],
  ['ask <question>', 'ask the assistant, e.g. ask did she work at google'],
  ['open <app>', 'open an app, e.g. open photos'],
  ['ls, cat <file>', 'look around'],
  ['history, date, echo', 'the usual'],
  ['sound on|off', 'sound effects'],
  ['theme light|dark|auto', 'appearance'],
  ['clear', 'clear the screen'],
  ['exit', 'close Terminal'],
]
const COMMANDS = ['help', 'about', 'whoami', 'skills', 'experience', 'education', 'projects', 'certs', 'certificates', 'awards', 'achievements', 'contact', 'resume', 'hire', 'ask', 'open', 'ls', 'cat', 'history', 'date', 'echo', 'sound', 'theme', 'clear', 'exit', 'sudo', 'coffee', 'matrix', 'rm']

export default function TerminalApp({ sys }) {
  const [lines, setLines] = useState([`Last login: ${new Date().toDateString()} on ttys000`, `Welcome to TanishaOS. Type "help" to see what you can do.`])
  const [input, setInput] = useState('')
  const [hist, setHist] = useState([])
  const [hi, setHi] = useState(-1)
  const end = useRef(null)
  const inp = useRef(null)
  useEffect(() => { end.current?.scrollIntoView() }, [lines])

  const run = (raw) => {
    const cmd = raw.trim()
    const [c, ...args] = cmd.split(/\s+/)
    const a = args.join(' ')
    let out = []
    switch (c?.toLowerCase()) {
      case '': break
      case 'help':
        out = ['Commands:', ...HELP.map(([k, v]) => `  ${k.padEnd(22)} ${v}`), '', 'Tip: Tab completes, ↑ ↓ go through history.']
        break
      case 'about': case 'whoami': out = [`${p.name}: ${p.role}, ${p.location}`, p.tagline, '', ...(p.about || []).slice(0, 2)]; break
      case 'skills': out = Object.entries(p.skills).map(([k, v]) => `${k.padEnd(12)} ${v.join(', ')}`); break
      case 'experience': case 'exp': out = (p.experience || []).flatMap((e) => [`• ${e.title}, ${e.org}  (${e.period})`, `    ${e.detail}`]); break
      case 'education': out = (p.education || []).map((e) => `• ${e.title}, ${e.org} (${e.period})${e.detail ? ': ' + e.detail : ''}`); break
      case 'projects': out = p.projects.map((x) => `• ${x.name.padEnd(30)} ${x.summary}`); break
      case 'certs': case 'certificates': out = (p.certificates || []).map((x) => `• ${x.name} · ${x.issuer}${x.date ? ` (${x.date})` : ''}`); break
      case 'awards': case 'achievements': out = (p.achievements || []).map((x) => `🏆 ${x}`); break
      case 'contact': out = [`email     ${p.email}`, ...p.socials.map((s) => `${s.label.toLowerCase().padEnd(9)} ${s.url}`), '', 'Type "open mail" to write to her from here.']; break
      case 'hire': out = [`Why ${p.firstName}:`, ...hireHighlights().map((x) => `  ✓ ${x}`), '', 'Type "resume" for the one-page version.']; break
      case 'resume': out = ['Opening Recruiter Mode…']; sys.ui({ recruiter: true }); break
      case 'ask': out = a ? strip(answer(a).text).split('\n') : ['usage: ask <question>   e.g. ask what did she win']; break
      case 'history': out = [...hist].reverse().map((h, i) => `${String(i + 1).padStart(4)}  ${h}`); break
      case 'sound':
        if (/^(on|off)$/.test(a)) { sys.setSetting({ uiSounds: a === 'on' }); out = [`Sound effects ${a}.`]; if (a === 'on') setTimeout(() => sounds.preview(), 50) }
        else out = [`Sound effects are ${sys.state.settings.uiSounds ? 'on' : 'off'}. Use: sound on | sound off`]
        break
      case 'theme':
        if (/^(light|dark|auto)$/.test(a)) { sys.setSetting({ theme: a }); out = [`Theme set to ${a}.`] } else out = ['usage: theme light | dark | auto']
        break
      case 'ls': out = a.includes('-a') ? ['.', '..', '.secrets', 'Projects', 'Certificates', 'Resume.pdf', 'about.txt'] : ['Projects', 'Certificates', 'Resume.pdf', 'about.txt']; break
      case 'cat':
        if (/about/.test(a)) out = p.about
        else if (/secret/.test(a)) out = ['cat: .secrets: Is a directory. Try Ctrl/⌘+Shift+. in Finder 👀']
        else if (/resume/i.test(a)) { out = ['Opening resume…']; sys.ui({ recruiter: true }) }
        else out = [`cat: ${a || '?'}: No such file`]
        break
      case 'open': {
        const id = Object.keys(APPS).find((k) => k === a.toLowerCase() || APPS[k].title.toLowerCase() === a.toLowerCase() || APPS[k].words?.includes(a.toLowerCase()))
        if (id) { sys.open(id); out = [`Opening ${APPS[id].title}…`] } else out = [`open: app "${a}" not found`]
        break
      }
      case 'sudo':
        if (/hire/.test(a)) { out = ['[sudo] password for visitor: ********', '✅ Access granted. Excellent decision.', `Opening Mail so you can tell ${p.firstName} the good news…`]; sounds.success(); setTimeout(() => sys.open('mail', { compose: true, subject: "We'd love to hire you!" }), 900) }
        else out = ['visitor is not in the sudoers file. This incident will be reported. 🚨']
        break
      case 'coffee': out = ['    ( (', '     ) )', '  ........', '  |      |]', '  \\      /', "   `----'", 'Here you go ☕']; break
      case 'matrix': out = Array.from({ length: 8 }, () => Array.from({ length: 48 }, () => (Math.random() > 0.5 ? '1' : '0')).join('')); break
      case 'rm': out = ['Nice try. 😏']; break
      case 'clear': setLines([]); return
      case 'exit': sys.dispatch({ type: 'closeApp', app: 'terminal' }); return
      case 'date': out = [new Date().toString()]; break
      case 'echo': out = [a]; break
      default: {
        // A typo ("skils") gets a suggestion; a question ("who is she?") goes to the assistant.
        const near = COMMANDS.find((k) => wordMatch(c.toLowerCase(), k) >= 0.7)
        if (near) out = [`zsh: command not found: ${c}. Did you mean "${near}"?`]
        else if (cmd.split(/\s+/).length > 2 || cmd.endsWith('?')) out = strip(answer(cmd).text).split('\n')
        else out = [`zsh: command not found: ${c}. Type "help".`]
      }
    }
    setLines((l) => [...l, `${PROMPT} ${cmd}`, ...out])
  }

  return (
    <div className="terminal" onClick={() => inp.current?.focus()}>
      {lines.map((l, i) => <div key={i}>{l || ' '}</div>)}
      <form onSubmit={(e) => { e.preventDefault(); run(input); if (input.trim()) setHist((h) => [input, ...h]); setHi(-1); setInput('') }}>
        <span>{PROMPT}</span>
        <input
          ref={inp}
          autoFocus
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          enterKeyHint="send"
          aria-label="Terminal command"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp') { const n = Math.min(hi + 1, hist.length - 1); setHi(n); setInput(hist[n] || ''); e.preventDefault() }
            if (e.key === 'ArrowDown') { const n = Math.max(hi - 1, -1); setHi(n); setInput(n < 0 ? '' : hist[n]); e.preventDefault() }
            if (e.key === 'Tab') {
              e.preventDefault()
              const v = input.trimStart().toLowerCase()
              if (!v) return
              if (v.startsWith('open ')) {
                const part = v.slice(5)
                const hit = Object.keys(APPS).filter((k) => k.startsWith(part))
                if (hit.length === 1) setInput('open ' + hit[0])
                else if (hit.length) setLines((l) => [...l, `${PROMPT} ${input}`, hit.join('   ')])
                return
              }
              const hit = COMMANDS.filter((k) => k.startsWith(v))
              if (hit.length === 1) setInput(hit[0] + ' ')
              else if (hit.length) setLines((l) => [...l, `${PROMPT} ${input}`, hit.join('   ')])
            }
          }}
        />
      </form>
      <div ref={end} />
    </div>
  )
}
