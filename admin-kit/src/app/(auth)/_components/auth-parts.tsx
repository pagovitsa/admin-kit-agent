import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'

import { cn } from '@/lib/cn'

const linkStyles =
  'rounded-sm font-medium text-tone-brand-fg underline-offset-4 ring-brand/20 outline-none transition-shadow duration-150 hover:underline focus-visible:ring-4'

/** Inline text link used across the auth screens. */
export function AuthLink({ className, ...props }: ComponentProps<typeof Link>) {
  return <Link {...props} className={cn(linkStyles, className)} />
}

/** "Back to …" link above the heading of an auth screen. */
export function AuthBackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="-ms-1 mb-8 inline-flex min-h-6 items-center gap-1.5 rounded-md px-1 text-sm leading-5 font-medium text-fg-muted ring-brand/20 transition-[color,box-shadow] duration-150 outline-none hover:text-fg focus-visible:ring-4"
    >
      <ArrowLeft aria-hidden="true" strokeWidth={1.5} className="size-4 shrink-0" />
      {children}
    </Link>
  )
}

/** The screen's only h1 with one line of help under it. */
export function AuthHeading({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mb-8">
      <h1 className="text-[28px] leading-8 font-medium text-balance text-fg">{title}</h1>
      <p className="mt-2 text-sm leading-5 text-pretty text-fg-subtle">{children}</p>
    </div>
  )
}

/** Closing line under a form: a question and the link that answers it. */
export function AuthFootnote({ children }: { children: ReactNode }) {
  return <p className="mt-6 text-center text-sm leading-5 text-fg-subtle">{children}</p>
}
