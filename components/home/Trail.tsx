'use client'

import { useEffect, useRef } from 'react'

/**
 * The amber trail: after the hero, one comet of amber dots leaves the hero drawing and,
 * driven by the scroll, visits each element marked `data-trail` in page order (the four
 * stats, then one highlight per section), ending around the last one, the "Get my free
 * preview" button, which it keeps circling.
 *
 * Marking a stop:
 *   data-trail="text"  circle the text itself (a heading)
 *   data-trail="box"   circle the element's box (a button, a number)
 *   data-trail="infinity"  sweep a figure eight across the element (a row of numbers)
 *   data-trail="snake"     slide down through the element's lines, side to side (big words)
 *   data-trail-at="k"  optional: reach this stop when the element <span data-trail-mark="k">
 *                      is mid-screen, instead of the stop itself (used inside pinned sections)
 * The stop currently circled gets the class `trail-on`.
 */

type Stop = { el: HTMLElement; kind: string; mark: HTMLElement | null }
type Pt = { x: number; y: number }
/** A stop's path: at(0) is where the comet arrives, at(1) where it leaves. */
type Path = (u: number) => Pt

const A0 = -Math.PI * 0.62 // where each circle starts: upper left, like a hand drawing a loop
const LOOP = Math.PI * 2 * 1.06 // a little overshoot so the loop closes visibly
const smooth = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k) }
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))

function rectOf(s: Stop): DOMRect | { left: number; top: number; width: number; height: number } {
  if (s.kind === 'text') {
    const range = document.createRange()
    range.selectNodeContents(s.el)
    const t = range.getBoundingClientRect()
    if (t.width > 0) return t
  }
  if (s.kind === 'snake' && s.el.children.length) {
    // The union of the words themselves, not the column they sit in.
    let l = Infinity, tp = Infinity, r = -Infinity, b = -Infinity
    for (const c of Array.from(s.el.children)) {
      const q = c.getBoundingClientRect()
      l = Math.min(l, q.left); tp = Math.min(tp, q.top); r = Math.max(r, q.right); b = Math.max(b, q.bottom)
    }
    return { left: l, top: tp, width: r - l, height: b - tp }
  }
  return s.el.getBoundingClientRect()
}

function pathOf(s: Stop): Path {
  const r = rectOf(s)
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2
  if (s.kind === 'infinity') {
    // A figure eight across the whole row: one lobe per half, entering at the left tip.
    const a = r.width / 2 - 24, b = Math.max(40, r.height / 2 - 20)
    return (u) => { const th = -Math.PI / 2 + Math.PI * 2 * u; return { x: cx + a * Math.sin(th), y: cy + b * Math.sin(2 * th) } }
  }
  if (s.kind === 'snake') {
    // A snake sliding down through the words: three side-to-side sweeps with a small wriggle.
    const pad = 24, w = r.width / 2 + pad, h = r.height + pad * 2, top = r.top - pad
    return (u) => {
      const ph = Math.PI * 3 * u
      return { x: cx - w * Math.cos(ph) + Math.sin(u * 46) * 5, y: top + h * u + Math.sin(u * 46 + 1.3) * 5 }
    }
  }
  const pad = 12 + Math.min(r.width, r.height) * 0.12
  const rx = r.width / 2 + pad, ry = r.height / 2 + pad
  return (u) => { const a = A0 + LOOP * u; return { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry } }
}

