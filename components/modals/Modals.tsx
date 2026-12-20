'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  X, Send, CheckCircle, GraduationCap, Crown, TrendingUp, MessageCircle, UserCheck,
  RefreshCw, ShieldAlert, Briefcase, Search, type LucideIcon,
} from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'
import { useModals, type Service } from '@/context/ModalContext'
import { LegalPrivacyContent, LegalTermsContent } from './Legal'

/** All pop-ups of the page: one at a time, closed with Esc, the backdrop or the X. */
export default function Modals() {
  const { open, close } = useModals()

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, close])

  return (
    <AnimatePresence>
      {open && (
        <Shell key={open.kind} labelledBy={`modal-${open.kind}`} wide={open.kind === 'training'}>
          {open.kind === 'contact' && <ContactForm service={open.service} />}
          {open.kind === 'training' && <TrainingInfo />}
          {open.kind === 'legal' && (open.page === 'privacy' ? <LegalPrivacyContent /> : <LegalTermsContent />)}
        </Shell>
      )}
    </AnimatePresence>
  )
}

function Shell({ children, labelledBy, wide }: { children: ReactNode; labelledBy: string; wide?: boolean }) {
  const { t } = useLanguage()
  const { close } = useModals()
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const first = box.current?.querySelector<HTMLElement>('input, select, textarea')
    ;(first ?? box.current)?.focus()
  }, [])

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <button type="button" className="absolute inset-0 cursor-default bg-black/60 backdrop-blur-sm" aria-label={t('ui.closeDialog')} onClick={close} />
      <motion.div
        ref={box}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={`relative z-10 max-h-[92vh] w-full overflow-y-auto rounded-t-[28px] border border-line bg-bg2 shadow-2xl outline-none sm:rounded-[28px] ${wide ? 'max-w-3xl' : 'max-w-xl'}`}
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.98 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      >
        <button
          type="button"
          data-close
          onClick={close}
          className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full text-faint transition-colors hover:bg-panel hover:text-ink"
          aria-label={t('ui.ariaClose')}
        >
          <X className="h-5 w-5" />
        </button>
        <div className="p-6 pt-14 sm:p-10">{children}</div>
      </motion.div>
    </motion.div>
  )
}

const field =
  'w-full rounded-2xl border border-line bg-bg px-4 py-3 text-ink placeholder:text-faint transition-colors focus:border-amber focus:outline-none'

