import type { ReactNode } from 'react'

import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'

import { Delta, type DeltaProps } from './delta'

export interface HeadlineStatProps {
  /** What the figure measures, e.g. "Portfolio value". */
  label: string
  /** The formatted figure. */
  value: string
  /** Change against the previous period, as a fraction. */
  delta?: number
  improvesWhen?: DeltaProps['improvesWhen']
  /** What the change is compared with, e.g. "vs previous 30 days". */
  caption?: string
  /** Legend swatch when the stat doubles as a chart legend entry: a `bg-chart-*` class. */
  swatch?: string
  className?: string
}

/** Headline figure above a chart: label, large value, change and comparison caption. */
export function HeadlineStat({
  label,
  value,
  delta,
  improvesWhen,
  caption,
  swatch,
  className,
}: HeadlineStatProps) {
  return (
    <div className={cn('min-w-0', className)}>
      <p className="flex items-center gap-1.5 text-sm leading-5 font-medium text-fg-muted">
        {swatch ? (
          <span aria-hidden="true" className={cn('size-2 shrink-0 rounded-xs', swatch)} />
        ) : null}
        <span className="truncate">{label}</span>
      </p>
      <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
        <span className="text-xl leading-7 font-semibold text-fg tabular-nums">{value}</span>
        {delta === undefined ? null : <Delta value={delta} improvesWhen={improvesWhen} />}
        {caption ? <span className="text-sm leading-5 text-fg-subtle">{caption}</span> : null}
      </p>
    </div>
  )
}

/** Row of HeadlineStats above a chart. */
export function HeadlineStats({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <div className={cn('mb-6 flex flex-col gap-4 sm:flex-row sm:gap-10', className)}>
      {children}
    </div>
  )
}

/** Placeholder for `count` HeadlineStats. */
export function HeadlineStatsSkeleton({ count = 1 }: { count?: number }) {
  return (
    <HeadlineStats>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} aria-hidden="true">
          <div className="flex h-5 items-center">
            <Skeleton className="w-24" />
          </div>
          <div className="mt-1.5 flex h-7 items-center gap-2">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="w-12" />
          </div>
        </div>
      ))}
    </HeadlineStats>
  )
}
