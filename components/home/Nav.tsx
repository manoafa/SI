'use client'

import { useEffect, useRef, useState } from 'react'
import { Menu, X, Sun, Moon, ChevronDown } from 'lucide-react'
import { useLanguage, type Language } from '@/context/LanguageContext'
import { useTheme } from '@/context/ThemeContext'
import { useModals } from '@/context/ModalContext'

const LANGS: { code: Language; flag: string }[] = [
  { code: 'en', flag: '/US.png' },
  { code: 'fr', flag: '/FR.png' },
  { code: 'mg', flag: '/MG.png' },
  { code: 'ko', flag: '/KR.png' },
]

function Flag({ src }: { src: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" width={22} height={16} className="h-4 w-[22px] rounded-sm object-cover" />
}

function LangPicker() {
  const { t, language, setLanguage } = useLanguage()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc) }
  }, [open])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-[44px] items-center gap-2 rounded-full px-3 text-sm font-semibold hover:bg-panel"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={t('ui.language')}
      >
        <Flag src={LANGS.find((l) => l.code === language)?.flag ?? '/US.png'} />
        <span className="uppercase">{language}</span>
        <ChevronDown className={`h-4 w-4 opacity-60 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul role="listbox" className="absolute right-0 top-full z-50 mt-2 min-w-[11rem] overflow-hidden rounded-2xl border border-line bg-bg2 py-1 shadow-2xl">
          {LANGS.map(({ code, flag }) => (
            <li key={code} role="option" aria-selected={language === code}>
              <button
                type="button"
                onClick={() => { setLanguage(code); setOpen(false) }}
                className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-panel ${language === code ? 'font-bold text-amber-ink' : ''}`}
              >
                <Flag src={flag} />
                {t(`lang.${code}`)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function ThemeToggle() {
  const { t } = useLanguage()
  const { theme, toggleTheme } = useTheme()
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-panel"
      aria-label={theme === 'dark' ? t('ui.lightMode') : t('ui.darkMode')}
    >
      {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  )
}

export default function Nav() {
  const { t } = useLanguage()
  const { openContact } = useModals()
  const [menu, setMenu] = useState(false)
  const links = [
    { href: '#work', label: t('h.nav.work') },
    { href: '#training', label: t('h.nav.training') },
    { href: '#preview', label: t('h.nav.preview') },
  ]

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-3 sm:top-4">
      <nav
        aria-label="Main"
        className="pointer-events-auto relative flex w-full max-w-fit items-center gap-1 rounded-full border border-line bg-bg2/75 py-1.5 pl-3 pr-1.5 text-sm shadow-xl backdrop-blur-xl sm:gap-3 sm:pl-4"
      >
        <a href="#top" className="mr-1 flex items-center gap-2 font-extrabold">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="" width={22} height={24} className="h-6 w-[22px] object-contain" />
          <span className="hidden sm:inline">S.Innovation</span>
        </a>
        <div className="hidden items-center gap-5 px-2 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="font-medium text-muted transition-colors hover:text-ink">{l.label}</a>
          ))}
        </div>
        <div className="hidden md:block"><LangPicker /></div>
        <ThemeToggle />
        <button type="button" onClick={() => openContact('')} className="btn-amber min-h-[44px] px-5 py-2.5 text-sm">
          {t('h.nav.talk')}
        </button>
        <button
          type="button"
          onClick={() => setMenu((m) => !m)}
          className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-panel md:hidden"
          aria-expanded={menu}
          aria-label={menu ? t('header.menuClose') : t('header.menuOpen')}
        >
          {menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        {menu && (
          <div className="absolute inset-x-0 top-full mt-2 flex flex-col gap-1 rounded-3xl border border-line bg-bg2 p-3 shadow-2xl md:hidden">
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setMenu(false)} className="rounded-2xl px-4 py-3 text-base font-semibold hover:bg-panel">
                {l.label}
              </a>
            ))}
            <div className="flex justify-between border-t border-line pt-2"><LangPicker /></div>
          </div>
        )}
      </nav>
    </header>
  )
}
