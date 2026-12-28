'use client'

import { useQuery } from '@tanstack/react-query'
import { ChartColumn } from 'lucide-react'

import { PlotSkeleton } from '@/components/widgets/chart-skeleton'
import type { CsvRows } from '@/components/widgets/download-csv'
import {
  HeadlineStat,
  HeadlineStats,
  HeadlineStatsSkeleton,
} from '@/components/widgets/headline-stat'
import { LazyBarChart } from '@/components/widgets/lazy-charts'
import { WidgetCard } from '@/components/widgets/widget-card'
import { formatNumber } from '@/lib/format'
import type { CampaignVisitors as CampaignVisitorsPoint, Simulation } from '@/services/marketing'
import { campaignVisitorsQueryOptions } from '@/services/marketing/queries'

const series = [{ key: 'visitors', name: 'Visitors' }] as const

const emptyContent = {
  icon: <ChartColumn strokeWidth={1.5} />,
  title: 'No campaign visitors yet',
  description: 'Visitors who arrive through a campaign link are counted here by weekday.',
}

function hasNoPoints(points: CampaignVisitorsPoint[]): boolean {
  return points.length === 0
}

function toCsv(points: CampaignVisitorsPoint[]): CsvRows {
  return [['Weekday', 'Visitors'], ...points.map((point) => [point.label, point.visitors])]
}

function total(points: CampaignVisitorsPoint[]): number {
  return points.reduce((sum, point) => sum + point.visitors, 0)
}

function describe(points: CampaignVisitorsPoint[]): string {
  const busiest = points.reduce((best, point) => (point.visitors > best.visitors ? point : best))
  return `Campaign visitors by weekday, ${formatNumber(total(points))} this week. ${busiest.label} is the busiest day with ${formatNumber(busiest.visitors)}.`
}

function VisitorsSkeleton() {
  return (
    <>
      <HeadlineStatsSkeleton />
      <PlotSkeleton />
    </>
  )
}

/** Visitors brought in by campaigns this week, by weekday. */
export function CampaignVisitors({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(campaignVisitorsQueryOptions({ simulate }))

  return (
    <WidgetCard
      title="Campaign visitors"
      query={query}
      isEmpty={hasNoPoints}
      skeleton={<VisitorsSkeleton />}
      empty={emptyContent}
      csv={{ filename: 'campaign-visitors.csv', rows: toCsv }}
    >
      {(points) => (
        <>
          <HeadlineStats>
            <HeadlineStat label="Visitors this week" value={formatNumber(total(points))} />
          </HeadlineStats>
          <LazyBarChart data={points} xKey="label" series={series} label={describe(points)} />
        </>
      )}
    </WidgetCard>
  )
}
