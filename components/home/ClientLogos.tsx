'use client'

import { useCallback, useEffect, useRef } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'

const CLIENTS = [
  { name: 'Jacarandas Spices & Ingredients', href: 'https://jacarandas-si.com/', logo: '/client/Jacarandas-SI.svg' },
  { name: 'Futurmap', href: 'https://www.futurmap.com/', logo: '/client/Futurmap.png' },
  { name: 'be ys Outsourcing Services', href: 'https://www.be-ys-outsourcing-services.com/', logo: '/client/be-ys.png' },
  { name: 'GEOMAP', href: 'https://www.geomap.mg/', logo: '/client/geomap.png' },
  { name: 'ISCAM Business School', href: 'https://www.iscam.mg/', logo: '/client/iscam.png' },
  { name: 'FMFP', href: 'https://www.fmfp.mg/', logo: '/client/fmfp.jpg' },
  { name: 'OMNIS', href: 'https://omnis.mg/', logo: '/client/OMNIS.png' },
  { name: 'Tsiky Solidarité', href: 'https://tsikysolidarite.org/', logo: '/client/TsikySolidarite.png' },
  { name: 'Rebuild & Restore Madagascar', href: 'https://rnr.mg/', logo: '/client/RnR.png' },
  { name: 'Radio Madagasikara ho an’i Kristy', href: 'https://rmk.mg/', logo: '/client/RMK.png' },
  { name: 'Owazis', href: 'https://owazis.com/', logo: '/client/owazis.png', zoom: 1.7 },
]

/** Seconds for one full lap of the logo strip. */
const LAP_MS = 36000

/**
 * Infinite logo strip: it scrolls by itself, pauses on hover, can be dragged or scrolled
 * left and right, and each logo opens the client's website. The list is rendered twice and
 * the scroll position wraps at the halfway point, so it never runs out.
 */
export default function ClientLogos() {
  const { t } = useLanguage()
  const scroller = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const moved = useRef(false)
  const lastX = useRef(0)
  const hovered = useRef(false)

  const shift = useCallback((delta: number) => {
    const el = scroller.current
    if (!el) return
    const half = el.scrollWidth / 2
    if (half <= 1) return
    let pos = el.scrollLeft + delta
    while (pos >= half) pos -= half
    while (pos < 0) pos += half
    el.scrollLeft = pos
  }, [])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    let last = performance.now()
    let carry = 0
    const tick = (now: number) => {
      const el = scroller.current
      const dt = Math.min(now - last, 32)
      last = now
      if (el && !dragging.current && !hovered.current) {
        // scrollLeft only takes whole pixels on some browsers, so keep the remainder.
        carry += ((el.scrollWidth / 2) / LAP_MS) * dt
        const step = Math.floor(carry)
        if (step >= 1) { carry -= step; shift(step) }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [shift])

  const nudge = (dir: 1 | -1) => {
    const el = scroller.current
    if (!el) return
    const step = Math.max(260, Math.floor(el.clientWidth * 0.6)) * dir
    // Animate the jump by hand so the wrap-around keeps working.
    const start = performance.now()
    let done = 0
    const anim = (now: number) => {
      const k = Math.min(1, (now - start) / 450)
      const eased = 1 - Math.pow(1 - k, 3)
      const target = step * eased
      shift(target - done)
      done = target
      if (k < 1) requestAnimationFrame(anim)
    }
    requestAnimationFrame(anim)
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return // touch uses native scrolling
    dragging.current = true
    moved.current = false
    lastX.current = e.clientX
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging.current) return
    const dx = e.clientX - lastX.current
    lastX.current = e.clientX
    if (Math.abs(dx) > 1) moved.current = true
    shift(-dx)
  }
  const endDrag = () => { dragging.current = false }

  return (
    <section aria-labelledby="trust" className="py-16">
      <div className="mx-auto mb-10 flex max-w-[1360px] flex-wrap items-end justify-between gap-4 px-5 sm:px-6">
        <h2 data-trail="text" id="trust" className="display max-w-[16em] text-[clamp(34px,4.4vw,64px)] leading-[1.02]">{t('h.logos.title')}</h2>
        <p className="text-faint">{t('h.logos.lead')}</p>
      </div>

      <div
        className="relative"
        onMouseEnter={() => { hovered.current = true }}
        onMouseLeave={() => { hovered.current = false; endDrag() }}
      >
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-bg to-transparent sm:w-28" />
        <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-bg to-transparent sm:w-28" />
        <button
          type="button"
          onClick={() => nudge(-1)}
          aria-label={t('h.logos.prev')}
          className="absolute left-3 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-bg2 shadow-lg transition hover:scale-110 hover:border-amber sm:left-6"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
        <button
          type="button"
          onClick={() => nudge(1)}
          aria-label={t('h.logos.next')}
          className="absolute right-3 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-bg2 shadow-lg transition hover:scale-110 hover:border-amber sm:right-6"
        >
          <ChevronRight className="h-6 w-6" />
        </button>

        <div
          ref={scroller}
          className="scrollbar-hide cursor-grab overflow-x-auto overflow-y-hidden active:cursor-grabbing"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onScroll={() => shift(0)}
          onClickCapture={(e) => { if (moved.current) { e.preventDefault(); e.stopPropagation(); moved.current = false } }}
        >
          <ul className="flex w-max gap-5 px-5 py-4 sm:gap-6">
            {[...CLIENTS, ...CLIENTS].map((c, i) => (
              <li key={`${c.href}-${i}`} aria-hidden={i >= CLIENTS.length || undefined}>
                <a
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  draggable={false}
                  tabIndex={i >= CLIENTS.length ? -1 : undefined}
                  title={c.name}
                  className="flex h-28 w-56 items-center overflow-hidden justify-center rounded-3xl border border-line bg-white px-6 shadow-lg transition duration-300 hover:-translate-y-1.5 hover:scale-105 hover:border-amber hover:shadow-2xl sm:h-32 sm:w-64"
                >
                  <span className="relative h-16 w-full sm:h-20" style={'zoom' in c ? { transform: `scale(${c.zoom})` } : undefined}>
                    <Image src={c.logo} alt={c.name} fill sizes="256px" draggable={false} className="pointer-events-none object-contain" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
