import { useEffect, useRef, useState } from 'react'
import { Brush, Eraser, Trash2, Download, Undo2, PaintBucket } from 'lucide-react'
import { sounds } from '../system/sounds'

const COLORS = ['#1c1c1e', '#ffffff', '#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#5ac8fa', '#007aff', '#af52de', '#ff2d55', '#a2845e', '#8e8e93']

export default function Paint() {
  const canvas = useRef(null)
  const wrap = useRef(null)
  const [color, setColor] = useState('#007aff')
  const [size, setSize] = useState(6)
  const [tool, setTool] = useState('brush')
  const undo = useRef([])

  useEffect(() => {
    const c = canvas.current
    const fit = () => {
      const r = wrap.current.getBoundingClientRect()
      const snap = c.width ? c.toDataURL() : null
      const dpr = window.devicePixelRatio || 1
      c.width = r.width * dpr
      c.height = r.height * dpr
      c.style.width = r.width + 'px'
      c.style.height = r.height + 'px'
      const ctx = c.getContext('2d')
      ctx.scale(dpr, dpr)
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, r.width, r.height)
      if (snap) {
        const img = new Image()
        img.onload = () => ctx.drawImage(img, 0, 0, r.width, r.height)
        img.src = snap
      }
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [])

  const save = () => {
    undo.current.push(canvas.current.toDataURL())
    if (undo.current.length > 20) undo.current.shift()
  }

  const down = (e) => {
    const c = canvas.current
    const ctx = c.getContext('2d')
    const r = c.getBoundingClientRect()
    save()
    if (tool === 'fill') {
      ctx.fillStyle = color
      ctx.fillRect(0, 0, r.width, r.height)
      return
    }
    c.setPointerCapture(e.pointerId)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = tool === 'eraser' ? '#fff' : color
    ctx.lineWidth = tool === 'eraser' ? size * 3 : size
    ctx.beginPath()
    ctx.moveTo(e.clientX - r.left, e.clientY - r.top)
    ctx.lineTo(e.clientX - r.left + 0.1, e.clientY - r.top)
    ctx.stroke()
    const move = (ev) => {
      ctx.lineTo(ev.clientX - r.left, ev.clientY - r.top)
      ctx.stroke()
    }
    const up = () => {
      c.removeEventListener('pointermove', move)
      c.removeEventListener('pointerup', up)
    }
    c.addEventListener('pointermove', move)
    c.addEventListener('pointerup', up)
  }

  const doUndo = () => {
    const last = undo.current.pop()
    if (!last) return
    const c = canvas.current
    const r = c.getBoundingClientRect()
    const img = new Image()
    img.onload = () => c.getContext('2d').drawImage(img, 0, 0, r.width, r.height)
    img.src = last
  }

  const clear = () => {
    save()
    const c = canvas.current
    const r = c.getBoundingClientRect()
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, r.width, r.height)
    sounds.trash()
  }

  const download = () => {
    const a = document.createElement('a')
    a.download = 'my-drawing-for-tanisha.png'
    a.href = canvas.current.toDataURL('image/png')
    a.click()
    sounds.success()
  }

  return (
    <div className="paint">
      <div className="pt-tools">
        <div className="seg">
          <button className={tool === 'brush' ? 'on' : ''} onClick={() => setTool('brush')} title="Brush"><Brush size={15} /></button>
          <button className={tool === 'eraser' ? 'on' : ''} onClick={() => setTool('eraser')} title="Eraser"><Eraser size={15} /></button>
          <button className={tool === 'fill' ? 'on' : ''} onClick={() => setTool('fill')} title="Fill background"><PaintBucket size={15} /></button>
        </div>
        <div className="pt-colors">
          {COLORS.map((c) => <button key={c} style={{ background: c }} className={color === c ? 'on' : ''} onClick={() => { setColor(c); if (tool === 'eraser') setTool('brush') }} aria-label={c} />)}
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} title="Custom colour" />
        </div>
        <label className="pt-size">Size <input type="range" min="1" max="40" value={size} onChange={(e) => setSize(+e.target.value)} /></label>
        <div className="pt-actions">
          <button className="btn" onClick={doUndo} title="Undo"><Undo2 size={14} /></button>
          <button className="btn" onClick={clear} title="Clear"><Trash2 size={14} /></button>
          <button className="btn primary" onClick={download}><Download size={14} /> Save PNG</button>
        </div>
      </div>
      <div className="pt-canvas" ref={wrap}>
        <canvas ref={canvas} onPointerDown={down} />
      </div>
    </div>
  )
}
