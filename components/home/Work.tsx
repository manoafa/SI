'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'

const PROJECTS = [
  { domain: 'learning.iscam.mg', url: 'https://learning.iscam.mg', shot: '/work/iscam-home.jpg' },
  { domain: 'rnr.mg', url: 'https://rnr.mg', shot: '/work/rnr-desktop.jpg' },
  { domain: 'owazis.com', url: 'https://owazis.com', shot: '/work/owazis-desktop.jpg' },
]

export default function Work() {
  const { t } = useLanguage()
  const [tab, setTab] = useState(0)
  const [auto, setAuto] = useState(true)
  const tilt = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!auto || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => setTab((x) => (x + 1) % 3), 6000)
    return () => window.clearInterval(id)
  }, [auto])

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!tilt.current) return
    const r = e.currentTarget.getBoundingClientRect()
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 12
    const rx = -((e.clientY - r.top) / r.height - 0.5) * 8
    tilt.current.style.transform = `rotateY(${ry}deg) rotateX(${rx}deg)`
  }
  const onLeave = () => { if (tilt.current) tilt.current.style.transform = 'none' }
  const p = PROJECTS[tab]

  return (
    <section id="work" className="mx-auto flex max-w-[1360px] scroll-mt-20 flex-col gap-10 px-5 pb-16 pt-24 sm:px-6 lg:pt-32">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <h2 data-trail="text" className="display max-w-[12em] text-[clamp(40px,5.2vw,76px)] leading-none">
          {t('h.work.h2a')}
          <br />
          <em className="text-amber-ink">{t('h.work.h2b')}</em>
        </h2>
        <p className="max-w-[27em] text-muted">{t('h.work.lead')}</p>
      </div>

      <div role="tablist" aria-label={t('h.work.tabsAria')} className="flex flex-wrap gap-2.5">
        {PROJECTS.map((_, i) => (
          <button
            key={i}
            role="tab"
            id={`work-tab-${i}`}
            aria-selected={tab === i}
            aria-controls="work-panel"
            onClick={() => { setTab(i); setAuto(false) }}
            className={`min-h-[48px] rounded-full border px-6 font-bold transition-colors ${tab === i ? 'border-amber bg-amber text-on-amber' : 'border-line hover:border-amber'}`}
          >
            {t(`h.work.${i}.label`)}
          </button>
        ))}
      </div>

      <div id="work-panel" role="tabpanel" aria-labelledby={`work-tab-${tab}`} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
        <div onMouseMove={onMove} onMouseLeave={onLeave} style={{ perspective: 1400 }}>
          <div ref={tilt} className="overflow-hidden rounded-[18px] border border-line bg-panel shadow-[0_50px_100px_rgba(0,0,0,0.45)] transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)]">
            <div className="flex items-center gap-1.5 px-3.5 py-2.5">
              {[0, 1, 2].map((d) => <span key={d} className="h-2.5 w-2.5 rounded-full bg-line" />)}
              <span className="ml-2.5 rounded-md bg-bg/60 px-3 py-0.5 text-[13px] text-muted">{p.domain}</span>
            </div>
            <div className="relative aspect-[16/10] bg-white">
              {PROJECTS.map((x, i) => (
                <Image
                  key={x.shot}
                  src={x.shot}
                  alt={t(`h.work.${i}.alt`)}
                  fill
                  sizes="(max-width: 1024px) 100vw, 680px"
                  className="object-cover object-top transition-[opacity,transform] duration-700"
                  style={{ opacity: tab === i ? 1 : 0, transform: tab === i ? 'scale(1)' : 'scale(1.06)' }}
                />
              ))}
            </div>
          </div>
        </div>

        <div key={tab} className="flex flex-col gap-4" style={{ animation: 'rise .6s cubic-bezier(.2,.8,.2,1) both' }}>
          <span className="text-[15px] font-bold text-amber-ink">{t(`h.work.${tab}.who`)}</span>
          <h3 className="display text-[clamp(32px,3.4vw,52px)] leading-[1.04]">{t(`h.work.${tab}.title`)}</h3>
          <p className="text-muted">{t(`h.work.${tab}.story`)}</p>
          <div className="flex flex-wrap gap-7 border-y border-line py-4">
            {[1, 2].map((f) => (
              <div key={f} className="flex flex-col">
                <span className="display text-[40px] leading-tight text-gold">{t(`h.work.${tab}.f${f}v`)}</span>
                <span className="text-sm text-faint">{t(`h.work.${tab}.f${f}l`)}</span>
              </div>
            ))}
          </div>
          <a href={p.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 self-start font-bold underline decoration-amber underline-offset-4 hover:text-amber-ink">
            {t('h.work.visit').replace('{domain}', p.domain)}
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </a>
        </div>
      </div>
    </section>
  )
}
