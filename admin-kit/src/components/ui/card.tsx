import type { ComponentProps } from 'react'

import { cn } from '@/lib/cn'

/**
 * Surface for one unit of content. Hairline border, 12px radius, no shadow.
 *
 * Two layouts:
 * - Padded (default): <Card><CardHeader>…</CardHeader>…</Card>
 * - Sectioned: <Card padding="none"><CardSection>…</CardSection><CardSection>…</CardSection></Card>
 */
export function Card({
  padding = 'default',
  className,
  ...props
}: ComponentProps<'div'> & { padding?: 'default' | 'none' }) {
  return (
    <div
      data-slot="card"
      {...props}
      className={cn(
        'rounded-xl hairline border-line bg-card text-fg',
        padding === 'default' ? 'p-5' : 'overflow-hidden',
        className,
      )}
    />
  )
}

/** Title on the left, actions on the right, 24px above the body. */
export function CardHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-header"
      {...props}
      className={cn('mb-6 flex flex-wrap items-center justify-between gap-3', className)}
    />
  )
}

export function CardTitle({
  as: Heading = 'h2',
  className,
  ...props
}: ComponentProps<'h2'> & { as?: 'h2' | 'h3' | 'h4' }) {
  return (
    <Heading
      data-slot="card-title"
      {...props}
      className={cn('text-base leading-6 font-semibold tracking-[-0.2px] text-fg', className)}
    />
  )
}

export function CardDescription({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p
      data-slot="card-description"
      {...props}
      className={cn('mt-0.5 text-sm leading-5 text-fg-subtle', className)}
    />
  )
}

/** Right-hand slot of a CardHeader (menus, selects, toolbars). */
export function CardActions({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-actions"
      {...props}
      className={cn('flex items-center gap-1.5', className)}
    />
  )
}

export function CardContent({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-content" {...props} className={cn('min-w-0', className)} />
}

export function CardFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-footer"
      {...props}
      className={cn('mt-6 flex items-center justify-between gap-3', className)}
    />
  )
}

/** Band inside a `padding="none"` card; bands are separated by a rule. */
export function CardSection({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-section"
      {...props}
      className={cn('border-line px-6 py-4 not-last:border-b', className)}
    />
  )
}
