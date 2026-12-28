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
import { PeriodControl } from '@/components/widgets/period-control'
import { WidgetCard } from '@/components/widgets/widget-card'
import { formatCurrency } from '@/lib/format'
import type { CampaignPeriod, CampaignReport, Simulation } from '@/services/marketing'
import { campaignQueryOptions } from '@/services/marketing/queries'

const periods = [
  { id: '7d', label: '7 days' },
  { id: '30d', label: '30 days' },
  { id: '90d', label: '90 days' },
] as const satisfies ReadonlyArray<{ id: CampaignPeriod; label: string }>

const periodNames: Record<CampaignPeriod, string> = {
  '7d': '7 days',
  '30d': '30 days',
  '90d': '90 days',
}

const series = [
  { key: 'revenue', name: 'Revenue' },
  { key: 'spend', name: 'Ad spend' },
] as const

const legend = [
  { label: series[0].name, color: chartColors.primary },
  { label: series[1].name, color: chartColors.secondary },
]

const emptyContent = {
  icon: <ChartArea strokeWidth={1.5} />,
  title: 'No campaign results in this period',
  description: 'Launch a campaign or pick a longer period to compare revenue with ad spend.',
}

function formatWholeCurrency(value: number): string {
  return formatCurrency(value, { maximumFractionDigits: 0 })
}

function formatCompactCurrency(value: number): string {
  return value === 0 ? '0' : formatCurrency(value, { compact: true })
}

function hasNoPoints(report: CampaignReport): boolean {
  return report.points.length === 0
}

function toCsv(report: CampaignReport): CsvRows {
  return [
    ['From', 'Revenue', 'Ad spend'],
    ...report.points.map((point) => [point.label, point.revenue, point.spend]),
  ]
}

function describe(report: CampaignReport): string {
  const spend = report.points.reduce((sum, point) => sum + point.spend, 0)
  return `Campaign revenue and ad spend over the last ${periodNames[report.period]}: ${formatWholeCurrency(report.revenue)} revenue from ${formatWholeCurrency(spend)} spend.`
}

function CampaignSkeleton() {
  return (
    <>
      <HeadlineStatsSkeleton />
      <PlotSkeleton />
    </>
  )
}

/** Campaign revenue against ad spend for the last 7, 30 or 90 days. */
export function CampaignPerformance({
  simulate,
  className,
}: {
  simulate?: Simulation
  className?: string
}) {
  const [period, setPeriod] = useState<CampaignPeriod>('30d')
  const query = useQuery(campaignQueryOptions(period, { simulate }))

  return (
    <WidgetCard
      title="Campaign performance"
      query={query}
      isEmpty={hasNoPoints}
      skeleton={<CampaignSkeleton />}
      empty={emptyContent}
      csv={{ filename: `campaign-performance-${period}.csv`, rows: toCsv }}
      className={className}
      actions={
        <PeriodControl
          label="Campaign period"
          options={periods}
          value={period}
          onChange={setPeriod}
        />
      }
    >
      {(report) => (
        <>
          <HeadlineStats className="sm:items-end sm:justify-between">
            <HeadlineStat
              label="Attributed revenue"
              value={formatWholeCurrency(report.revenue)}
              delta={report.delta}
              caption={`vs previous ${periodNames[report.period]}`}
            />
            <ChartLegend items={legend} />
          </HeadlineStats>
          <LazyAreaChart
            data={report.points}
            xKey="label"
            series={series}
            label={describe(report)}
            formatValue={formatWholeCurrency}
            formatTick={formatCompactCurrency}
          />
        </>
      )}
    </WidgetCard>
  )
}