function ContactForm({ service }: { service: Service }) {
  const { t } = useLanguage()
  const [form, setForm] = useState({ name: '', email: '', company: '', service: service as string, message: '' })
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [error, setError] = useState('')

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value })

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setState('sending')
    setError('')
    try {
      // Same Web3Forms endpoint and public access key as the previous site.
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: 'bb46c38e-f7f4-474a-892a-64ad9f17a1ef',
          name: form.name,
          email: form.email,
          company: form.company,
          service: form.service,
          message: form.message,
          from_name: 'S.INNOVATION',
          subject: form.company
            ? t('contact.formSubjectWithCompany').replace('{name}', form.name).replace('{company}', form.company)
            : t('contact.formSubject').replace('{name}', form.name),
          reply_to: form.email,
          website: 'S.INNOVATION',
        }),
      })
      const result = await res.json()
      if (!res.ok || !result.success) throw new Error(result.message || t('contact.web3formsError'))
      setState('sent')
    } catch (err) {
      setError(err instanceof Error ? err.message : t('contact.error'))
      setState('idle')
    }
  }

  if (state === 'sent') {
    return (
      <div className="py-8 text-center" style={{ animation: 'rise .5s both' }}>
        <CheckCircle className="mx-auto mb-4 h-16 w-16 text-amber" />
        <h2 id="modal-contact" className="display mb-2 text-4xl">{t('contact.sentTitle')}</h2>
        <p className="text-muted">{t('contact.sentBody')}</p>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <div>
        <h2 id="modal-contact" className="display text-4xl leading-none sm:text-5xl">
          {service === 'training' ? t('h.modal.trainingTitle') : t('h.modal.title')}
        </h2>
        <p className="mt-3 text-muted">{t('h.modal.lead')}</p>
      </div>
      {error && <p role="alert" className="rounded-2xl border border-red-400/50 bg-red-500/10 px-4 py-3 text-sm text-red-500">{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-semibold text-muted">
          {t('contact.label.name')}
          <input name="name" required autoComplete="name" value={form.name} onChange={onChange} placeholder={t('contact.placeholder.name')} className={field} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold text-muted">
          {t('contact.label.email')}
          <input name="email" type="email" required autoComplete="email" value={form.email} onChange={onChange} placeholder={t('contact.placeholder.email')} className={field} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold text-muted">
          {t('contact.label.company')}
          <input name="company" autoComplete="organization" value={form.company} onChange={onChange} placeholder={t('contact.placeholder.company')} className={field} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold text-muted">
          {t('contact.label.service')}
          <select name="service" value={form.service} onChange={onChange} className={field}>
            <option value="">{t('contact.service.placeholder')}</option>
            <option value="web">{t('contact.service.web')}</option>
            <option value="training">{t('contact.service.training')}</option>
            <option value="both">{t('contact.service.both')}</option>
            <option value="other">{t('contact.service.other')}</option>
          </select>
        </label>
      </div>
      <label className="flex flex-col gap-1.5 text-sm font-semibold text-muted">
        {t('contact.label.message')}
        <textarea name="message" required rows={4} value={form.message} onChange={onChange} placeholder={t('contact.placeholder.message')} className={`${field} resize-none`} />
      </label>
      <button type="submit" disabled={state === 'sending'} className="btn-amber gap-2 disabled:cursor-wait disabled:opacity-60">
        {state === 'sending' ? (
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-on-amber border-t-transparent" />
        ) : (
          <Send className="h-5 w-5" />
        )}
        {state === 'sending' ? t('contact.sending') : t('contact.send')}
      </button>
    </form>
  )
}

function TrainingInfo() {
  const { t } = useLanguage()
  const { openContact } = useModals()
  const bullets = [1, 2, 3].map((i) => t(`services.modal.training.b${i}`))
  const expertise: { icon: LucideIcon; key: string }[] = [
    { icon: Crown, key: 'e1' }, { icon: TrendingUp, key: 'e2' }, { icon: MessageCircle, key: 'e3' }, { icon: UserCheck, key: 'e4' },
    { icon: RefreshCw, key: 'e5' }, { icon: ShieldAlert, key: 'e6' }, { icon: Briefcase, key: 'e7' }, { icon: Search, key: 'e8' },
  ]
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start gap-4 pr-10">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber text-on-amber">
          <GraduationCap className="h-7 w-7" />
        </span>
        <div>
          <h2 id="modal-training" className="display text-4xl leading-none sm:text-5xl">{t('services.modal.training.title')}</h2>
          <p className="mt-2 font-semibold text-amber-ink">{t('services.modal.training.subtitle')}</p>
        </div>
      </div>
      <p className="text-muted">{t('services.modal.training.intro')}</p>
      <ul className="flex flex-col gap-2">
        {bullets.map((b) => (
          <li key={b} className="flex items-center gap-3"><span className="h-2 w-2 shrink-0 rounded-full bg-amber" />{b}</li>
        ))}
      </ul>
      <h3 className="display text-3xl">{t('services.modal.training.expertiseTitle')}</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {expertise.map(({ icon: Icon, key }) => (
          <motion.div
            key={key}
            whileHover={{ y: -6, scale: 1.03 }}
            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
            className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-bg p-4 text-center"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber/15 text-amber-ink"><Icon className="h-6 w-6" aria-hidden /></span>
            <span className="text-sm font-semibold leading-snug">{t(`services.modal.training.${key}`)}</span>
          </motion.div>
        ))}
      </div>
      <button type="button" onClick={() => openContact('training')} className="btn-amber self-start">{t('h.tr.modalCta')}</button>
    </div>
  )
}
