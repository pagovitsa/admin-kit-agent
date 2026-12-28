'use client'

import { useQuery } from '@tanstack/react-query'
import { ChartColumn } from 'lucide-react'

import { ChartLegend, chartColors } from '@/components/ui/chart'
import { Skeleton } from '@/components/ui/skeleton'
import { PlotSkeleton } from '@/components/widgets/chart-skeleton'
import type { CsvRows } from '@/components/widgets/download-csv'
import { LazyBarChart } from '@/components/widgets/lazy-charts'
import { WidgetCard } from '@/components/widgets/widget-card'
import { formatNumber } from '@/lib/format'
import type { Simulation, WeeklyActivityPoint } from '@/services/ai'
import { weeklyActivityQueryOptions } from '@/services/ai/queries'

const series = [
  { key: 'completed', name: 'Completed runs' },
  { key: 'failed', name: 'Failed runs' },
] as const

const legend = [
  { label: series[0].name, color: chartColors.primary },
  { label: series[1].name, color: chartColors.secondary },
]

const emptyContent = {
  icon: <ChartColumn strokeWidth={1.5} />,
  title: 'No runs this week',
  description: 'Start an agent or send a test request to see completed and failed runs per day.',
}

function hasNoPoints(points: WeeklyActivityPoint[]): boolean {
  return points.length === 0
}

function toCsv(points: WeeklyActivityPoint[]): CsvRows {
  return [
    ['Weekday', 'Completed runs', 'Failed runs'],
    ...points.map((point) => [point.label, point.completed, point.failed]),
  ]
}

function describe(points: WeeklyActivityPoint[]): string {
  const completed = points.reduce((sum, point) => sum + point.completed, 0)
  const failed = points.reduce((sum, point) => sum + point.failed, 0)
  return `Agent runs per weekday: ${formatNumber(completed)} completed and ${formatNumber(failed)} failed this week.`
}

function WeeklySkeleton() {
  return (
    <>
      <div aria-hidden="true" className="mb-5 flex h-5 items-center gap-4">
        <Skeleton className="w-28" />
        <Skeleton className="w-24" />
      </div>
      <PlotSkeleton />
    </>
  )
}

/** Completed and failed agent runs for each day of this week. */
export function WeeklyActivity({
  simulate,
  className,
}: {
  simulate?: Simulation
  className?: string
}) {
  const query = useQuery(weeklyActivityQueryOptions({ simulate }))

  return (
    <WidgetCard
      title="Weekly activity"
      query={query}
      isEmpty={hasNoPoints}
      skeleton={<WeeklySkeleton />}
      empty={emptyContent}
      csv={{ filename: 'weekly-activity.csv', rows: toCsv }}
      className={className}
    >
      {(points) => (
        <>
          <ChartLegend items={legend} className="mb-5" />
          <LazyBarChart data={points} xKey="label" series={series} label={describe(points)} />
        </>
      )}
    </WidgetCard>
  )
}
