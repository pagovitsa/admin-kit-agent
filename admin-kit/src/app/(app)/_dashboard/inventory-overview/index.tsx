'use client'

import { useQuery } from '@tanstack/react-query'
import { PackageOpen } from 'lucide-react'

import { Card, CardActions, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState, ErrorState } from '@/components/ui/empty-state'
import { formatNumber, formatPercent } from '@/lib/format'
import type { InventoryOverview as InventoryData, Simulation } from '@/services/dashboard'
import { inventoryQueryOptions } from '@/services/dashboard/queries'

import { downloadCsv } from '@/components/widgets/download-csv'
import { WidgetMenu } from '@/components/widgets/widget-menu'
import { HalfGauge, gaugeFrameStyles } from './gauge'
import { InventoryOverviewSkeleton, inventoryStripStyles } from './skeleton'

function exportInventory(inventory: InventoryData) {
  downloadCsv('inventory-overview.csv', [
    ['Products', 'In stock', 'Low stock', 'Out of stock'],
    [inventory.totalProducts, inventory.inStock, inventory.lowStock, inventory.outOfStock],
  ])
}

function InventoryStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex min-w-0 flex-col-reverse items-center px-2 py-1 text-center">
      <dt className="max-w-full truncate text-xs leading-4 text-fg-subtle">{label}</dt>
      <dd className="text-sm leading-5 font-semibold text-fg tabular-nums">
        {formatNumber(value)}
      </dd>
    </div>
  )
}

function InventoryBody({ inventory }: { inventory: InventoryData }) {
  return (
    <>
      <div className={gaugeFrameStyles}>
        <HalfGauge value={inventory.inStockRate} />
        <p className="absolute inset-x-0 bottom-0 flex flex-col items-center">
          <span className="text-2xl leading-8 font-semibold text-fg tabular-nums">
            {formatPercent(inventory.inStockRate, { maximumFractionDigits: 0 })}
          </span>
          <span className="text-sm leading-5 text-fg-subtle">of products in stock</span>
        </p>
      </div>
      <dl className={inventoryStripStyles}>
        <InventoryStat label="In stock" value={inventory.inStock} />
        <InventoryStat label="Low stock" value={inventory.lowStock} />
        <InventoryStat label="Out of stock" value={inventory.outOfStock} />
      </dl>
    </>
  )
}

/** Share of the catalogue that can be ordered now, with counts by stock level. */
export function InventoryOverview({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(inventoryQueryOptions({ simulate }))
  const inventory = query.data

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>Inventory overview</CardTitle>
        <CardActions>
          <WidgetMenu
            label="Inventory overview options"
            onRefresh={() => void query.refetch()}
            onDownload={inventory ? () => exportInventory(inventory) : undefined}
          />
        </CardActions>
      </CardHeader>

      {query.isPending ? (
        <>
          <p role="status" className="sr-only">
            Loading inventory overview…
          </p>
          <InventoryOverviewSkeleton />
        </>
      ) : query.isError ? (
        <ErrorState
          message="Stock levels could not be loaded. Check your connection and try again."
          onRetry={() => void query.refetch()}
          isRetrying={query.isFetching}
        />
      ) : inventory ? (
        <InventoryBody inventory={inventory} />
      ) : (
        <EmptyState
          icon={<PackageOpen strokeWidth={1.5} />}
          title="No products tracked yet"
          description="Add products with a stock quantity to see how much of your catalogue is available."
        />
      )}
    </Card>
  )
}
