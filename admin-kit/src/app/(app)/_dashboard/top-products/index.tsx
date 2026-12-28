'use client'

import { useQuery } from '@tanstack/react-query'
import { PackageSearch } from 'lucide-react'

import { Card, CardActions, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState, ErrorState } from '@/components/ui/empty-state'
import { cn } from '@/lib/cn'
import { formatCurrency, formatNumber } from '@/lib/format'
import type { Simulation, TopProduct } from '@/services/dashboard'
import { topProductsQueryOptions } from '@/services/dashboard/queries'

import { Delta } from '@/components/widgets/delta'
import { downloadCsv } from '@/components/widgets/download-csv'
import { WidgetMenu } from '@/components/widgets/widget-menu'
import { TopProductsSkeleton, productRowStyles } from './skeleton'

const thumbnailTones = [
  'bg-tone-brand-bg text-tone-brand-fg',
  'bg-tone-orange-bg text-tone-orange-fg',
  'bg-tone-success-bg text-tone-success-fg',
  'bg-tone-violet-bg text-tone-violet-fg',
  'bg-tone-info-bg text-tone-info-fg',
] as const

const WHITESPACE = /\s+/

function initials(name: string): string {
  return name
    .trim()
    .split(WHITESPACE)
    .slice(0, 2)
    .map((word) => Array.from(word)[0] ?? '')
    .join('')
    .toUpperCase()
}

function exportProducts(products: TopProduct[]) {
  downloadCsv('top-products.csv', [
    ['Rank', 'Product', 'Category', 'Units sold', 'Revenue', 'Change'],
    ...products.map((product, index) => [
      index + 1,
      product.name,
      product.category,
      product.unitsSold,
      product.revenue,
      product.delta,
    ]),
  ])
}

function ProductRow({ product, rank }: { product: TopProduct; rank: number }) {
  return (
    <li className={productRowStyles}>
      <span
        aria-hidden="true"
        className={cn(
          'flex size-10 shrink-0 items-center justify-center rounded-lg text-sm leading-5 font-semibold',
          thumbnailTones[(rank - 1) % thumbnailTones.length],
        )}
      >
        {initials(product.name)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm leading-5 font-medium text-fg">{product.name}</p>
        <p className="truncate text-xs leading-4 text-fg-subtle">
          {product.category} · {formatNumber(product.unitsSold)} sold
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end">
        <span className="text-sm leading-5 font-semibold text-fg tabular-nums">
          {formatCurrency(product.revenue, { maximumFractionDigits: 0 })}
        </span>
        <Delta value={product.delta} className="text-xs leading-4 [&_svg]:size-3.5" />
      </div>
    </li>
  )
}

/** Best-selling products this month, ranked by revenue. */
export function TopProducts({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(topProductsQueryOptions({ simulate }))
  const products = query.data
  const hasData = products !== undefined && products.length > 0

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top products</CardTitle>
        <CardActions>
          <WidgetMenu
            label="Top products options"
            onRefresh={() => void query.refetch()}
            onDownload={hasData ? () => exportProducts(products) : undefined}
          />
        </CardActions>
      </CardHeader>

      {query.isPending ? (
        <>
          <p role="status" className="sr-only">
            Loading top products…
          </p>
          <TopProductsSkeleton />
        </>
      ) : query.isError ? (
        <ErrorState
          message="Top products could not be loaded. Check your connection and try again."
          onRetry={() => void query.refetch()}
          isRetrying={query.isFetching}
        />
      ) : hasData ? (
        <ol>
          {products.map((product, index) => (
            <ProductRow key={product.id} product={product} rank={index + 1} />
          ))}
        </ol>
      ) : (
        <EmptyState
          icon={<PackageSearch strokeWidth={1.5} />}
          title="No sales to rank yet"
          description="Your best sellers appear here after the first orders of the month."
        />
      )}
    </Card>
  )
}
