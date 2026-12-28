import type { ComponentProps } from 'react'

import { cn } from '@/lib/cn'

/** The brand mark alone: a rounded square with a panel-and-dot glyph. Decorative; name the link around it. */
export function LogoMark({ className, ...props }: Omit<ComponentProps<'svg'>, 'children'>) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      width={32}
      height={32}
      {...props}
      className={cn('size-8 shrink-0', className)}
    >
      <rect width="32" height="32" rx="9" className="fill-brand" />
      <rect x="8.5" y="8.5" width="6" height="15" rx="2" className="fill-on-brand" />
      <rect x="17.5" y="8.5" width="6" height="6" rx="2" className="fill-on-brand opacity-60" />
      <circle cx="20.5" cy="20.5" r="3" className="fill-on-brand" />
    </svg>
  )
}

export interface LogoProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** `full` is mark plus wordmark; `mark` is the mark alone (collapsed sidebar, narrow headers). */
  variant?: 'full' | 'mark'
}

/** Product logo. With `variant="mark"` the name stays available to screen readers. */
export function Logo({ variant = 'full', className, ...props }: LogoProps) {
  return (
    <span
      translate="no"
      {...props}
      className={cn('inline-flex shrink-0 items-center gap-2.5 text-fg', className)}
    >
      <LogoMark />
      <span
        className={
          variant === 'mark'
            ? 'sr-only'
            : 'text-lg leading-7 font-semibold tracking-[-0.2px] whitespace-nowrap'
        }
      >
        Admin Kit
      </span>
    </span>
  )
}
