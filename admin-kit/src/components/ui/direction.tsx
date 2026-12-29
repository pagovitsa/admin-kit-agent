'use client'

import type { ReactNode } from 'react'
import { I18nProvider, useLocale } from 'react-aria-components'

function Region({ children }: { children: ReactNode }) {
  const { direction, locale } = useLocale()
  return (
    <div lang={locale} dir={direction}>
      {children}
    </div>
  )
}
/** Align native text and React Aria keyboard navigation to one locale. */
export function DirectionProvider({ locale, children }: { locale: string; children: ReactNode }) {
  return (
    <I18nProvider locale={locale}>
      <Region>{children}</Region>
    </I18nProvider>
  )
}
