'use client'

import { useQuery } from '@tanstack/react-query'
import type { ColumnDef } from '@tanstack/react-table'
import { CandlestickChart } from 'lucide-react'
import { useMemo, useState } from 'react'

import { Delta } from '@/components/widgets/delta'
import type { CsvRows } from '@/components/widgets/download-csv'
import { PeriodControl } from '@/components/widgets/period-control'
import { TableCard } from '@/components/widgets/table-card'
import { formatCurrency, formatNumber } from '@/lib/format'
import type { MarketRow, Simulation } from '@/services/stocks'
import { marketQueryOptions } from '@/services/stocks/queries'

type MarketView = 'trending' | 'gainers' | 'losers'

const views = [
  { id: 'trending', label: 'Trending' },
  { id: 'gainers', label: 'Gainers' },
  { id: 'losers', label: 'Losers' },
] as const satisfies ReadonlyArray<{ id: MarketView; label: string }>

const selectors: Record<MarketView, (rows: MarketRow[]) => MarketRow[]> = {
  trending: (rows) => rows.toSorted((a, b) => b.volume - a.volume),
  gainers: (rows) => rows.filter((row) => row.change > 0).toSorted((a, b) => b.change - a.change),
  losers: (rows) => rows.filter((row) => row.change < 0).toSorted((a, b) => a.change - b.change),
}

const columns: ColumnDef<MarketRow>[] = [
  {
    accessorKey: 'symbol',
    header: 'Symbol',
    cell: ({ row }) => (
      <div className="min-w-36">
        <p className="font-medium text-fg" translate="no">
          {row.original.symbol}
        </p>
        <p className="truncate text-xs leading-4 text-fg-subtle">{row.original.name}</p>
      </div>
    ),
  },
  {
    accessorKey: 'quantity',
    header: 'Quantity',
    meta: { align: 'end' },
    cell: ({ row }) => formatNumber(row.original.quantity),
  },
  {
    accessorKey: 'price',
    header: 'Price',
    meta: { align: 'end' },
    cell: ({ row }) => (
      <span className="font-medium text-fg">{formatCurrency(row.original.price)}</span>
    ),
  },
  {
    accessorKey: 'volume',
    header: 'Volume',
    meta: { align: 'end' },
    cell: ({ row }) => formatNumber(row.original.volume, { compact: true }),
  },
  {
    accessorKey: 'change',
    header: '24h %',
    meta: { align: 'end' },
    cell: ({ row }) => <Delta value={row.original.change} />,
  },
  {
    accessorKey: 'marketCap',
    header: 'Market cap',
    meta: { align: 'end' },
    cell: ({ row }) => formatCurrency(row.original.marketCap, { compact: true }),
  },
]

const emptyContent = {
  icon: <CandlestickChart strokeWidth={1.5} />,
  title: 'No companies in this view',
  description: 'Nothing matches right now. Switch to another view or refresh the market data.',
}

function getSymbol(row: MarketRow): string {
  return row.symbol
}

function toCsv(rows: MarketRow[]): CsvRows {
  return [
    ['Symbol', 'Company', 'Quantity', 'Price', 'Volume', '24h change', 'Market cap'],
    ...rows.map((row) => [
      row.symbol,
      row.name,
      row.quantity,
      row.price,
      row.volume,
      row.change,
      row.marketCap,
    ]),
  ]
}

/** The sample market by trading volume, biggest gains or biggest losses. */
export function MarketOverview({
  simulate,
  className,
}: {
  simulate?: Simulation
  className?: string
}) {
  const [view, setView] = useState<MarketView>('trending')
  const query = useQuery(marketQueryOptions({ simulate }))
  const rows = useMemo(
    () => (query.data ? selectors[view](query.data) : undefined),
    [query.data, view],
  )

  return (
    <TableCard
      title="Market overview"
      query={query}
      rows={rows}
      columns={columns}
      getRowId={getSymbol}
      csv={{ filename: `market-${view}.csv`, rows: toCsv }}
      empty={emptyContent}
      className={className}
      actions={
        <PeriodControl label="Market view" options={views} value={view} onChange={setView} />
      }
    />
  )
}
