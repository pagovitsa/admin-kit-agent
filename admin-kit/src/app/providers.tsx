'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { ThemeProvider, useTheme } from 'next-themes'
import { useState, type CSSProperties, type ReactNode } from 'react'
import { I18nProvider, RouterProvider } from 'react-aria-components'
import { Toaster } from 'sonner'

import { localeConfig } from '@/config/locale'

declare module 'react-aria-components' {
  interface RouterConfig {
    routerOptions: NonNullable<Parameters<ReturnType<typeof useRouter>['push']>[1]>
  }
}

const toasterStyle = {
  '--normal-bg': 'var(--color-overlay)',
  '--normal-text': 'var(--color-fg)',
  '--normal-border': 'var(--color-line-overlay)',
  '--border-radius': '12px',
  fontFamily: 'inherit',
} as CSSProperties

/** Toast region that follows the active theme and uses the overlay tokens. */
function ThemedToaster() {
  const { theme } = useTheme()
  return (
    <Toaster
      theme={theme === 'light' || theme === 'dark' ? theme : 'system'}
      position="bottom-right"
      style={toasterStyle}
    />
  )
}

/** App-wide client providers: theme, data cache, client-side navigation for React Aria links and toasts. */
export function Providers({ children }: { children: ReactNode }) {
  const router = useRouter()
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false } },
      }),
  )

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
      <QueryClientProvider client={queryClient}>
        {/* React Aria's strings follow the interface language; fields switch to the display locale themselves. */}
        <I18nProvider locale={localeConfig.interfaceLocale}>
          <RouterProvider navigate={router.push}>{children}</RouterProvider>
        </I18nProvider>
      </QueryClientProvider>
      <ThemedToaster />
    </ThemeProvider>
  )
}
