'use client'

import { useQuery } from '@tanstack/react-query'
import { ChartArea } from 'lucide-react'
import { useState } from 'react'

import { ChartLegend, chartColors } from '@/components/ui/chart'
import { PlotSkeleton } from '@/components/widgets/chart-skeleton'
import type { CsvRows } from '@/components/widgets/download-csv'
import {
  HeadlineStat,
  HeadlineStats,
  HeadlineStatsSkeleton,
} from '@/components/widgets/headline-stat'
import { LazyAreaChart } from '@/components/widgets/lazy-charts'
import { PeriodSelect } from '@/components/widgets/period-control'
import { WidgetCard } from '@/components/widgets/widget-card'
import { formatNumber } from '@/lib/format'
import type { CustomerGrowth as Growth, GrowthPeriod, Simulation } from '@/services/saas'
import { customerGrowthQueryOptions } from '@/services/saas/queries'

const periods = [
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' },
] as const satisfies ReadonlyArray<{ id: GrowthPeriod; label: string }>

const comparisons: Record<GrowthPeriod, string> = {
  monthly: 'vs the 12 months before',
  yearly: 'vs the 6 years before',
}

const series = [
  { key: 'added', name: 'New customers' },
  { key: 'churned', name: 'Churned customers' },
] as const

const legend = [
  { label: series[0].name, color: chartColors.primary },
  { label: series[1].name, color: chartColors.secondary },
]

const emptyContent = {
  icon: <ChartArea strokeWidth={1.5} />,
  title: 'No customers in this period',
  description: 'New and churned customers are plotted here after your first paid subscription.',
}

function hasNoPoints(growth: Growth): boolean {
  return growth.points.length === 0
}

function toCsv(growth: Growth): CsvRows {
  return [
    ['Period', 'New customers', 'Churned customers'],
    ...growth.points.map((point) => [point.label, point.added, point.churned]),
  ]
}

function describe(growth: Growth): string {
  return `New and churned customers from ${growth.points[0]?.label} to ${growth.points[growth.points.length - 1]?.label}: ${formatNumber(growth.netNew)} net new customers.`
}

function GrowthSkeleton() {
  return (
    <>
      <HeadlineStatsSkeleton />
      <PlotSkeleton />
    </>
  )
}

/** Customers gained and lost per month or per year, with the net change. */
export function CustomerGrowth({
  simulate,
  className,
}: {
  simulate?: Simulation
  className?: string
}) {
  const [period, setPeriod] = useState<GrowthPeriod>('monthly')
  const query = useQuery(customerGrowthQueryOptions(period, { simulate }))

  return (
    <WidgetCard
      title="Customer growth"
      query={query}
      isEmpty={hasNoPoints}
      skeleton={<GrowthSkeleton />}
      empty={emptyContent}
      csv={{ filename: `customer-growth-${period}.csv`, rows: toCsv }}
      className={className}
      actions={
        <PeriodSelect
          label="Customer growth period"
          options={periods}
          value={period}
          onChange={setPeriod}
        />
      }
    >
      {(growth) => (
        <>
          <HeadlineStats className="sm:items-end sm:justify-between">
            <HeadlineStat
              label="Net new customers"
              value={formatNumber(growth.netNew)}
              delta={growth.delta}
              caption={comparisons[growth.period]}
            />
            <ChartLegend items={legend} />
          </HeadlineStats>
          <LazyAreaChart
            data={growth.points}
            xKey="label"
            series={series}
            label={describe(growth)}
          />
        </>
      )}
    </WidgetCard>
  )
}
