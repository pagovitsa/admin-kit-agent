'use client'

import { useQuery } from '@tanstack/react-query'
import { ChartArea } from 'lucide-react'
import { useState } from 'react'

import { PlotSkeleton } from '@/components/widgets/chart-skeleton'
import type { CsvRows } from '@/components/widgets/download-csv'
import {
  HeadlineStat,
  HeadlineStats,
  HeadlineStatsSkeleton,
} from '@/components/widgets/headline-stat'
import { LazyAreaChart } from '@/components/widgets/lazy-charts'
import { PeriodControl } from '@/components/widgets/period-control'
import { WidgetCard } from '@/components/widgets/widget-card'
import { formatCurrency, formatPercent } from '@/lib/format'
import type {
  PerformanceRange,
  PortfolioPerformance as Performance,
  Simulation,
} from '@/services/stocks'
import { performanceQueryOptions } from '@/services/stocks/queries'

const ranges = [
  { id: '1w', label: '1W' },
  { id: '1m', label: '1M' },
  { id: '3m', label: '3M' },
  { id: '1y', label: '1Y' },
  { id: 'all', label: 'All' },
] as const satisfies ReadonlyArray<{ id: PerformanceRange; label: string }>

const rangeCaptions: Record<PerformanceRange, string> = {
  '1w': 'past week',
  '1m': 'past month',
  '3m': 'past 3 months',
  '1y': 'past year',
  all: 'since 2021',
}

const series = [{ key: 'value', name: 'Portfolio value' }] as const

const emptyContent = {
  icon: <ChartArea strokeWidth={1.5} />,
  title: 'No holdings in this range',
  description: 'Place your first practice order to start tracking the value of your portfolio.',
}

function formatWholeCurrency(value: number): string {
  return formatCurrency(value, { maximumFractionDigits: 0 })
}

function formatCompactCurrency(value: number): string {
  return value === 0 ? '0' : formatCurrency(value, { compact: true })
}

function hasNoPoints(performance: Performance): boolean {
  return performance.points.length === 0
}

function toCsv(performance: Performance): CsvRows {
  return [
    ['Date', 'Portfolio value'],
    ...performance.points.map((point) => [point.label, point.value]),
  ]
}

function describe(performance: Performance): string {
  return `Portfolio value over the ${rangeCaptions[performance.range]}, ending at ${formatWholeCurrency(performance.value)}, a change of ${formatPercent(performance.change, { signDisplay: 'always' })}.`
}

function PerformanceSkeleton() {
  return (
    <>
      <HeadlineStatsSkeleton />
      <PlotSkeleton />
    </>
  )
}

/** Value of the sample portfolio over a chosen range. */
export function PortfolioPerformance({
  simulate,
  className,
}: {
  simulate?: Simulation
  className?: string
}) {
  const [range, setRange] = useState<PerformanceRange>('1m')
  const query = useQuery(performanceQueryOptions(range, { simulate }))

  return (
    <WidgetCard
      title="Portfolio performance"
      query={query}
      isEmpty={hasNoPoints}
      skeleton={<PerformanceSkeleton />}
      empty={emptyContent}
      csv={{ filename: `portfolio-${range}.csv`, rows: toCsv }}
      className={className}
      actions={
        <PeriodControl
          label="Performance range"
          options={ranges}
          value={range}
          onChange={setRange}
        />
      }
    >
      {(performance) => (
        <>
          <HeadlineStats>
            <HeadlineStat
              label="Portfolio value"
              value={formatCurrency(performance.value)}
              delta={performance.change}
              caption={rangeCaptions[performance.range]}
            />
          </HeadlineStats>
          <LazyAreaChart
            data={performance.points}
            xKey="label"
            series={series}
            label={describe(performance)}
            formatValue={formatWholeCurrency}
            formatTick={formatCompactCurrency}
            yScale="fit"
          />
        </>
      )}
    </WidgetCard>
  )
}
