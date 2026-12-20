'use client'

import { useLanguage } from '@/context/LanguageContext'

function legalDateLocale(language: string) {
  if (language === 'fr') return 'fr-FR'
  if (language === 'ko') return 'ko-KR'
  if (language === 'mg') return 'fr-FR'
  return 'en-GB'
}

export function LegalPrivacyContent() {
  const { t, language } = useLanguage()
  const dateLocale = legalDateLocale(language)
  const dateStr = new Date().toLocaleDateString(dateLocale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <article className="text-sm text-muted">
      <h2 id="modal-legal" className="display mb-4 pr-10 text-4xl text-ink">
        {t('legal.privacy.title')}
      </h2>
      <p className="mb-4 text-faint">
        {t('legal.lastUpdated')}: {dateStr}
      </p>

      <section className="mb-6">
        <h3 className="mb-2 font-semibold text-ink">{t('legal.privacy.s1h')}</h3>
        <p className="leading-relaxed">{t('legal.privacy.s1p')}</p>
      </section>

      <section className="mb-6">
        <h3 className="mb-2 font-semibold text-ink">{t('legal.privacy.s2h')}</h3>
        <p className="mb-2 leading-relaxed">{t('legal.privacy.s2intro')}</p>
        <ul className="list-disc space-y-1 pl-5 leading-relaxed">
          <li>{t('legal.privacy.s2li1')}</li>
          <li>{t('legal.privacy.s2li2')}</li>
          <li>{t('legal.privacy.s2li3')}</li>
        </ul>
      </section>

      <section className="mb-6">
        <h3 className="mb-2 font-semibold text-ink">{t('legal.privacy.s3h')}</h3>
        <p className="leading-relaxed">{t('legal.privacy.s3p')}</p>
      </section>

      <section className="mb-6">
        <h3 className="mb-2 font-semibold text-ink">{t('legal.privacy.s4h')}</h3>
        <p className="leading-relaxed">{t('legal.privacy.s4p')}</p>
      </section>

      <section className="mb-6">
        <h3 className="mb-2 font-semibold text-ink">{t('legal.privacy.s5h')}</h3>
        <p className="leading-relaxed">{t('legal.privacy.s5p')}</p>
      </section>

      <section>
        <h3 className="mb-2 font-semibold text-ink">{t('legal.privacy.s6h')}</h3>
        <p className="leading-relaxed">
          {t('legal.privacy.s6p')}{' '}
          <span className="text-ink">{t('legal.privacy.email')}</span>
        </p>
      </section>
    </article>
  )
}

export function LegalTermsContent() {
  const { t, language } = useLanguage()
  const dateLocale = legalDateLocale(language)
  const dateStr = new Date().toLocaleDateString(dateLocale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <article className="text-sm text-muted">
      <h2 id="modal-legal" className="display mb-4 pr-10 text-4xl text-ink">
        {t('legal.terms.title')}
      </h2>
      <p className="mb-4 text-faint">
        {t('legal.lastUpdated')}: {dateStr}
      </p>

      <section className="mb-6">
        <h3 className="mb-2 font-semibold text-ink">{t('legal.terms.s1h')}</h3>
        <p className="leading-relaxed">{t('legal.terms.s1p')}</p>
      </section>

      <section className="mb-6">
        <h3 className="mb-2 font-semibold text-ink">{t('legal.terms.s2h')}</h3>
        <p className="leading-relaxed">{t('legal.terms.s2p')}</p>
      </section>

      <section className="mb-6">
        <h3 className="mb-2 font-semibold text-ink">{t('legal.terms.s3h')}</h3>
        <p className="leading-relaxed">{t('legal.terms.s3p')}</p>
      </section>

      <section className="mb-6">
        <h3 className="mb-2 font-semibold text-ink">{t('legal.terms.s4h')}</h3>
        <p className="leading-relaxed">{t('legal.terms.s4p')}</p>
      </section>

      <section className="mb-6">
        <h3 className="mb-2 font-semibold text-ink">{t('legal.terms.s5h')}</h3>
        <p className="leading-relaxed">{t('legal.terms.s5p')}</p>
      </section>

      <section className="mb-6">
        <h3 className="mb-2 font-semibold text-ink">{t('legal.terms.s6h')}</h3>
        <p className="leading-relaxed">{t('legal.terms.s6p')}</p>
      </section>

      <section>
        <h3 className="mb-2 font-semibold text-ink">{t('legal.terms.s7h')}</h3>
        <p className="leading-relaxed">
          {t('legal.terms.s7p')}{' '}
          <span className="text-ink">{t('legal.terms.email')}</span>
        </p>
      </section>
    </article>
  )
}
