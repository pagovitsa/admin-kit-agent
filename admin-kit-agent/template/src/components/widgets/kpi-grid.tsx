'use client'

import type { UseQueryResult } from '@tanstack/react-query'
import { ChartNoAxesColumn, type LucideIcon } from 'lucide-react'

import { Card } from '@/components/ui/card'
import { EmptyState, ErrorState } from '@/components/ui/empty-state'
import { StatCard, StatCardSkeleton, type StatAccent } from '@/components/ui/stat-card'
import {
  formatCurrency,
  formatDuration,
  formatNumber,
  formatPercent,
  formatUnit,
} from '@/lib/format'
import type { Metric } from '@/services/widget-types'

import { Delta } from './delta'

const gridStyles = {
  4: 'grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4',
  5: [
    'grid grid-cols-1 gap-5 sm:grid-cols-2 sm:max-lg:[&>*:last-child]:col-span-2',
    'lg:grid-cols-6 lg:[&>*:nth-child(-n+2)]:col-span-3 lg:[&>*:nth-child(n+3)]:col-span-2',
    '2xl:grid-cols-5 2xl:[&>*:nth-child(n)]:col-span-1',
  ].join(' '),
} as const

export interface KpiPresentation {
  icon: LucideIcon
  accent: StatAccent
}

export interface KpiGridProps<Id extends string> {
  query: UseQueryResult<Metric<Id>[]>
  /** Icon and accent per metric id. */
  presentation: Record<Id, KpiPresentation>
  /** Tiles per row on wide screens; also the number of skeleton tiles. */
  columns: keyof typeof gridStyles
  /** What the figures are, for the empty state: "Visitors, page views and bounce rate". */
  summary: string
}

/** 12400 as a metric of the given format: "$12,400.00", "12.4K", "42.6%", "2m 34s", "842ms". */
export function formatMetric({ value, format }: Pick<Metric, 'value' | 'format'>): string {
  switch (format) {
    case 'currency':
      return formatCurrency(value, { maximumFractionDigits: 0 })
    case 'compact':
      return formatNumber(value, { compact: true })
    case 'percent':
      return formatPercent(value, { maximumFractionDigits: 2 })
    case 'duration':
      return formatDuration(value)
    case 'milliseconds':
      return formatUnit(value, 'millisecond')
    default:
      return formatNumber(value)
  }
}

/** Row of KPI tiles for one metrics query, with skeleton, error and empty states. */
export function KpiGrid<Id extends string>({
  query,
  presentation,
  columns,
  summary,
}: KpiGridProps<Id>) {
  if (query.isPending) {
    return (
      <>
        <p role="status" className="sr-only">
          Loading key figures…
        </p>
        <div className={gridStyles[columns]}>
          {Array.from({ length: columns }, (_, index) => (
            <StatCardSkeleton key={index} />
          ))}
        </div>
      </>
    )
  }

  if (query.isError) {
    return (
      <Card>
        <ErrorState
          titleAs="h2"
          title="Key figures are unavailable"
          message={`${summary} could not be loaded. Try again in a moment.`}
          onRetry={() => void query.refetch()}
          isRetrying={query.isFetching}
        />
      </Card>
    )
  }

  if (query.data.length === 0) {
    return (
      <Card>
        <EmptyState
          titleAs="h2"
          icon={<ChartNoAxesColumn strokeWidth={1.5} />}
          title="No key figures yet"
          description={`${summary} appear here once the first data for this period arrives.`}
        />
      </Card>
    )
  }

  return (
    <div className={gridStyles[columns]}>
      {query.data.map((metric) => {
        const { icon: Icon, accent } = presentation[metric.id]
        return (
          <StatCard
            key={metric.id}
            icon={<Icon strokeWidth={1.5} />}
            accent={accent}
            label={metric.label}
            value={formatMetric(metric)}
            delta={<Delta value={metric.delta} improvesWhen={metric.improvesWhen} />}
          />
        )
      })}
    </div>
  )
}
