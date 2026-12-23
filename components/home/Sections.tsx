'use client'

import { useEffect, useRef, useState } from 'react'
import { Mail, MessageCircle } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'
import { useModals } from '@/context/ModalContext'

const EMAIL = 'contact@sinnov.info'
const PHONE = '+261 32 04 443 74'
const WHATSAPP = 'https://wa.me/261320444374'

/** 0 → 1 once the element scrolls into view (ease-out over 1.6 s). */
function useCountUp<T extends Element>() {
  const ref = useRef<T>(null)
  const [k, setK] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setK(1); return }
    let raf = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const step = (now: number) => {
        const x = Math.min(1, (now - t0) / 1600)
        setK(1 - Math.pow(1 - x, 3))
        if (x < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }, { threshold: 0.4 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [])
  return [ref, k] as const
}

export function Stats() {
  const { t } = useLanguage()
  const [ref, k] = useCountUp<HTMLDivElement>()
  const stats = [
    { v: '2019', l: t('h.stat.since') },
    { v: `${Math.round(50 * k)}+`, l: t('h.stat.clients') },
    { v: `${Math.round(100 * k)}+`, l: t('h.stat.projects') },
    { v: '24h', l: t('h.stat.reply') },
  ]
  return (
    <section aria-label={t('h.stats.aria')} className="border-y border-line">
      {/* The amber trail sweeps this row in a figure eight as it passes (data-trail="infinity"). */}
      <div ref={ref} data-trail="infinity" className="mx-auto grid max-w-[1360px] grid-cols-2 gap-x-7 gap-y-10 px-5 py-16 sm:px-6 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.l} className="flex flex-col items-start">
            <span className="display text-[clamp(52px,6vw,96px)] leading-none text-gold">{s.v}</span>
            <span className="text-[15px] text-faint">{s.l}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

export function Training() {
  const { t } = useLanguage()
  const { openTraining } = useModals()
  return (
    <section
      id="training"
      className="scroll-mt-20 border-y border-line"
      style={{ background: 'radial-gradient(900px 500px at 15% 50%, rgba(142,155,255,0.08), transparent 70%)' }}
    >
      <div className="mx-auto grid max-w-[1360px] items-center gap-14 px-5 py-24 sm:px-6 lg:grid-cols-2">
        <div aria-hidden data-trail="snake" className="display flex flex-col items-start text-[clamp(84px,10vw,156px)] leading-[0.92]">
          <span>{t('h.tr.w1')}</span>
          <em className="pl-[0.4em] text-amber-ink">{t('h.tr.w2')}</em>
          <span className="pl-[0.8em] text-gold">{t('h.tr.w3')}</span>
        </div>
        <div className="flex flex-col gap-6">
          <h2 className="display text-[clamp(40px,4.6vw,66px)] leading-[1.02]">
            {t('h.tr.h2a')}
            <br />
            <em className="text-amber-ink">{t('h.tr.h2b')}</em>
          </h2>
          <p className="max-w-[32em] text-muted">{t('h.tr.body')}</p>
          <div className="flex flex-col">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex flex-wrap justify-between gap-x-5 gap-y-1 border-t border-line py-4 last:border-b">
                <strong>{t(`h.tr.p${i}.t`)}</strong>
                <span className="text-faint">{t(`h.tr.p${i}.d`)}</span>
              </div>
            ))}
          </div>
          <button type="button" onClick={openTraining} className="btn-ghost self-start font-bold">{t('h.tr.cta')}</button>
        </div>
      </div>
    </section>
  )
}

