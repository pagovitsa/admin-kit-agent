import type { ReactNode } from 'react'

import { Card } from '@/components/ui/card'
import { cn } from '@/lib/cn'

const toneStyles = {
  brand: 'bg-tone-brand-bg text-tone-brand-fg',
  success: 'bg-tone-success-bg text-tone-success-fg',
  danger: 'bg-tone-danger-bg text-tone-danger-fg',
} as const

export interface MessageCardProps {
  /** A lucide icon for the chip; decorative. */
  icon: ReactNode
  tone?: keyof typeof toneStyles
  /** Short line above the title, e.g. an error code. */
  eyebrow?: string
  title: string
  /** Heading level of the title. Use `h2` when the page already has a PageHeader with the h1. */
  titleAs?: 'h1' | 'h2'
  children: ReactNode
  /** One or two ButtonLinks: the way forward. */
  actions: ReactNode
}

/** Centred full-page message (not found, confirmation): icon chip in two rings, h1, text, actions. */
export function MessageCard({
  icon,
  tone = 'brand',
  eyebrow,
  title,
  titleAs: Title = 'h1',
  children,
  actions,
}: MessageCardProps) {
  return (
    <Card className="flex min-h-[32rem] flex-col items-center justify-center px-5 py-16 text-center">
      <span
        aria-hidden="true"
        className="flex size-36 items-center justify-center rounded-full border border-line-subtle"
      >
        <span className="flex size-24 items-center justify-center rounded-full border border-line bg-subtle">
          <span
            className={cn(
              'flex size-14 items-center justify-center rounded-2xl [&_svg]:size-7',
              toneStyles[tone],
            )}
          >
            {icon}
          </span>
        </span>
      </span>
      {eyebrow ? (
        <p className="mt-8 text-sm leading-5 font-semibold text-fg-subtle tabular-nums">
          {eyebrow}
        </p>
      ) : null}
      <Title
        className={cn(
          'max-w-xl text-3xl leading-9 font-semibold text-balance text-fg',
          eyebrow ? 'mt-2' : 'mt-8',
        )}
      >
        {title}
      </Title>
      <div className="mt-3 max-w-md space-y-2 text-sm leading-5 text-pretty text-fg-subtle">
        {children}
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{actions}</div>
    </Card>
  )
}
