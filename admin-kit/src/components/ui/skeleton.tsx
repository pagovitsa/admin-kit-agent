import type { ComponentProps } from 'react'

import { cn } from '@/lib/cn'

/**
 * Loading placeholder. Size it with `className` so it mirrors the content it stands in for.
 * Hidden from assistive technology: announce loading once on the container (`aria-busy` or a Spinner).
 */
export function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      aria-hidden="true"
      data-slot="skeleton"
      {...props}
      className={cn('h-3 animate-skeleton rounded-full bg-skeleton', className)}
    />
  )
}

export interface SkeletonTextProps extends ComponentProps<'div'> {
  /** Number of placeholder lines. The last one is shorter, like a paragraph. */
  lines?: number
}

/** Stack of text-line placeholders on a 20px line rhythm. */
export function SkeletonText({ lines = 3, className, ...props }: SkeletonTextProps) {
  const count = Math.max(1, Math.floor(lines))
  return (
    <div
      aria-hidden="true"
      data-slot="skeleton-text"
      {...props}
      className={cn('space-y-2', className)}
    >
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} className={count > 1 && index === count - 1 ? 'w-2/3' : 'w-full'} />
      ))}
    </div>
  )
}
