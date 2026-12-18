import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { parseFrontmatter, renderMarkdown } from '../system/markdown'

// Every .md file in src/content/posts becomes a blog post automatically.
const files = import.meta.glob('../content/posts/*.md', { query: '?raw', import: 'default', eager: true })
const POSTS = Object.entries(files)
  .map(([path, raw]) => {
    const { meta, body } = parseFrontmatter(raw)
    const first = body.split('\n').find((l) => l.trim() && !l.startsWith('#')) || ''
    return { id: path, title: meta.title || path.split('/').pop(), date: meta.date || '', tags: meta.tags || '', body, excerpt: first.replace(/[*_`>#[\]]/g, '').slice(0, 90) }
  })
  .sort((a, b) => (a.date < b.date ? 1 : -1))

export default function Notes() {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(POSTS[0]?.id)
  const list = POSTS.filter((p) => (p.title + p.body).toLowerCase().includes(q.toLowerCase()))
  const post = POSTS.find((p) => p.id === sel)
  const html = useMemo(() => (post ? renderMarkdown(post.body) : ''), [post])
  return (
    <div className={'notes' + (sel ? ' has-sel' : '')}>
      <aside className="n-list">
        <div className="n-search"><Search size={13} /><input placeholder="Search posts" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        {list.map((p) => (
          <button key={p.id} className={sel === p.id ? 'on' : ''} onClick={() => setSel(p.id)}>
            <b>{p.title}</b>
            <small><span>{p.date}</span> {p.excerpt}</small>
          </button>
        ))}
        {!list.length && <p className="s-muted" style={{ padding: 12 }}>No posts found.</p>}
      </aside>
      <article className="n-body scroll">
        {post && (
          <>
            <button className="n-back" onClick={() => setSel(null)}>‹ All posts</button>
            <div className="n-date">{post.date} {post.tags && `· ${post.tags}`}</div>
            <div className="md" dangerouslySetInnerHTML={{ __html: html }} />
          </>
        )}
      </article>
    </div>
  )
}
