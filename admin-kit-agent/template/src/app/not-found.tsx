import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'

import { Logo } from '@/components/shell/logo'
import { ButtonLink } from '@/components/ui/button'

export const metadata: Metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <div className="flex h-full scrollbar-thin flex-col overflow-y-auto">
      <header className="flex shrink-0 justify-center px-4 pt-8">
        <Link
          href="/"
          className="inline-flex rounded-lg ring-brand/20 outline-none focus-visible:ring-4"
        >
          <Logo />
        </Link>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md text-center">
          <p
            aria-hidden="true"
            className="text-[96px] leading-none font-semibold tracking-[-4px] text-fg tabular-nums sm:text-[128px]"
          >
            4<span className="text-brand">0</span>4
          </p>
          <h1 className="mt-6 text-[28px] leading-8 font-medium text-balance text-fg">
            Page not found
          </h1>
          <p className="mt-3 text-sm leading-5 text-pretty text-fg-subtle">
            The address may be mistyped, or the page has moved. Check the URL or go back to the
            dashboard.
          </p>
          <div className="mt-8 flex justify-center">
            <ButtonLink href="/" size="lg">
              <ArrowLeft aria-hidden="true" strokeWidth={1.5} />
              Back to dashboard
            </ButtonLink>
          </div>
        </div>
      </main>
    </div>
  )
}
