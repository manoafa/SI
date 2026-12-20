'use client'

import { useEffect, useState } from 'react'
import { useLanguage } from '@/context/LanguageContext'

/**
 * 3, 2, 1 countdown, then the logo. Plays once per browser session: the head script
 * adds "intro-seen" to <html> on later page loads, and CSS hides the overlay before paint.
 */
export default function Intro() {
  const { t } = useLanguage()
  const [step, setStep] = useState(0)

  useEffect(() => {
    const seen = document.documentElement.classList.contains('intro-seen')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    try { sessionStorage.setItem('intro', '1') } catch {}
    if (seen || reduced) { setStep(5); return }
    document.body.style.overflow = 'hidden'
    const ts = [900, 1800, 2700, 4300].map((ms, i) => window.setTimeout(() => setStep(i + 1), ms))
    return () => { ts.forEach(clearTimeout); document.body.style.overflow = '' }
  }, [])

  useEffect(() => {
    if (step >= 4) document.body.style.overflow = ''
  }, [step])

  const done = step >= 4
  const line = step < 3 ? t('h.intro.line') : step === 3 ? t('h.intro.line2') : ''

  return (
    <div
      className="intro fixed inset-0 z-[90] flex flex-col items-center justify-center transition-[opacity,visibility] duration-[900ms]"
      style={{
        opacity: done ? 0 : 1,
        visibility: done ? 'hidden' : 'visible',
        background: 'radial-gradient(900px 600px at 50% 45%, #1E1620, #0E0C10 70%)',
      }}
      aria-hidden={done}
    >
      <div className="relative flex aspect-square w-[380px] max-w-[80vw] items-center justify-center">
        <svg aria-hidden="true" viewBox="0 0 400 400" className="absolute inset-0 h-full w-full -rotate-90">
          <circle cx="200" cy="200" r="180" fill="none" stroke="#2A2330" strokeWidth="2" />
          <circle cx="200" cy="200" r="180" fill="none" stroke="#F2A93B" strokeWidth="3" strokeLinecap="round" strokeDasharray="1131" style={{ animation: 'ring 2.7s linear both' }} />
        </svg>
        {step < 3 && (
          <span key={step} className="display absolute text-[200px] leading-none text-[#FFD9A0] sm:text-[220px]" style={{ animation: 'pop .9s cubic-bezier(.2,.8,.2,1) both' }}>
            {3 - step}
          </span>
        )}
        {step >= 3 && (
          <div className="absolute flex flex-col items-center gap-3" style={{ animation: 'rise .8s cubic-bezier(.2,.8,.2,1) both' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="" width={64} height={72} className="h-[72px] w-16 object-contain" />
            <span className="display shine-text text-[52px] leading-none sm:text-[58px]">S.Innovation</span>
          </div>
        )}
      </div>
      <p className="mt-7 min-h-[1.6em] px-6 text-center text-base text-[#CFC7D2] sm:text-xl">{line}</p>
      <button
        type="button"
        onClick={() => setStep(5)}
        className="absolute bottom-6 right-6 min-h-[44px] rounded-full border border-[#3A3440] px-4 text-sm text-[#A39CA8] hover:text-[#F4EEE6]"
      >
        {t('h.intro.skip')}
      </button>
    </div>
  )
}
