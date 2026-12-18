import { useEffect, useRef, useState } from 'react'
import { profile as p } from '../data/profile'
import { APPS } from './registry'
import { sounds } from '../system/sounds'

const PROMPT = `visitor@${p.firstName.toLowerCase()}-mac ~ %`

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
        out = ['Commands:', '  whoami        about Tanisha', '  skills        what she works with', '  projects      list projects', '  contact       how to reach her', '  open <app>    open an app (e.g. open music)', '  ls / ls -a    list files', '  cat <file>    read a file', '  sudo hire tanisha', '  matrix, coffee, clear, exit']
        break
      case 'whoami': out = [`${p.name}: ${p.role}`, p.tagline]; break
      case 'skills': out = Object.entries(p.skills).map(([k, v]) => `${k.padEnd(12)} ${v.join(', ')}`); break
      case 'projects': out = p.projects.map((x) => `• ${x.name.padEnd(18)} ${x.summary}`); break
      case 'contact': out = [`email: ${p.email}`, ...p.socials.map((s) => `${s.label.toLowerCase()}: ${s.url}`)]; break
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
      default: out = [`zsh: command not found: ${c}. Type "help".`]
    }
    setLines((l) => [...l, `${PROMPT} ${cmd}`, ...out])
  }

  return (
    <div className="terminal" onClick={() => inp.current?.focus()}>
      {lines.map((l, i) => <div key={i}>{l || ' '}</div>)}
      <form onSubmit={(e) => { e.preventDefault(); run(input); setHist((h) => [input, ...h]); setHi(-1); setInput('') }}>
        <span>{PROMPT}</span>
        <input
          ref={inp}
          autoFocus
          spellCheck={false}
          autoCapitalize="off"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp') { const n = Math.min(hi + 1, hist.length - 1); setHi(n); setInput(hist[n] || ''); e.preventDefault() }
            if (e.key === 'ArrowDown') { const n = Math.max(hi - 1, -1); setHi(n); setInput(n < 0 ? '' : hist[n]); e.preventDefault() }
          }}
        />
      </form>
      <div ref={end} />
    </div>
  )
}
