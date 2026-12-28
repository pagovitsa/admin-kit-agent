import type { ReactNode } from 'react'

import { Card, CardSection } from '@/components/ui/card'
import { cn } from '@/lib/cn'

export interface DemoCardProps {
  title: string
  description?: ReactNode
  children: ReactNode
  className?: string
  /** Classes for the body band, e.g. a layout for the demo. */
  bodyClassName?: string
}

/** Sectioned card used by the showcase pages: a header band with the demo's name, then the demo itself. */
export function DemoCard({
  title,
  description,
  children,
  className,
  bodyClassName,
}: DemoCardProps) {
  return (
    <Card padding="none" className={cn('min-w-0', className)}>
      <CardSection>
        <h2 className="text-base leading-6 font-medium text-fg">{title}</h2>
        {description ? (
          <p className="mt-0.5 text-sm leading-5 text-pretty text-fg-subtle">{description}</p>
        ) : null}
      </CardSection>
      <CardSection className={cn('min-w-0 p-4 md:p-6', bodyClassName)}>{children}</CardSection>
    </Card>
  )
}

/** Two-column grid of DemoCards that collapses to one column below `md`. */
export function DemoGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('grid grid-cols-1 gap-5 md:grid-cols-2', className)}>{children}</div>
}

/** Small caption above a group of variants inside a DemoCard. */
export function DemoLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn('mb-2 text-xs leading-4 font-medium text-fg-subtle', className)}>{children}</p>
  )
}
