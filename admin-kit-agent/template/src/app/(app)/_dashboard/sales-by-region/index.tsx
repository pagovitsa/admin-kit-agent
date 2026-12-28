'use client'

import { useQuery } from '@tanstack/react-query'
import { Globe } from 'lucide-react'

import { Card, CardActions, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState, ErrorState } from '@/components/ui/empty-state'
import { Meter } from '@/components/ui/progress'
import { formatCurrency, formatPercent } from '@/lib/format'
import type { RegionSales, Simulation } from '@/services/dashboard'
import { regionSalesQueryOptions } from '@/services/dashboard/queries'

import { downloadCsv } from '@/components/widgets/download-csv'
import { WidgetMenu } from '@/components/widgets/widget-menu'
import { SalesByRegionSkeleton, regionListStyles } from './skeleton'

function exportRegions(regions: RegionSales[]) {
  downloadCsv('sales-by-region.csv', [
    ['Region', 'Revenue', 'Share'],
    ...regions.map((region) => [region.region, region.revenue, region.share]),
  ])
}

function RegionRow({ region }: { region: RegionSales }) {
  const revenue = formatCurrency(region.revenue, { maximumFractionDigits: 0 })
  return (
    <li>
      <Meter
        label={region.region}
        value={region.share * 100}
        valueLabel={`${revenue} · ${formatPercent(region.share)}`}
      />
    </li>
  )
}

/** Revenue share by region this month, largest first. */
export function SalesByRegion({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(regionSalesQueryOptions({ simulate }))
  const regions = query.data
  const hasData = regions !== undefined && regions.length > 0

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sales by region</CardTitle>
        <CardActions>
          <WidgetMenu
            label="Sales by region options"
            onRefresh={() => void query.refetch()}
            onDownload={hasData ? () => exportRegions(regions) : undefined}
          />
        </CardActions>
      </CardHeader>

      {query.isPending ? (
        <>
          <p role="status" className="sr-only">
            Loading sales by region…
          </p>
          <SalesByRegionSkeleton />
        </>
      ) : query.isError ? (
        <ErrorState
          message="Sales by region could not be loaded. Check your connection and try again."
          onRetry={() => void query.refetch()}
          isRetrying={query.isFetching}
        />
      ) : hasData ? (
        <ol className={regionListStyles}>
          {regions.map((region) => (
            <RegionRow key={region.id} region={region} />
          ))}
        </ol>
      ) : (
        <EmptyState
          icon={<Globe strokeWidth={1.5} />}
          title="No regional sales yet"
          description="Orders with a shipping address are grouped by region here."
        />
      )}
    </Card>
  )
}
