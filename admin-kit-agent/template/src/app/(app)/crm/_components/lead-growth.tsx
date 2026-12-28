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
import { formatNumber, formatPercent } from '@/lib/format'
import type { LeadPeriod, LeadReport, Simulation } from '@/services/crm'
import { leadReportQueryOptions } from '@/services/crm/queries'

const periods = [
  { id: '6m', label: '6 months' },
  { id: '12m', label: '12 months' },
] as const satisfies ReadonlyArray<{ id: LeadPeriod; label: string }>

const periodNames: Record<LeadPeriod, string> = {
  '6m': '6 months',
  '12m': '12 months',
}

const series = [
  { key: 'leads', name: 'New leads' },
  { key: 'converted', name: 'Converted' },
] as const

const emptyContent = {
  icon: <ChartArea strokeWidth={1.5} />,
  title: 'No leads in this period',
  description: 'Import contacts or connect a web form to see leads and conversions per month.',
}

function hasNoPoints(report: LeadReport): boolean {
  return report.points.length === 0
}

function toCsv(report: LeadReport): CsvRows {
  return [
    ['Month', 'New leads', 'Converted'],
    ...report.points.map((point) => [point.label, point.leads, point.converted]),
  ]
}

function describe(report: LeadReport): string {
  return `New and converted leads per month over the last ${periodNames[report.period]}: ${formatNumber(report.leads)} leads, ${formatPercent(report.conversionRate)} converted.`
}

function GrowthSkeleton() {
  return (
    <>
      <HeadlineStatsSkeleton count={2} />
      <PlotSkeleton />
    </>
  )
}

/** Leads created per month and how many of them became customers. */
export function LeadGrowth({ simulate, className }: { simulate?: Simulation; className?: string }) {
  const [period, setPeriod] = useState<LeadPeriod>('6m')
  const query = useQuery(leadReportQueryOptions(period, { simulate }))

  return (
    <WidgetCard
      title="Lead growth and conversion"
      query={query}
      isEmpty={hasNoPoints}
      skeleton={<GrowthSkeleton />}
      empty={emptyContent}
      csv={{ filename: `lead-growth-${period}.csv`, rows: toCsv }}
      className={className}
      actions={
        <PeriodControl
          label="Lead growth period"
          options={periods}
          value={period}
          onChange={setPeriod}
        />
      }
    >
      {(report) => (
        <>
          <HeadlineStats>
            <HeadlineStat
              swatch="bg-chart-1"
              label="New leads"
              value={formatNumber(report.leads)}
              delta={report.leadsDelta}
              caption={`vs previous ${periodNames[report.period]}`}
            />
            <HeadlineStat
              swatch="bg-chart-2"
              label="Converted"
              value={formatPercent(report.conversionRate)}
              delta={report.conversionDelta}
            />
          </HeadlineStats>
          <LazyAreaChart
            data={report.points}
            xKey="label"
            series={series}
            label={describe(report)}
          />
        </>
      )}
    </WidgetCard>
  )
}
