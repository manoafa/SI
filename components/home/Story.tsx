'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import { useTheme } from '@/context/ThemeContext'
import { useModals } from '@/context/ModalContext'
import { ParticleEngine } from '@/lib/particleEngine'

/**
 * The hero: a pinned scene, 4.4 screens tall. Scrolling moves the amber dots through five
 * drawings (logo, school, cause, brand, contact) while the text on the left changes with them.
 */
export default function Story() {
  const { t } = useLanguage()
  const { theme } = useTheme()
  const { openContact } = useModals()
  const storyRef = useRef<HTMLElement>(null)
  const sceneRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engine = useRef<any>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const e: any = new ParticleEngine(canvas, { reduced, light: !document.documentElement.classList.contains('dark') })
    engine.current = e

    const onScroll = () => {
      const el = storyRef.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const span = r.height - window.innerHeight
      const v = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) * 4 : 0
      e.setTarget(v)
      setActive(Math.round(v))
    }
    let w = window.innerWidth
    const onResize = () => {
      e.sizeCanvas()
      // Rebuild the dots only when crossing the phone/desktop threshold (it changes the dot count).
      if ((w < 700) !== (window.innerWidth < 700)) { e.buildShapes(); e.sizeCanvas() }
      w = window.innerWidth
      onScroll()
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)

    // Pause drawing while the hero is off screen, to save battery further down the page.
    const io = new IntersectionObserver(([entry]) => {
      if (reduced) return
      if (entry.isIntersecting) { cancelAnimationFrame(e.raf); e.raf = requestAnimationFrame(e.loop) }
      else cancelAnimationFrame(e.raf)
    })
    if (storyRef.current) io.observe(storyRef.current)

    return () => {
      e.destroy()
      io.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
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

  const show = (i: number) => ({
    opacity: active === i ? 1 : 0,
    transform: active === i ? 'none' : active > i ? 'translateY(-28px)' : 'translateY(28px)',
    pointerEvents: (active === i ? 'auto' : 'none') as React.CSSProperties['pointerEvents'],
    visibility: (active === i ? 'visible' : 'hidden') as React.CSSProperties['visibility'],
  })
  const fade = 'transition-[opacity,transform,visibility] duration-700 ease-[cubic-bezier(.2,.8,.2,1)]'

  return (
    <section id="top" ref={storyRef} className="relative h-[440vh]" aria-label="S.Innovation">
      <div
        ref={sceneRef}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        className="sticky top-0 h-[100svh] overflow-hidden"
        style={{
          background:
            'radial-gradient(700px circle at var(--mx, 70%) var(--my, 45%), rgb(var(--glow) / 0.12), transparent 70%), radial-gradient(1200px 700px at 75% 50%, rgb(var(--panel)), rgb(var(--bg)) 70%)',
        }}
      >
        <div className="mx-auto flex h-full max-w-[1360px] flex-col justify-center gap-2 px-5 pb-6 pt-24 sm:px-6 lg:grid lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-12 lg:pb-14 lg:pt-24">
          <div className="flex flex-col gap-5 lg:gap-7">
            <div className="grid">
              <div className={`col-start-1 row-start-1 flex flex-col gap-4 lg:gap-6 ${fade}`} style={show(0)}>
                <h1 className="display text-[clamp(38px,5.4vw,84px)] leading-[0.98]">
                  {t('h.hero.h1a')}
                  <br />
                  <em className="text-amber-ink">{t('h.hero.h1b')}</em>
                </h1>
                <p className="max-w-[31em] text-[clamp(15px,1.3vw,19px)] text-muted">{t('h.hero.sub')}</p>
                <div className="flex flex-wrap items-center gap-3">
                  <button type="button" onClick={() => openContact('web')} className="btn-amber">{t('h.hero.cta1')}</button>
                  <a href="#work" className="btn-ghost">{t('h.hero.cta2')}</a>
                </div>
              </div>
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className={`col-start-1 row-start-1 flex flex-col gap-3 lg:gap-5 ${fade}`} style={show(i)} aria-hidden={active !== i}>
                  <h2 className="display text-[clamp(36px,5.2vw,76px)] leading-none">{t(`h.st.${i}.t`)}</h2>
                  <p className="max-w-[29em] text-[clamp(15px,1.3vw,19px)] text-muted">{t(`h.st.${i}.b`)}</p>
                </div>
              ))}
            </div>

          </div>

          <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center gap-1 lg:flex-none">
            <div className="relative aspect-square h-full max-h-[600px] max-w-full lg:h-auto lg:w-full">
              <canvas ref={canvasRef} role="img" aria-label={t(`h.shape.${active}`)} className="absolute inset-0 h-full w-full" />
            </div>
            <span className="rounded-full border border-line bg-bg2/70 px-4 py-1.5 text-xs font-bold text-gold sm:text-sm">{t(`h.tag.${active}`)}</span>
          </div>
        </div>

      </div>
    </section>
  )
}
