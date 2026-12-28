import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import type { ReactNode } from 'react'

import { Providers } from './providers'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'Admin Kit', template: '%s · Admin Kit' },
  description: 'Admin dashboard kit built with Next.js, React Aria and Tailwind CSS.',
}

/**
 * Browser chrome colour. A `theme-color` meta tag cannot read CSS variables, so these two literals
 * are the kit's documented exception to "no hex outside globals.css" (admin-kit skill, section 1).
 * They must equal `--canvas` in `src/app/globals.css`: light under `:root`, dark under `.dark`.
 */
const CANVAS = { light: '#f4f4f5', dark: '#09090b' } as const

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: CANVAS.light },
    { media: '(prefers-color-scheme: dark)', color: CANVAS.dark },
  ],
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="h-full overflow-hidden font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
