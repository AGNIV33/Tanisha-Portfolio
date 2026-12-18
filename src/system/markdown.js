// Tiny markdown → HTML renderer for blog posts (headings, lists, quotes, code, links, images, emphasis).
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function inline(s) {
  return esc(s)
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img alt="$1" src="$2" loading="lazy" />')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>')
}

export function parseFrontmatter(raw) {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?/)
  const meta = {}
  if (m) m[1].split('\n').forEach((l) => {
    const i = l.indexOf(':')
    if (i > 0) meta[l.slice(0, i).trim()] = l.slice(i + 1).trim().replace(/^["']|["']$/g, '')
  })
  return { meta, body: m ? raw.slice(m[0].length) : raw }
}

export function renderMarkdown(md) {
  const lines = md.replace(/\r/g, '').split('\n')
  let html = ''
  let list = null
  let code = null
  const closeList = () => {
    if (list) html += `</${list}>`
    list = null
  }
  for (const line of lines) {
    if (code !== null) {
      if (line.startsWith('```')) {
        html += `<pre><code>${esc(code)}</code></pre>`
        code = null
      } else code += line + '\n'
      continue
    }
    if (line.startsWith('```')) {
      closeList()
      code = ''
      continue
    }
    let m
    if ((m = line.match(/^(#{1,4})\s+(.*)/))) {
      closeList()
      html += `<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`
    } else if ((m = line.match(/^\s*[-*]\s+(.*)/))) {
      if (list !== 'ul') { closeList(); html += '<ul>'; list = 'ul' }
      html += `<li>${inline(m[1])}</li>`
    } else if ((m = line.match(/^\s*\d+\.\s+(.*)/))) {
      if (list !== 'ol') { closeList(); html += '<ol>'; list = 'ol' }
      html += `<li>${inline(m[1])}</li>`
    } else if ((m = line.match(/^>\s?(.*)/))) {
      closeList()
      html += `<blockquote>${inline(m[1])}</blockquote>`
    } else if (/^---+$/.test(line.trim())) {
      closeList()
      html += '<hr/>'
    } else if (line.trim()) {
      closeList()
      html += `<p>${inline(line)}</p>`
    } else closeList()
  }
  closeList()
  return html
}
