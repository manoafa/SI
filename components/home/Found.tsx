'use client'

import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '@/context/LanguageContext'

/** "They'll ask an AI": a chat answer types itself and recommends whatever brand the visitor types. */
export default function Found() {
  const { t } = useLanguage()
  const [brand, setBrand] = useState('')
  const [n, setN] = useState(0)
  const [visible, setVisible] = useState(false)
  const [cycle, setCycle] = useState(0)
  const box = useRef<HTMLDivElement>(null)

  const name = brand.trim() || t('h.found.placeholder')
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'yourbrand'
  const answer = t('h.found.answer').replace('{brand}', name)

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 })
    if (box.current) io.observe(box.current)
    return () => io.disconnect()
  }, [])

  // Restart typing when the answer changes (new brand or language) or when it scrolls into view.
  useEffect(() => {
    if (!visible) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(answer.length); return }
    setN(0)
    let i = 0
    let again = 0
    const id = window.setInterval(() => {
      i += 2
      setN(Math.min(i, answer.length))
      if (i >= answer.length) {
        window.clearInterval(id)
        again = window.setTimeout(() => setCycle((c) => c + 1), 6000)
      }
    }, 40)
    return () => { window.clearInterval(id); window.clearTimeout(again) }
  }, [answer, visible, cycle])

  const done = n >= answer.length

  return (
    <section id="found" className="mx-auto grid max-w-[1360px] items-center gap-14 px-5 py-24 sm:px-6 lg:grid-cols-2">
      <div className="flex flex-col gap-6">
        <h2 data-trail="text" className="display text-[clamp(40px,5.2vw,76px)] leading-none">
          {t('h.found.h2a')}
          <br />
          <em className="text-amber-ink">{t('h.found.h2b')}</em>
        </h2>
        <p className="max-w-[30em] text-muted">{t('h.found.lead')}</p>
        <dl className="flex flex-col gap-4">
          {(['seo', 'aeo', 'geo'] as const).map((k) => (
            <div key={k} className="flex gap-5 border-t border-line pt-4">
              <dt className="w-14 shrink-0 font-extrabold uppercase text-amber-ink">{k}</dt>
              <dd className="text-muted">{t(`h.found.${k}`)}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div ref={box} className="flex flex-col gap-3.5">
        <label className="flex flex-wrap items-center gap-2.5 text-[15px] text-muted">
          {t('h.found.try')}
          <input
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder={t('h.found.placeholder')}
            maxLength={22}
            className="w-[12em] rounded-full border border-amber bg-panel px-4 py-2.5 font-bold text-ink placeholder:text-faint focus:outline-none"
          />
        </label>
        <div className="flex min-h-[320px] flex-col gap-4 rounded-[28px] border border-line bg-bg2 p-6 shadow-[0_50px_100px_rgba(0,0,0,0.35)]">
          <div className="flex gap-1.5">{[0, 1, 2].map((d) => <span key={d} className="h-2.5 w-2.5 rounded-full bg-line" />)}</div>
          <div className="max-w-[80%] self-end rounded-[18px_18px_4px_18px] bg-panel px-4 py-3">{t('h.found.q')}</div>
          <div className="min-h-[96px] max-w-[92%] rounded-[18px_18px_18px_4px] bg-[#F4EEE6] px-4 py-3.5 text-[#1B1206]" aria-live="polite">
            <span className="sr-only">{answer}</span>
            <span aria-hidden>{answer.slice(0, n)}</span>
            <span aria-hidden className="ml-0.5 inline-block h-[1em] w-0.5 bg-[#1B1206] align-[-2px]" style={{ animation: 'blink 1s step-end infinite' }} />
          </div>
          {done && (
            <div className="flex flex-wrap gap-2 text-[13px]" style={{ animation: 'rise .5s both' }}>
              <span className="rounded-full bg-panel px-3 py-1 text-gold">{slug}.com</span>
              <span className="rounded-full bg-panel px-3 py-1 text-muted">{t('h.found.reviews')}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
