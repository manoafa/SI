'use client'

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'

export type Service = '' | 'web' | 'training' | 'both' | 'other'
type Open = { kind: 'contact'; service: Service } | { kind: 'training' } | { kind: 'legal'; page: 'privacy' | 'terms' } | null

interface ModalContextType {
  open: Open
  openContact: (service?: Service) => void
  openTraining: () => void
  openLegal: (page: 'privacy' | 'terms') => void
  close: () => void
}

const ModalContext = createContext<ModalContextType | undefined>(undefined)

export function ModalProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<Open>(null)
  const openContact = useCallback((service: Service = '') => setOpen({ kind: 'contact', service }), [])
  const openTraining = useCallback(() => setOpen({ kind: 'training' }), [])
  const openLegal = useCallback((page: 'privacy' | 'terms') => setOpen({ kind: 'legal', page }), [])
  const close = useCallback(() => setOpen(null), [])
  return (
    <ModalContext.Provider value={{ open, openContact, openTraining, openLegal, close }}>{children}</ModalContext.Provider>
  )
}

export function useModals() {
  const ctx = useContext(ModalContext)
  if (!ctx) throw new Error('useModals must be used within a ModalProvider')
  return ctx
}