export function Preview() {
  const { t } = useLanguage()
  const { openContact } = useModals()
  return (
    <section id="preview" className="mx-auto max-w-[1360px] scroll-mt-20 px-5 py-24 sm:px-6">
      <div className="relative grid items-center gap-10 overflow-hidden rounded-[36px] bg-amber p-8 text-on-amber sm:p-12 lg:grid-cols-2 lg:p-[72px]">
        <div aria-hidden className="absolute -inset-[40%]" style={{ background: 'radial-gradient(circle, rgba(255,240,210,0.55), transparent 35%)', animation: 'drift 12s ease-in-out infinite' }} />
        <div className="relative flex flex-col gap-5">
          <h2 className="display text-[clamp(42px,5.6vw,84px)] leading-[0.98]">
            {t('h.pv.h2a')}
            <br />
            <em>{t('h.pv.h2b')}</em>
          </h2>
          <p className="max-w-[28em] text-lg">{t('h.pv.lead')}</p>
        </div>
        <ol className="relative flex flex-col gap-3.5">
          {[1, 2, 3].map((i) => (
            <li key={i} className="flex items-baseline gap-4 rounded-[18px] bg-[rgba(255,248,236,0.55)] px-5 py-4">
              <span className="display text-[34px] leading-none">{i}</span>
              <span><strong>{t(`h.pv.s${i}.t`)}</strong><br />{t(`h.pv.s${i}.d`)}</span>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => openContact('web')}
              data-trail="box"
              className="mt-1.5 inline-flex rounded-full bg-[#1B1206] px-7 py-4 font-bold text-[#F4EEE6] transition-transform hover:scale-[1.03]"
            >
              {t('h.pv.cta')}
            </button>
          </li>
        </ol>
      </div>
    </section>
  )
}

export function Faq() {
  const { t } = useLanguage()
  const [open, setOpen] = useState(0)
  return (
    <section id="faq" className="mx-auto flex max-w-[900px] flex-col gap-7 px-5 pb-20 pt-10 sm:px-6">
      <h2 className="display text-[clamp(40px,5vw,64px)] leading-[1.02]">{t('h.faq.title')}</h2>
      <div className="border-t border-line">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="border-b border-line">
            <h3>
              <button
                type="button"
                onClick={() => setOpen(open === i ? 0 : i)}
                aria-expanded={open === i}
                aria-controls={`faq-${i}`}
                className="flex min-h-[68px] w-full items-center justify-between gap-4 py-4 text-left text-lg font-bold"
              >
                {t(`h.faq.${i}.q`)}
                <span aria-hidden className={`text-[26px] font-normal text-amber-ink transition-transform duration-300 ${open === i ? 'rotate-45' : ''}`}>+</span>
              </button>
            </h3>
            {/* Answers stay in the HTML (hidden) so search engines and AI can read them. */}
            <div id={`faq-${i}`} hidden={open !== i}>
              <p className="mb-6 max-w-[40em] text-muted">{t(`h.faq.${i}.a`)}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export function Contact() {
  const { t } = useLanguage()
  const { openContact } = useModals()
  const magnet = useRef<HTMLButtonElement>(null)

  const onMove = (e: React.MouseEvent) => {
    const m = magnet.current
    if (!m || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = m.getBoundingClientRect()
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2)
    const k = Math.hypot(dx, dy) < 260 ? 0.3 : 0
    m.style.transform = `translate(${dx * k}px, ${dy * k}px)`
  }

  const pill =
    'flex items-center gap-3 rounded-full border border-amber/60 bg-bg2 py-2.5 pl-2.5 pr-6 text-base font-bold shadow-[0_10px_40px_rgb(var(--glow)/0.18)] transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] hover:scale-110 hover:border-amber sm:text-lg'

  return (
    <section
      id="contact"
      onMouseMove={onMove}
      onMouseLeave={() => { if (magnet.current) magnet.current.style.transform = 'none' }}
      className="relative overflow-hidden px-5 pb-28 pt-24 text-center sm:px-6"
      style={{ background: 'radial-gradient(800px 400px at 50% 100%, rgb(var(--glow) / 0.22), transparent 70%)' }}
    >
      <div className="mx-auto flex max-w-[900px] flex-col items-center gap-7">
        <h2 className="display text-[clamp(48px,7.4vw,120px)] leading-[0.95]">
          {t('h.ct.h2a')}
          <br />
          <em className="text-amber-ink">{t('h.ct.h2b')}</em>
        </h2>
        <p className="max-w-[30em] text-muted">{t('h.ct.lead')}</p>
        <button
          ref={magnet}
          type="button"
          onClick={() => openContact('')}
          data-trail="box"
          className="flex h-44 w-44 items-center justify-center rounded-full bg-amber px-6 text-center font-extrabold leading-snug text-on-amber shadow-[0_20px_60px_rgb(var(--glow)/0.35)] transition-transform duration-200"
        >
          {t('h.ct.cta')}
        </button>
        <p className="text-sm font-semibold text-faint">{t('h.ct.or')}</p>
        <div className="flex flex-wrap justify-center gap-4">
          {/* The bounce lives on the wrapper, the grow-on-hover on the link, so they don't fight. */}
          <span className="inline-block hover:[animation-play-state:paused]" style={{ animation: 'bounce-soft 2.6s ease-in-out infinite' }}>
            <a href={`mailto:${EMAIL}?subject=Free%20homepage%20preview`} className={pill} aria-label={`${t('h.ct.email')}: ${EMAIL}`}>
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-amber text-on-amber"><Mail className="h-5 w-5" aria-hidden /></span>
              {EMAIL}
            </a>
          </span>
          <span className="inline-block hover:[animation-play-state:paused]" style={{ animation: 'bounce-soft 2.6s ease-in-out .5s infinite' }}>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className={pill} aria-label={`${t('h.ct.whatsapp')}: ${PHONE}`}>
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#25D366] text-white"><MessageCircle className="h-5 w-5" aria-hidden /></span>
              {PHONE}
            </a>
          </span>
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  const { t } = useLanguage()
  const { openLegal } = useModals()
  const link = 'font-medium text-muted underline-offset-4 hover:text-ink hover:underline'
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-5 pb-9 pt-7 text-sm text-faint sm:px-6">
        <span className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="S.Innovation" width={22} height={24} className="h-6 w-[22px] object-contain" />
          {t('footer.copyright').replace('{year}', String(new Date().getFullYear()))}
        </span>
        <nav aria-label="Legal" className="flex items-center gap-5">
          <button type="button" onClick={() => openLegal('privacy')} className={link}>{t('footer.privacy')}</button>
          <button type="button" onClick={() => openLegal('terms')} className={link}>{t('footer.terms')}</button>
        </nav>
      </div>
    </footer>
  )
}
