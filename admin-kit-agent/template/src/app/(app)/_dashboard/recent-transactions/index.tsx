'use client'

import { useQuery } from '@tanstack/react-query'
import { ReceiptText, SearchX } from 'lucide-react'
import { useDeferredValue, useMemo, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardSection, CardTitle } from '@/components/ui/card'
import { DataTable } from '@/components/ui/data-table'
import { EmptyState } from '@/components/ui/empty-state'
import { SearchField } from '@/components/ui/text-field'
import type { Simulation, Transaction, TransactionStatus } from '@/services/dashboard'
import { transactionsQueryOptions } from '@/services/dashboard/queries'

import { downloadCsv } from '@/components/widgets/download-csv'
import { WidgetMenu } from '@/components/widgets/widget-menu'
import { statusLabels, transactionColumns } from './columns'
import { StatusFilter } from './status-filter'

const NO_TRANSACTIONS: Transaction[] = []
const NO_STATUSES: ReadonlySet<TransactionStatus> = new Set()

function getTransactionId(transaction: Transaction): string {
  return transaction.id
}

function getTransactionLabel(transaction: Transaction): string {
  return `order #${transaction.orderNumber}`
}

function exportTransactions(transactions: Transaction[]) {
  downloadCsv('transactions.csv', [
    ['Order', 'Customer', 'Email', 'Placed at', 'Status', 'Amount'],
    ...transactions.map((transaction) => [
      transaction.orderNumber,
      transaction.customerName,
      transaction.customerEmail,
      transaction.placedAt,
      statusLabels[transaction.status],
      transaction.amount,
    ]),
  ])
}

/** Latest orders with search, status filter, sorting, selection and paging. */
export function RecentTransactions({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(transactionsQueryOptions({ simulate }))
  const [search, setSearch] = useState('')
  const [statuses, setStatuses] = useState<ReadonlySet<TransactionStatus>>(NO_STATUSES)
  const deferredSearch = useDeferredValue(search)

  const transactions = query.data ?? NO_TRANSACTIONS
  const visible = useMemo(
    () =>
      statuses.size === 0
        ? transactions
        : transactions.filter((transaction) => statuses.has(transaction.status)),
    [transactions, statuses],
  )

  function clearFilters() {
    setSearch('')
    setStatuses(NO_STATUSES)
  }

  return (
    <Card padding="none">
      <CardSection className="flex flex-wrap items-center justify-between gap-3">
        <CardTitle>Recent transactions</CardTitle>
        <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-1.5">
          <SearchField
            aria-label="Search transactions"
            placeholder="Search order or customer…"
            value={search}
            onChange={setSearch}
            className="w-full sm:w-64"
          />
          <StatusFilter selected={statuses} onChange={setStatuses} />
          <WidgetMenu
            label="Recent transactions options"
            onRefresh={() => void query.refetch()}
            onDownload={visible.length > 0 ? () => exportTransactions(visible) : undefined}
          />
        </div>
      </CardSection>
      <DataTable
        caption="Recent transactions"
        columns={transactionColumns}
        data={visible}
        status={query.isPending ? 'loading' : query.isError ? 'error' : 'ready'}
        errorMessage="Transactions could not be loaded. Check your connection and try again."
        onRetry={() => void query.refetch()}
        globalFilter={deferredSearch}
        selection="multiple"
        getRowId={getTransactionId}
        getRowLabel={getTransactionLabel}
        pageSize={8}
        emptyState={
          transactions.length === 0 ? (
            <EmptyState
              titleAs="p"
              icon={<ReceiptText strokeWidth={1.5} />}
              title="No transactions yet"
              description="Orders show up here as soon as a customer checks out."
            />
          ) : (
            <EmptyState
              titleAs="p"
              icon={<SearchX strokeWidth={1.5} />}
              title="No matching transactions"
              description="Nothing matches your search and status filter. Check the spelling or widen the filter."
              action={
                <Button variant="secondary" size="sm" onPress={clearFilters}>
                  Clear search and filters
                </Button>
              }
            />
          )
        }
      />
    </Card>
  )
}
