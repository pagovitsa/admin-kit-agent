'use client'

import type { ReactNode } from 'react'
import { I18nProvider } from 'react-aria-components'

import { localeConfig } from '@/config/locale'

/**
 * Makes the numeric and date fields inside it write values in the display locale of the locale
 * config, so a field and the read-only text next to it (`format.ts`) agree. React Aria takes its
 * formats and its built-in strings from one locale: when the display locale differs from the
 * interface locale, the strings inside these fields follow the display locale too.
 */
export function DisplayLocale({ children }: { children: ReactNode }) {
  if (localeConfig.displayLocale === localeConfig.interfaceLocale) return children
  return <I18nProvider locale={localeConfig.displayLocale}>{children}</I18nProvider>
}
