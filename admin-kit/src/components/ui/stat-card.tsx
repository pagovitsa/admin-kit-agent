import { ArrowDown, ArrowUp } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'

import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'

export type StatAccent = 'blue' | 'green' | 'orange' | 'purple'

const accentStyles: Record<StatAccent, string> = {
  blue: 'bg-accent-blue/10 text-accent-blue',
  green: 'bg-accent-green/10 text-accent-green',
  orange: 'bg-accent-orange/10 text-accent-orange',
  purple: 'bg-accent-purple/10 text-accent-purple',
}

export interface StatCardProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** A lucide icon for the 32px chip; decorative. */
  icon: ReactNode
  accent?: StatAccent
  /** What the number measures, e.g. "Total revenue". */
  label: ReactNode
  /** The formatted figure, e.g. `formatCurrency(48210)`. */
  value: ReactNode
  /** Change against the previous period: a `<StatDelta>`. */
  delta?: ReactNode
}

/** KPI tile: icon chip, large value, then the label with the period-over-period change. */
export function StatCard({
  icon,
  accent = 'blue',
  label,
  value,
  delta,
  className,
  ...props
}: StatCardProps) {
  return (
    <Card data-slot="stat-card" {...props} className={cn('min-w-0', className)}>
      <span
        aria-hidden="true"
        className={cn(
          'flex size-8 items-center justify-center rounded-lg [&_svg]:size-4.5',
          accentStyles[accent],
        )}
      >
        {icon}
      </span>
      <p className="mt-4 text-xl leading-7 font-semibold wrap-anywhere text-fg tabular-nums md:text-2xl md:leading-8">
        {value}
      </p>
      <div className="mt-1 flex items-center justify-between gap-3">
        <p className="min-w-0 truncate text-sm leading-5 font-medium text-fg-subtle">{label}</p>
        {delta}
      </div>
    </Card>
  )
}

const deltaDirections = {
  up: { icon: ArrowUp, word: 'increase', className: 'text-success' },
  down: { icon: ArrowDown, word: 'decrease', className: 'text-danger' },
} as const

export interface StatDeltaProps extends ComponentProps<'span'> {
  direction: keyof typeof deltaDirections
}

/** Change figure for a StatCard, e.g. `<StatDelta direction="up">4.3%</StatDelta>`. Read out as "4.3% increase". */
export function StatDelta({ direction, className, children, ...props }: StatDeltaProps) {
  const { icon: Icon, word, className: toneClassName } = deltaDirections[direction]
  return (
    <span
      data-slot="stat-delta"
      {...props}
      className={cn(
        'inline-flex shrink-0 items-center gap-0.5 text-sm leading-5 font-medium whitespace-nowrap tabular-nums',
        toneClassName,
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-4" strokeWidth={1.5} />
      {children}
      <span className="sr-only"> {word}</span>
    </span>
  )
}

/** Loading placeholder with the same box as StatCard, so nothing moves when data arrives. */
export function StatCardSkeleton({ className, ...props }: Omit<ComponentProps<'div'>, 'children'>) {
  return (
    <Card
      aria-hidden="true"
      data-slot="stat-card-skeleton"
      {...props}
      className={cn('min-w-0', className)}
    >
      <Skeleton className="size-8 rounded-lg" />
      <div className="mt-4 flex h-7 items-center md:h-8">
        <Skeleton className="h-5 w-28 md:h-6" />
      </div>
      <div className="mt-1 flex h-5 items-center justify-between gap-3">
        <Skeleton className="w-24" />
        <Skeleton className="w-12" />
      </div>
    </Card>
  )
}
