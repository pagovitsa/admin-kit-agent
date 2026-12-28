'use client'

import { useQuery } from '@tanstack/react-query'
import { ChartArea } from 'lucide-react'
import dynamic from 'next/dynamic'
import { useState } from 'react'
import type { Key } from 'react-aria-components'

import { Card, CardActions, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState, ErrorState } from '@/components/ui/empty-state'
import { Select, SelectItem } from '@/components/ui/select'
import { cn } from '@/lib/cn'
import { formatCurrency } from '@/lib/format'
import type { SalesPeriod, SalesReport, Simulation } from '@/services/dashboard'
import { salesQueryOptions } from '@/services/dashboard/queries'

import { downloadCsv } from '@/components/widgets/download-csv'
import { WidgetMenu } from '@/components/widgets/widget-menu'
import { SeriesStat } from './series-stat'
import { SalesPlotSkeleton, SalesStatsSkeleton, salesStatsStyles } from './skeleton'

const SalesAreaChart = dynamic(() => import('./chart').then((module) => module.SalesAreaChart), {
  ssr: false,
  loading: () => <SalesPlotSkeleton />,
})

const periodLabels: Record<SalesPeriod, string> = {
  monthly: 'Monthly',
  yearly: 'Yearly',
}

function isSalesPeriod(key: Key | null): key is SalesPeriod {
  return key === 'monthly' || key === 'yearly'
}

function describeChart(report: SalesReport): string {
  const totals = report.summaries
    .map(
      (summary) =>
        `${summary.label} ${formatCurrency(summary.total, { maximumFractionDigits: 0 })}`,
    )
    .join(', ')
  const first = report.points[0]?.label
  const last = report.points[report.points.length - 1]?.label
  return `${periodLabels[report.period]} revenue by channel from ${first} to ${last}. Latest: ${totals}.`
}

function exportReport(report: SalesReport) {
  downloadCsv(`sales-${report.period}.csv`, [
    ['Period', 'Online store', 'Marketplaces'],
    ...report.points.map((point) => [point.label, point.store, point.marketplace]),
  ])
}

function SalesReportBody({ report, isUpdating }: { report: SalesReport; isUpdating: boolean }) {
  return (
    <div
      aria-busy={isUpdating}
      className={cn('transition-opacity duration-150', isUpdating ? 'opacity-50' : null)}
    >
      <div className={salesStatsStyles}>
        {report.summaries.map((summary) => (
          <SeriesStat key={summary.channel} summary={summary} period={report.period} />
        ))}
      </div>
      <SalesAreaChart points={report.points} label={describeChart(report)} />
    </div>
  )
}

/** Revenue by sales channel over time, switchable between months and years. */
export function SalesChart({ simulate }: { simulate?: Simulation }) {
  const [period, setPeriod] = useState<SalesPeriod>('monthly')
  const query = useQuery(salesQueryOptions(period, { simulate }))
  const report = query.data
  const hasData = report !== undefined && report.points.length > 0

  return (
    <Card>
      <CardHeader className="mb-5">
        <CardTitle>Sales overview</CardTitle>
        <CardActions>
          <Select
            aria-label="Sales period"
            size="sm"
            className="w-28"
            value={period}
            onChange={(key) => {
              if (isSalesPeriod(key)) setPeriod(key)
            }}
          >
            <SelectItem id="monthly">{periodLabels.monthly}</SelectItem>
            <SelectItem id="yearly">{periodLabels.yearly}</SelectItem>
          </Select>
          <WidgetMenu
            label="Sales chart options"
            onRefresh={() => void query.refetch()}
            onDownload={hasData ? () => exportReport(report) : undefined}
          />
        </CardActions>
      </CardHeader>

      {query.isPending || query.isPlaceholderData ? (
        <p role="status" className="sr-only">
          Loading {periodLabels[period].toLowerCase()} sales…
        </p>
      ) : null}

      {query.isPending ? (
        <>
          <SalesStatsSkeleton />
          <SalesPlotSkeleton />
        </>
      ) : query.isError ? (
        <ErrorState
          message="The sales report could not be loaded. Check your connection and try again."
          onRetry={() => void query.refetch()}
          isRetrying={query.isFetching}
        />
      ) : hasData ? (
        <SalesReportBody report={report} isUpdating={query.isPlaceholderData} />
      ) : (
        <EmptyState
          icon={<ChartArea strokeWidth={1.5} />}
          title="No sales in this period"
          description="Revenue by channel appears here once orders come in. Try the other period in the meantime."
        />
      )}
    </Card>
  )
}
