'use client'

import { useQuery } from '@tanstack/react-query'
import type { ColumnDef } from '@tanstack/react-table'
import { ArrowLeftRight } from 'lucide-react'

import { Badge, type BadgeTone } from '@/components/ui/badge'
import type { CsvRows } from '@/components/widgets/download-csv'
import { TableCard } from '@/components/widgets/table-card'
import { formatCurrency, formatDateTime, formatNumber } from '@/lib/format'
import type { Simulation, StockTransaction, TradeSide } from '@/services/stocks'
import { stockTransactionsQueryOptions } from '@/services/stocks/queries'

const sides: Record<TradeSide, { label: string; tone: BadgeTone }> = {
  buy: { label: 'Buy', tone: 'success' },
  sell: { label: 'Sell', tone: 'orange' },
}

const columns: ColumnDef<StockTransaction>[] = [
  {
    accessorKey: 'symbol',
    header: 'Symbol',
    cell: ({ row }) => (
      <div className="min-w-32">
        <p className="font-medium text-fg" translate="no">
          {row.original.symbol}
        </p>
        <p className="truncate text-xs leading-4 text-fg-subtle">
          {formatNumber(row.original.shares)} shares
        </p>
      </div>
    ),
  },
  {
    id: 'type',
    accessorFn: (transaction) => sides[transaction.side].label,
    header: 'Type',
    cell: ({ row }) => (
      <Badge tone={sides[row.original.side].tone}>{sides[row.original.side].label}</Badge>
    ),
  },
  {
    accessorKey: 'total',
    header: 'Total',
    meta: { align: 'end' },
    cell: ({ row }) => (
      <span className="font-medium text-fg">{formatCurrency(row.original.total)}</span>
    ),
  },
  {
    id: 'time',
    accessorKey: 'at',
    header: 'Time (UTC)',
    meta: { align: 'end' },
    cell: ({ row }) => (
      <time dateTime={row.original.at} className="whitespace-nowrap text-fg-muted">
        {formatDateTime(row.original.at)}
      </time>
    ),
  },
]

const emptyContent = {
  icon: <ArrowLeftRight strokeWidth={1.5} />,
  title: 'No transactions yet',
  description: 'Practice orders you place are listed here with their total and time.',
}

function getTransactionId(transaction: StockTransaction): string {
  return transaction.id
}

function toCsv(transactions: StockTransaction[]): CsvRows {
  return [
    ['Symbol', 'Type', 'Shares', 'Total', 'Time (UTC)'],
    ...transactions.map((transaction) => [
      transaction.symbol,
      sides[transaction.side].label,
      transaction.shares,
      transaction.total,
      transaction.at,
    ]),
  ]
}

/** The most recent buy and sell orders in the sample portfolio. */
export function LastTransactions({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(stockTransactionsQueryOptions({ simulate }))

  return (
    <TableCard
      title="Last transactions"
      query={query}
      columns={columns}
      getRowId={getTransactionId}
      csv={{ filename: 'stock-transactions.csv', rows: toCsv }}
      empty={emptyContent}
    />
  )
}
