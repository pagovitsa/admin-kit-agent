import Link from 'next/link'
import type { ReactNode } from 'react'

import { Logo } from '@/components/shell/logo'
import { ThemeToggle } from '@/components/shell/theme-toggle'

import { BrandPanel } from './_components/brand-panel'

/**
 * Frame of the signed-out screens: no app shell. One centred column on small screens; from `lg`
 * the form column sits next to the brand panel. The root layout locks the body, so this scrolls.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="h-full scrollbar-thin overflow-y-auto bg-panel">
      <div className="grid min-h-full grid-cols-1 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col px-4 py-6 sm:px-8">
          <header className="flex shrink-0 items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex rounded-lg ring-brand/20 outline-none focus-visible:ring-4"
            >
              <Logo />
              <span className="sr-only">: back to the dashboard</span>
            </Link>
            <ThemeToggle />
          </header>
          <main id="main" className="flex flex-1 items-center justify-center py-10">
            <div className="w-full max-w-sm">{children}</div>
          </main>
          <p className="shrink-0 text-center text-xs leading-4 text-pretty text-fg-subtle">
            These are sample screens. Nothing you type here is sent or stored.
          </p>
        </div>
        <BrandPanel />
      </div>
    </div>
  )
}
