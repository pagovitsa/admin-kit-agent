import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'

import { cn } from '@/lib/cn'

export const badgeVariants = cva(
  'inline-flex max-w-full shrink-0 items-center gap-1 rounded-full py-0.5 font-medium whitespace-nowrap [&_svg]:size-3 [&_svg]:shrink-0',
  {
    variants: {
      tone: {
        neutral: 'bg-tone-neutral-bg text-tone-neutral-fg',
        brand: 'bg-tone-brand-bg text-tone-brand-fg',
        success: 'bg-tone-success-bg text-tone-success-fg',
        warning: 'bg-tone-warning-bg text-tone-warning-fg',
        danger: 'bg-tone-danger-bg text-tone-danger-fg',
        info: 'bg-tone-info-bg text-tone-info-fg',
        violet: 'bg-tone-violet-bg text-tone-violet-fg',
        orange: 'bg-tone-orange-bg text-tone-orange-fg',
      },
      size: {
        sm: 'px-2 text-xs leading-4',
        md: 'px-2.5 text-sm leading-5 [&_svg]:size-3.5',
      },
    },
    defaultVariants: { tone: 'neutral', size: 'sm' },
  },
)

export type BadgeTone = NonNullable<VariantProps<typeof badgeVariants>['tone']>

export type BadgeProps = ComponentProps<'span'> & VariantProps<typeof badgeVariants>

/**
 * Status pill. The text carries the meaning; tone only reinforces it.
 * Lead with `<BadgeDot />` or a lucide icon (`aria-hidden="true"`) as the first child.
 */
export function Badge({ tone, size, className, ...props }: BadgeProps) {
  return (
    <span data-slot="badge" {...props} className={cn(badgeVariants({ tone, size }), className)} />
  )
}

/** Leading dot for a Badge; takes the badge's text colour. */
export function BadgeDot({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      aria-hidden="true"
      {...props}
      className={cn('size-1.5 shrink-0 rounded-full bg-current', className)}
    />
  )
}