export default function Trail() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = canvas.getContext('2d')!
    let W = 0, H = 0, dpr = 1
    const size = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1)
      W = window.innerWidth; H = window.innerHeight
      canvas.width = W * dpr; canvas.height = H * dpr
    }
    size()

    // Colours follow the theme: glowing amber on dark, deeper amber on light.
    let light = false, rgb = '242,169,59'
    const readTheme = () => {
      const root = document.documentElement
      light = !root.classList.contains('dark')
      const v = getComputedStyle(root).getPropertyValue(light ? '--amber-ink' : '--amber').trim()
      if (v) rgb = v.split(/\s+/).join(',')
    }
    readTheme()
    const mo = new MutationObserver(readTheme)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    let stops: Stop[] = []
    const collect = () => {
      stops = Array.from(document.querySelectorAll<HTMLElement>('[data-trail]')).map((el) => {
        const k = el.dataset.trailAt
        return { el, kind: el.dataset.trail || 'box', mark: k ? document.querySelector<HTMLElement>(`[data-trail-mark="${k}"]`) : null }
      })
    }
    collect()

    // Recent head positions in page coordinates, so the tail stays put on the page while scrolling.
    const tail: { x: number; y: number; t: number }[] = []
    let active: HTMLElement | null = null
    let doneAt = -1
    let raf = 0

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const t = now / 1000
      const s = window.scrollY
      const maxS = document.documentElement.scrollHeight - H
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      if (stops.length < 2) return

      // The scroll position at which each stop is centred on screen, kept increasing.
      const F: number[] = []
      stops.forEach((st, i) => {
        const r = (st.mark || st.el).getBoundingClientRect()
        let f = s + r.top + (st.mark ? 0 : r.height / 2) - H / 2
        f = Math.min(f, maxS - 4 * (stops.length - i))
        F.push(Math.max(f, i ? F[i - 1] + 1 : f))
      })
      // Each stop gets a circling window around its moment; the gaps between are flights.
      const half = F.map((f, i) => {
        if (i === 0) return 0 // the hero drawing: the comet just leaves it, no circle
        const prev = f - F[i - 1], next = i < F.length - 1 ? F[i + 1] - f : Infinity
        return Math.min(H * 0.2, prev * 0.38, next * 0.38)
      })

      const last = stops.length - 1
      if (s < F[0] - H * 0.25) { tail.length = 0; setActive(null); doneAt = -1; return }
      const fade = smooth((s - (F[0] - H * 0.25)) / (H * 0.25))

      let head: { x: number; y: number }
      let ring: { path: Path; p: number; a: number } | null = null
      let on: HTMLElement | null = null

      let i = 0
      while (i < last && s >= F[i] + half[i]) i++
      // i: the stop we are circling or flying towards.
      const lo = F[i] - half[i]
      if (s >= lo || i === 0) {
        const e = i === 0 ? null : pathOf(stops[i])
        if (!e) head = sourcePoint()
        else {
          let p = i === last ? clamp01((s - lo) / Math.max(1, F[i] - lo)) : clamp01((s - lo) / Math.max(1, 2 * half[i]))
          let extra = 0
          if (i === last && p >= 1) { if (doneAt < 0) doneAt = t; extra = (t - doneAt) * 1.4 } else if (i === last) doneAt = -1
          head = e(p + extra / LOOP)
          ring = { path: e, p: Math.min(1, p), a: 1 }
          if (stops[i].kind !== 'infinity') on = stops[i].el
        }
      } else {
        // Flying from stop i-1 (end of its circle) to stop i (start of its circle).
        const from = i - 1 === 0 ? null : pathOf(stops[i - 1])
        const a = from ? from(1) : sourcePoint()
        const b = pathOf(stops[i])(0)
        const start = F[i - 1] + half[i - 1]
        const g = clamp01((s - start) / Math.max(1, lo - start))
        const gx = smooth(g), gy = g * 0.7 + smooth(g) * 0.3 // linear in y keeps the comet near mid-screen
        const sway = Math.sin(g * Math.PI) * Math.min(W * 0.18, 160) * (i % 2 ? 1 : -1)
        head = { x: a.x + (b.x - a.x) * gx + sway, y: a.y + (b.y - a.y) * gy }
        if (from && g < 0.35) ring = { path: from, p: 1, a: 1 - g / 0.35 }
      }
      setActive(on)

      // Tail: the last ~0.6 s of head positions, drawn as shrinking amber dots.
      tail.push({ x: head.x, y: head.y + s, t })
      while (tail.length && t - tail[0].t > 0.6) tail.shift()
      ctx.globalCompositeOperation = light ? 'source-over' : 'lighter'

      if (ring) {
        const steps = 160
        ctx.strokeStyle = `rgba(${rgb},${0.75 * ring.a * fade})`
        ctx.lineWidth = 1.6
        ctx.lineCap = 'round'
        ctx.beginPath()
        for (let k = 0; k <= steps * ring.p; k++) {
          const q = ring.path(k / steps)
          if (k === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y)
        }
        ctx.stroke()
      }

      for (let k = 1; k < tail.length; k++) {
        const p0 = tail[k - 1], p1 = tail[k]
        const life = 1 - (t - p1.t) / 0.6
        const dist = Math.hypot(p1.x - p0.x, p1.y - p0.y)
        // Fill gaps after fast scrolls so the tail reads as a stream of dots, not a dotted line.
        const n = Math.min(12, Math.max(1, Math.floor(dist / 6)))
        for (let m = 0; m < n; m++) {
          const u = m / n
          const x = p0.x + (p1.x - p0.x) * u, y = p0.y + (p1.y - p0.y) * u - s
          const jitter = Math.sin((k * 7 + m) * 12.9898) * 3 * (1 - life)
          ctx.fillStyle = `rgba(${rgb},${life * 0.85 * fade})`
          const r = 0.6 + life * 2.2
          ctx.fillRect(x - r / 2 + jitter, y - r / 2 - jitter, r, r)
        }
      }

      const glow = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 26)
      glow.addColorStop(0, `rgba(${rgb},${0.55 * fade})`)
      glow.addColorStop(1, `rgba(${rgb},0)`)
      ctx.fillStyle = glow
      ctx.fillRect(head.x - 26, head.y - 26, 52, 52)
      ctx.fillStyle = light ? `rgba(${rgb},${fade})` : `rgba(255,236,200,${fade})`
      ctx.beginPath(); ctx.arc(head.x, head.y, 3.2, 0, Math.PI * 2); ctx.fill()
      ctx.globalCompositeOperation = 'source-over'
    }

    // The centre of the hero drawing (its canvas), where the comet is born.
    const sourcePoint = () => {
      const r = (stops[0].el.querySelector('canvas') || stops[0].el).getBoundingClientRect()
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
    }

    const setActive = (el: HTMLElement | null) => {
      if (el === active) return
      active?.classList.remove('trail-on')
      el?.classList.add('trail-on')
      active = el
    }

    raf = requestAnimationFrame(frame)
    const onResize = () => { size(); collect() }
    window.addEventListener('resize', onResize)
    // Stops can mount later (language switch re-renders); refresh the list now and then.
    const iv = window.setInterval(collect, 2000)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      window.clearInterval(iv)
      mo.disconnect()
      active?.classList.remove('trail-on')
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-40 h-full w-full" />
}
