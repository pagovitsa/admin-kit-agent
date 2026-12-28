'use client'

import type { ColumnDef } from '@tanstack/react-table'

import { Badge, BadgeDot, type BadgeTone } from '@/components/ui/badge'
import { formatCurrency, formatDate } from '@/lib/format'
import type { Transaction, TransactionStatus } from '@/services/dashboard'

import { TransactionRowActions } from './row-actions'

export const statusLabels: Record<TransactionStatus, string> = {
  paid: 'Paid',
  processing: 'Processing',
  shipped: 'Shipped',
  pending: 'Pending',
  refunded: 'Refunded',
  failed: 'Failed',
}

const statusTones: Record<TransactionStatus, BadgeTone> = {
  paid: 'success',
  processing: 'info',
  shipped: 'violet',
  pending: 'warning',
  refunded: 'orange',
  failed: 'danger',
}

/** Column definitions live at module level so their reference is stable across renders. */
export const transactionColumns: ColumnDef<Transaction>[] = [
  {
    id: 'order',
    accessorKey: 'orderNumber',
    header: 'Order',
    cell: ({ row }) => (
      <span className="font-medium whitespace-nowrap text-fg tabular-nums">
        #{row.original.orderNumber}
      </span>
    ),
  },
  {
    id: 'customer',
    accessorFn: (transaction) => `${transaction.customerName} ${transaction.customerEmail}`,
    header: 'Customer',
    cell: ({ row }) => (
      <div className="max-w-64 min-w-40">
        <p className="truncate font-medium text-fg">{row.original.customerName}</p>
        <p className="truncate text-xs leading-4 text-fg-subtle">{row.original.customerEmail}</p>
      </div>
    ),
  },
  {
    id: 'date',
    accessorKey: 'placedAt',
    header: 'Date',
    enableGlobalFilter: false,
    cell: ({ row }) => (
      <time
        dateTime={row.original.placedAt}
        className="whitespace-nowrap text-fg-muted tabular-nums"
      >
        {formatDate(row.original.placedAt)}
      </time>
    ),
  },
  {
    id: 'status',
    accessorFn: (transaction) => statusLabels[transaction.status],
    header: 'Status',
    cell: ({ row }) => (
      <Badge tone={statusTones[row.original.status]}>
        <BadgeDot />
        {statusLabels[row.original.status]}
      </Badge>
    ),
  },
  {
    id: 'amount',
    accessorKey: 'amount',
    header: 'Amount',
    enableGlobalFilter: false,
    meta: { align: 'end' },
    cell: ({ row }) => (
      <span className="font-medium text-fg">{formatCurrency(row.original.amount)}</span>
    ),
  },
  {
    id: 'actions',
    header: () => <span className="sr-only">Actions</span>,
    enableSorting: false,
    enableGlobalFilter: false,
    meta: { align: 'end', headerClassName: 'w-px', cellClassName: 'py-2' },
    cell: ({ row }) => <TransactionRowActions transaction={row.original} />,
  },
]
