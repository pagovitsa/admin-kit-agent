'use client'

import { useQuery } from '@tanstack/react-query'
import { ChartArea, Download } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { ChartLegend, chartColors } from '@/components/ui/chart'
import { PlotSkeleton } from '@/components/widgets/chart-skeleton'
import { downloadCsv, type CsvRows } from '@/components/widgets/download-csv'
import { LazyAreaChart } from '@/components/widgets/lazy-charts'
import { WidgetCard } from '@/components/widgets/widget-card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatNumber } from '@/lib/format'
import type { Simulation, VisitorsPoint } from '@/services/analytics'
import { visitorsQueryOptions } from '@/services/analytics/queries'

const FILENAME = 'visitors.csv'

const series = [
  { key: 'newVisitors', name: 'New visitors' },
  { key: 'returning', name: 'Returning visitors' },
] as const

const legend = [
  { label: series[0].name, color: chartColors.primary },
  { label: series[1].name, color: chartColors.secondary },
]

const emptyContent = {
  icon: <ChartArea strokeWidth={1.5} />,
  title: 'No visits in this period',
  description: 'Add the tracking snippet to your site to see new and returning visitors per day.',
}

function hasNoPoints(points: VisitorsPoint[]): boolean {
  return points.length === 0
}

function toCsv(points: VisitorsPoint[]): CsvRows {
  return [
    ['Day', 'New visitors', 'Returning visitors'],
    ...points.map((point) => [point.label, point.newVisitors, point.returning]),
  ]
}

function describe(points: VisitorsPoint[]): string {
  const busiest = points.reduce((best, point) =>
    point.newVisitors > best.newVisitors ? point : best,
  )
  return `New and returning visitors per day from ${points[0]?.label} to ${points[points.length - 1]?.label}. The busiest day was ${busiest.label} with ${formatNumber(busiest.newVisitors)} new visitors.`
}

function VisitorsSkeleton() {
  return (
    <>
      <div aria-hidden="true" className="mb-5 flex h-5 items-center gap-4">
        <Skeleton className="w-24" />
        <Skeleton className="w-32" />
      </div>
      <PlotSkeleton />
    </>
  )
}

/** New and returning visitors per day, with a one-press CSV export. */
export function VisitorsAnalytics({
  simulate,
  className,
}: {
  simulate?: Simulation
  className?: string
}) {
  const query = useQuery(visitorsQueryOptions({ simulate }))
  const points = query.data
  const canExport = points !== undefined && points.length > 0

  return (
    <WidgetCard
      title="Visitors analytics"
      query={query}
      isEmpty={hasNoPoints}
      skeleton={<VisitorsSkeleton />}
      empty={emptyContent}
      csv={{ filename: FILENAME, rows: toCsv }}
      className={className}
      actions={
        <Button
          variant="secondary"
          size="sm"
          isDisabled={!canExport}
          onPress={() => {
            if (canExport) downloadCsv(FILENAME, toCsv(points))
          }}
        >
          <Download aria-hidden="true" strokeWidth={1.5} />
          Export
        </Button>
      }
    >
      {(data) => (
        <>
          <ChartLegend items={legend} className="mb-5" />
          <LazyAreaChart data={data} xKey="label" series={series} label={describe(data)} />
        </>
      )}
    </WidgetCard>
  )
}
