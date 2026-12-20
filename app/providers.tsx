'use client'

import type { ReactNode } from 'react'
import { LanguageProvider } from '@/context/LanguageContext'
import { ThemeProvider } from '@/context/ThemeContext'
import { ModalProvider } from '@/context/ModalContext'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <ModalProvider>{children}</ModalProvider>
      </LanguageProvider>
    </ThemeProvider>
  )
}
