// macOS-style "genie" effect, drawn on one <canvas>.
// 1) Take a picture of the window once (done early, when the mouse reaches the window buttons).
// 2) Every frame, draw that picture row by row: each row is squeezed toward the dock icon,
//    so the window bends into a smooth funnel and pours into the dock.
// Only one canvas is redrawn per frame, so it stays at full frame rate.

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const smooth = (t) => t * t * (3 - 2 * t)

let lib = null
const loadLib = () => (lib ||= import('html-to-image'))

// Picture of a window, cached on the element for a few seconds.
export async function snapshot(el, maxAge = 4000) {
  const c = el.__genieSnap
  if (c && performance.now() - c.at < maxAge && c.w === el.offsetWidth && c.h === el.offsetHeight) return c.img
  if (el.__genieBusy) return el.__genieBusy
  el.__genieBusy = (async () => {
    try {
      const { toCanvas } = await loadLib()
      const img = await toCanvas(el, {
        skipFonts: true,
        pixelRatio: Math.min(2, window.devicePixelRatio || 1),
        style: { position: 'static', margin: '0', transform: 'none', animation: 'none', transition: 'none', visibility: 'visible', opacity: '1' },
        filter: (n) => !(n.tagName === 'IFRAME' || n.tagName === 'VIDEO'),
      })
      el.__genieSnap = { img, at: performance.now(), w: el.offsetWidth, h: el.offsetHeight }
      return img
    } catch {
      return null
    } finally {
      el.__genieBusy = null
    }
  })()
  return el.__genieBusy
}

// Warm the picture up ahead of time (e.g. on hovering the window buttons).
export const prewarm = (el) => { if (el) snapshot(el) }

/**
 * @param {HTMLElement} el  the window
 * @param {{x:number,y:number,w:number}} target  dock icon centre-x, top-y, width
 * @param {'in'|'out'} dir  'in' = minimize, 'out' = restore
 */
export async function genie(el, target, dir = 'in', duration = 560) {
  const r = el.getBoundingClientRect()
  if (dir === 'out') el.style.visibility = 'hidden'
  const img = await snapshot(el, dir === 'out' ? Infinity : 4000)
  if (!img || !r.width) return fallback(el, target, dir)

  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const cv = document.createElement('canvas')
  cv.className = 'genie-stage'
  cv.width = innerWidth * dpr
  cv.height = innerHeight * dpr
  cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:4999;pointer-events:none;'
  document.body.appendChild(cv)
  const ctx = cv.getContext('2d')
  ctx.scale(dpr, dpr)
  ctx.imageSmoothingQuality = 'high'
  el.style.visibility = 'hidden'

  const { left, top, width: W, height: H } = r
  const ty = target.y
  const tl = target.x - target.w / 2
  const tr = target.x + target.w / 2
  const fall = Math.max(1, ty - top)
  const ROW = 2 // css px per drawn row
  const rows = Math.ceil(H / ROW)
  const sw = img.width
  const shs = img.height / H // source px per css px

  const draw = (p) => {
    const b = ease(clamp(p / 0.45)) // bend
    const s = ease(clamp((p - 0.28) / 0.72)) // slide
    ctx.clearRect(0, 0, innerWidth, innerHeight)
    ctx.globalAlpha = p > 0.88 ? 1 - ((p - 0.88) / 0.12) * 0.8 : 1
    for (let i = 0; i < rows; i++) {
      const y0 = top + i * ROW
      const y1 = Math.min(top + H, y0 + ROW)
      const Y0 = y0 + (ty - y0) * s
      const Y1 = y1 + (ty - y1) * s
      if (Y1 - Y0 < 0.05) continue
      const k = b * smooth(clamp(((Y0 + Y1) / 2 - top) / fall))
      const l = left + (tl - left) * k
      const rr = left + W + (tr - (left + W)) * k
      ctx.drawImage(img, 0, (y0 - top) * shs, sw, (y1 - y0) * shs, l, Y0, rr - l, Y1 - Y0 + 0.6)
    }
  }

  return new Promise((resolve) => {
    const t0 = performance.now()
    draw(dir === 'in' ? 0 : 1)
    const tick = (now) => {
      const t = clamp((now - t0) / duration)
      draw(dir === 'in' ? t : 1 - t)
      if (t < 1) requestAnimationFrame(tick)
      else {
        cv.remove()
        if (dir === 'out') el.style.visibility = ''
        resolve()
      }
    }
    requestAnimationFrame(tick)
  })
}

// If the picture can't be taken, shrink the window toward the dock instead.
function fallback(el, target, dir) {
  el.style.visibility = ''
  const r = el.getBoundingClientRect()
  const dx = target.x - (r.left + r.width / 2)
  const dy = target.y - (r.top + r.height / 2)
  const frames = [
    { transform: 'none', opacity: 1 },
    { transform: `translate(${dx}px, ${dy}px) scale(.05)`, opacity: 0 },
  ]
  const a = el.animate(dir === 'in' ? frames : frames.reverse(), { duration: 420, easing: 'cubic-bezier(.5,0,.3,1)' })
  return a.finished.then(() => { if (dir === 'in') el.style.visibility = 'hidden' }).catch(() => {})
}

// Dock icon position for an app (centre-x, top, width).
export function dockTargetRect(title) {
  const el = [...document.querySelectorAll('.dock-item')].find((d) => d.getAttribute('aria-label') === title)
  const icon = el?.querySelector('.app-icon') || el
  const r = icon?.getBoundingClientRect()
  if (r) return { x: r.left + r.width / 2, y: r.top + 4, w: r.width * 0.9 }
  return { x: innerWidth / 2, y: innerHeight - 50, w: 48 }
}
