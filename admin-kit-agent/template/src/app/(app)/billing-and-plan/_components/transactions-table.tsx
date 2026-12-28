'use client'

import type { ColumnDef } from '@tanstack/react-table'
import { Ellipsis } from 'lucide-react'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import { IconButton } from '@/components/ui/button'
import { Card, CardSection } from '@/components/ui/card'
import { DataTable } from '@/components/ui/data-table'
import { Menu, MenuItem, MenuTrigger } from '@/components/ui/menu'
import { formatCurrency, formatDate } from '@/lib/format'

import { transactionStatusTones, transactions, type Transaction } from '../data'

const columns: ColumnDef<Transaction>[] = [
  {
    accessorKey: 'id',
    header: 'Order',
    meta: { cellClassName: 'font-medium whitespace-nowrap tabular-nums' },
  },
  {
    accessorKey: 'date',
    header: 'Date',
    meta: { cellClassName: 'whitespace-nowrap text-fg-muted' },
    cell: ({ row }) => formatDate(row.original.date),
  },
  {
    accessorKey: 'customer',
    header: 'Customer',
    cell: ({ row }) => (
      <p className="max-w-56 truncate text-fg-muted" title={row.original.customer}>
        {row.original.customer}
      </p>
    ),
  },
  {
    accessorKey: 'amount',
    header: 'Amount',
    meta: { align: 'end', cellClassName: 'font-medium' },
    cell: ({ row }) => formatCurrency(row.original.amount),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => (
      <Badge tone={transactionStatusTones[row.original.status]}>{row.original.status}</Badge>
    ),
  },
  {
    id: 'actions',
    header: () => <span className="sr-only">Action</span>,
    enableSorting: false,
    meta: { align: 'end', cellClassName: 'py-2' },
    cell: ({ row }) => (
      <MenuTrigger>
        <IconButton size="xs" aria-label={`Actions for order ${row.original.id}`}>
          <Ellipsis strokeWidth={1.5} />
        </IconButton>
        <Menu>
          <MenuItem
            onAction={() =>
              toast.success(`Invoice for ${row.original.id} sent to your billing email.`)
            }
          >
            Email invoice
          </MenuItem>
          <MenuItem
            onAction={() => toast.success(`Receipt for ${row.original.id} is being prepared.`)}
          >
            Download receipt
          </MenuItem>
        </Menu>
      </MenuTrigger>
    ),
  },
]

function getTransactionId(transaction: Transaction): string {
  return transaction.id
}

/** "Last transactions": sortable, five per page, with a menu of invoice actions on each row. */
export function TransactionsTable() {
  return (
    <Card padding="none" className="min-w-0">
      <CardSection>
        <h2 className="text-base leading-6 font-semibold tracking-[-0.2px] text-fg">
          Last transactions
        </h2>
        <p className="mt-0.5 text-sm leading-5 text-fg-subtle">
          Charges and refunds on this workspace.
        </p>
      </CardSection>
      <DataTable
        caption="Last transactions"
        columns={columns}
        data={transactions}
        getRowId={getTransactionId}
        pageSize={5}
      />
    </Card>
  )
}
