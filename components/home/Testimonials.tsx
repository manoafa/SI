'use client'

import Image from 'next/image'
import { useLanguage } from '@/context/LanguageContext'

const QUOTES = [
  { id: 4, tag: 'web', logo: '/client/RnR.png' },
  { id: 3, tag: 'both', logo: '/client/iscam.png' },
  { id: 2, tag: 'training', logo: '/client/RMK.png' },
]

export default function Testimonials() {
  const { t } = useLanguage()
  return (
    <section aria-labelledby="say" className="mx-auto flex max-w-[1360px] flex-col gap-10 px-5 py-16 sm:px-6">
      <h2 data-trail="text" id="say" className="display text-[clamp(40px,5.2vw,76px)] leading-none">
        {t('h.say.h2a')}
        <br />
        <em className="text-amber-ink">{t('h.say.h2b')}</em>
      </h2>
      <div className="grid gap-6 md:grid-cols-3">
        {QUOTES.map((q) => (
          <figure
            key={q.id}
            className="lift relative flex flex-col justify-between gap-7 overflow-hidden rounded-[28px] border border-line p-8"
            style={{ background: 'linear-gradient(160deg, rgb(var(--panel)), rgb(var(--bg2)))' }}
          >
            <span aria-hidden className="display pointer-events-none absolute -top-9 right-5 text-[220px] leading-none text-amber/15">&rdquo;</span>
            <div className="flex flex-col gap-4">
              <span className="self-start rounded-full bg-line px-3 py-0.5 text-xs font-bold text-gold">{t(`h.say.tag.${q.tag}`)}</span>
              <blockquote className="display text-[clamp(22px,1.9vw,27px)] leading-snug">&ldquo;{t(`testimonial.${q.id}.content`)}&rdquo;</blockquote>
            </div>
            <figcaption className="flex items-center gap-3.5">
              <span className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white p-2">
                <Image src={q.logo} alt={t(`testimonial.${q.id}.company`)} width={44} height={44} className="h-full w-full object-contain" />
              </span>
              <span className="flex flex-col leading-snug">
                <strong>{t(`testimonial.${q.id}.name`)}</strong>
                <span className="text-sm text-faint">
                  {t(`testimonial.${q.id}.position`)}, {t(`testimonial.${q.id}.company`)}
                </span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
