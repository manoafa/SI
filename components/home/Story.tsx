'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import { useTheme } from '@/context/ThemeContext'
import { useModals } from '@/context/ModalContext'
import { ParticleEngine } from '@/lib/particleEngine'

const CHAPTERS = 5
const smooth = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k) }

/**
 * The hero: a pinned scene, 4.4 screens tall, always one row with two columns (phones too).
 * Each scroll step morphs the amber dots into the next drawing (logo, school, cause, brand,
 * contact) and swaps the sides: the dots fly across to the other column while the text
 * slides the opposite way. Positions follow the scroll continuously, written straight to
 * the DOM each frame so React doesn't re-render while scrolling.
 */
export default function Story() {
  const { t } = useLanguage()
  const { theme } = useTheme()
  const { openContact } = useModals()
  const storyRef = useRef<HTMLElement>(null)
  const sceneRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const artRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([])
  const engine = useRef<any>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const e: any = new ParticleEngine(canvas, { reduced, light: !document.documentElement.classList.contains('dark') })
    engine.current = e

    let target = 0
    let p = 0
    let raf = 0
    let visible = true

    const readScroll = () => {
      const el = storyRef.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const span = r.height - window.innerHeight
      target = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) * (CHAPTERS - 1) : 0
      e.setTarget(target)
      setActive(Math.round(target))
    }

    // Lay out the two columns for progress p: which side the dots are on, and each chapter's text fade.
    const layout = () => {
      const stage = stageRef.current, text = textRef.current, art = artRef.current
      if (!stage || !text || !art) return
      const k = Math.min(CHAPTERS - 2, Math.floor(p)), f = p - k
      const m = smooth((f - 0.2) / 0.6) // the crossing happens in the middle of each scroll step
      const side = k % 2 === 0 ? m : 1 - m // 0: dots on the right, 1: dots on the left
      const W = stage.clientWidth
      text.style.transform = `translate3d(${side * (W - text.offsetWidth)}px, -50%, 0)`
      art.style.transform = `translate3d(${(1 - side) * (W - art.offsetWidth)}px, -50%, 0) scale(${1 - Math.sin(m * Math.PI) * 0.12})`
      chapterRefs.current.forEach((c, i) => {
        if (!c) return
        const d = Math.abs(p - i)
        const o = Math.min(1, Math.max(0, 1 - (d - 0.15) / 0.25))
        c.style.opacity = String(o)
        c.style.transform = `translate3d(0, ${(i - p) * 40}px, 0)`
        c.style.visibility = o > 0.01 ? 'visible' : 'hidden'
        c.style.pointerEvents = o > 0.6 ? 'auto' : 'none'
      })
    }

    const tick = () => {
      p += (target - p) * (reduced ? 1 : 0.09)
      if (Math.abs(target - p) < 0.0005) p = target
      layout()
      raf = visible ? requestAnimationFrame(tick) : 0
    }

    let w = window.innerWidth
    const onResize = () => {
      e.sizeCanvas()
      // Rebuild the dots only when crossing the phone/desktop threshold (it changes the dot count).
      if ((w < 700) !== (window.innerWidth < 700)) { e.buildShapes(); e.sizeCanvas() }
      w = window.innerWidth
      readScroll()
      layout()
    }
    // One chapter per scroll gesture. Inside the pinned hero, wheel and swipe don't scroll freely:
    // each gesture glides to the next chapter (0.75 s) and then holds it, so even a fast scroller
    // sees every drawing and its text. At the first and last chapter, the page scrolls normally.
    const chapterY = (i: number) => {
      const el = storyRef.current!
      const top = el.getBoundingClientRect().top + window.scrollY
      return top + (i / (CHAPTERS - 1)) * (el.offsetHeight - window.innerHeight)
    }
    const inHero = () => {
      const y = window.scrollY
      return y >= chapterY(0) - 2 && y <= chapterY(CHAPTERS - 1) + 2
    }
    let animEnd = 0, lastInput = 0, glide = 0
    const glideTo = (y: number) => {
      cancelAnimationFrame(glide)
      const y0 = window.scrollY, t0 = performance.now(), dur = reduced ? 1 : 750
      animEnd = t0 + dur
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / dur)
        window.scrollTo({ top: y0 + (y - y0) * smooth(k), behavior: 'instant' as ScrollBehavior })
        if (k < 1) glide = requestAnimationFrame(step)
      }
      glide = requestAnimationFrame(step)
    }
    // Which chapter a gesture in direction dir leads to, or null when it should leave the hero.
    const nextChapter = (dir: number) => {
      const c = target
      const n = dir > 0 ? Math.floor(c + 0.02) + 1 : Math.ceil(c - 0.02) - 1
      return n < 0 || n > CHAPTERS - 1 ? null : n
    }
    const tryStep = (dir: number) => {
      const now = performance.now()
      // Hold each chapter: a new gesture after a short pause, or a steady scroll every 0.5 s.
      const ready = now > animEnd && (now - lastInput > 160 || now > animEnd + 500)
      lastInput = now
      if (!ready) return
      const n = nextChapter(dir)
      if (n !== null) glideTo(chapterY(n))
    }
    const onWheel = (ev: WheelEvent) => {
      if (ev.ctrlKey || Math.abs(ev.deltaY) < Math.abs(ev.deltaX) || !inHero()) return
      const dir = Math.sign(ev.deltaY)
      if (!dir) return
      const busy = performance.now() < animEnd + 120
      if (!busy && nextChapter(dir) === null) return // first/last chapter: let the page scroll on
      ev.preventDefault()
      tryStep(dir)
    }
    let touchY = 0, touchMode: 'none' | 'step' | 'native' = 'none'
    const onTouchStart = (ev: TouchEvent) => { touchY = ev.touches[0].clientY; touchMode = 'none' }
    const onTouchMove = (ev: TouchEvent) => {
      if (touchMode === 'native') return
      const dy = touchY - ev.touches[0].clientY
      if (touchMode === 'none') {
        if (Math.abs(dy) < 6) return
        if (!inHero() || nextChapter(Math.sign(dy)) === null) { touchMode = 'native'; return }
        touchMode = 'step'
      }
      ev.preventDefault()
      if (Math.abs(dy) > 28) { tryStep(Math.sign(dy)); touchY = ev.touches[0].clientY }
    }
    if (!reduced) {
      window.addEventListener('wheel', onWheel, { passive: false })
      window.addEventListener('touchstart', onTouchStart, { passive: true })
      window.addEventListener('touchmove', onTouchMove, { passive: false })
    }

    readScroll()
    p = target
    layout()
    raf = requestAnimationFrame(tick)
    window.addEventListener('scroll', readScroll, { passive: true })
    window.addEventListener('resize', onResize)

    // Pause both loops while the hero is off screen, to save battery further down the page.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !raf) raf = requestAnimationFrame(tick)
      if (reduced) return
      if (visible) { cancelAnimationFrame(e.raf); e.raf = requestAnimationFrame(e.loop) }
      else cancelAnimationFrame(e.raf)
    })
    if (storyRef.current) io.observe(storyRef.current)

    return () => {
      e.destroy()
      io.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', readScroll)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      cancelAnimationFrame(glide)
    }
  }, [])

  useEffect(() => { engine.current?.setLight(theme === 'light') }, [theme])

  const onMove = useCallback((ev: React.MouseEvent) => {
    const scene = sceneRef.current, canvas = canvasRef.current, e = engine.current
    if (!scene || !canvas || !e) return
    const r = scene.getBoundingClientRect(), cr = canvas.getBoundingClientRect()
    scene.style.setProperty('--mx', `${ev.clientX - r.left}px`)
    scene.style.setProperty('--my', `${ev.clientY - r.top}px`)
    e.pointer((ev.clientX - r.left) / r.width - 0.5, (ev.clientY - r.top) / r.height - 0.5, ev.clientX - cr.left, ev.clientY - cr.top)
  }, [])
  const onLeave = useCallback(() => engine.current?.pointer(0, 0, -9999, -9999), [])

  const body = 'max-w-[31em] text-[14.5px] sm:text-[clamp(13px,0.9vw+8px,19px)] leading-snug text-muted sm:leading-relaxed'

  return (
    <section id="top" ref={storyRef} className="relative h-[440vh]" aria-label="S.Innovation">
      {/* Where the trail leaves the hero: the last scroll step, as the pin releases. */}
      <span aria-hidden data-trail-mark="heroEnd" className="pointer-events-none absolute bottom-[50vh] left-0 h-px w-px" />
      <div
        ref={sceneRef}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        className="sticky top-0 h-[100svh] overflow-hidden"
        style={{
          background:
            'radial-gradient(700px circle at var(--mx, 70%) var(--my, 45%), rgb(var(--glow) / 0.12), transparent 70%), radial-gradient(1200px 700px at 50% 50%, rgb(var(--panel)), rgb(var(--bg)) 70%)',
        }}
      >
        <div className="mx-auto h-full max-w-[1360px] px-3 pb-2 pt-16 sm:px-6 sm:pb-4 sm:pt-20 lg:pb-10 lg:pt-24">
          <div ref={stageRef} className="relative h-full">
            {/* Text column */}
            <div ref={textRef} className="absolute left-0 top-1/2 w-[52%] will-change-transform sm:w-[50%]" style={{ transform: 'translate3d(0,-50%,0)' }}>
              <div className="grid items-center">
                <div ref={(el) => { chapterRefs.current[0] = el }} className="col-start-1 row-start-1 flex flex-col gap-3 self-center sm:gap-5 lg:gap-6">
                  <h1 className="display text-[30px] sm:text-[clamp(26px,6.4vw,84px)] leading-[1.02] sm:leading-[0.98]">
                    {t('h.hero.h1a')}
                    <br />
                    <em className="text-amber-ink">{t('h.hero.h1b')}</em>
                  </h1>
                  <p className={body}>{t('h.hero.sub')}</p>
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-3">
                    <button type="button" onClick={() => openContact('web')} className="btn-amber px-4 py-3 text-[13px] sm:px-6 sm:py-3.5 sm:text-base">
                      {t('h.hero.cta1')}
                    </button>
                    <a href="#work" className="btn-ghost px-4 py-3 text-[13px] sm:px-6 sm:py-3.5 sm:text-base">{t('h.hero.cta2')}</a>
                  </div>
                </div>
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    ref={(el) => { chapterRefs.current[i] = el }}
                    className="col-start-1 row-start-1 flex flex-col gap-3 self-center sm:gap-5"
                    style={{ opacity: 0, visibility: 'hidden' }}
                    aria-hidden={active !== i}
                  >
                    <h2 className="display text-[30px] sm:text-[clamp(26px,6vw,76px)] leading-none">{t(`h.st.${i}.t`)}</h2>
                    <p className={body}>{t(`h.st.${i}.b`)}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Dots column: the canvas alone is centred on the text; the tag hangs below it. */}
            <div
              ref={artRef}
              data-trail="source"
              data-trail-at="heroEnd"
              className="absolute left-0 top-1/2 w-[46%] will-change-transform sm:w-[46%]"
              style={{ transform: 'translate3d(0,-50%,0)' }}
            >
              <div className="relative mx-auto aspect-square scale-[1.5] sm:scale-100" style={{ width: 'min(100%, calc(100svh - 190px))' }}>
                <canvas ref={canvasRef} role="img" aria-label={t(`h.shape.${active}`)} className="absolute inset-0 h-full w-full" />
              </div>
              <span className="absolute left-1/2 top-full mt-12 -translate-x-1/2 whitespace-nowrap rounded-full border border-line bg-bg2/70 px-3 py-1 text-[10px] font-bold text-gold sm:mt-2 sm:px-4 sm:py-1.5 sm:text-sm">{t(`h.tag.${active}`)}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
