'use client'

import type { ColumnDef } from '@tanstack/react-table'
import { Ellipsis, UserPlus, Users } from 'lucide-react'
import { useState } from 'react'
import type { Key } from 'react-aria-components'

import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button, IconButton } from '@/components/ui/button'
import { SegmentedControl, SegmentedControlItem } from '@/components/ui/button-group'
import { Card, CardSection } from '@/components/ui/card'
import { DataTable } from '@/components/ui/data-table'
import { EmptyState } from '@/components/ui/empty-state'
import { Menu, MenuItem, MenuSeparator, MenuTrigger } from '@/components/ui/menu'
import { SearchField } from '@/components/ui/text-field'
import { formatCurrency, formatDate, formatNumber } from '@/lib/format'

import { customerStatusTones, customers, type Customer } from '../data'

type Preview = 'ready' | 'loading' | 'empty' | 'error'

const previews: { id: Preview; label: string }[] = [
  { id: 'ready', label: 'Data' },
  { id: 'loading', label: 'Loading' },
  { id: 'empty', label: 'Empty' },
  { id: 'error', label: 'Error' },
]

const NO_CUSTOMERS: Customer[] = []

function isPreview(key: Key | undefined): key is Preview {
  return previews.some((preview) => preview.id === key)
}

const columns: ColumnDef<Customer>[] = [
  {
    accessorKey: 'name',
    header: 'Customer',
    cell: ({ row }) => (
      <div className="flex min-w-0 items-center gap-3">
        <Avatar name={row.original.name} size={40} />
        <div className="min-w-0">
          <p className="max-w-56 truncate font-medium text-fg" title={row.original.name}>
            {row.original.name}
          </p>
          <p className="max-w-56 truncate text-xs leading-4 text-fg-subtle">{row.original.email}</p>
        </div>
      </div>
    ),
  },
  {
    accessorKey: 'company',
    header: 'Company',
    cell: ({ row }) => (
      <p className="max-w-56 truncate text-fg-muted" title={row.original.company}>
        {row.original.company}
      </p>
    ),
  },
  { accessorKey: 'plan', header: 'Plan', meta: { cellClassName: 'whitespace-nowrap' } },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => (
      <Badge tone={customerStatusTones[row.original.status]}>{row.original.status}</Badge>
    ),
  },
  {
    accessorKey: 'orders',
    header: 'Orders',
    enableGlobalFilter: false,
    meta: { align: 'end' },
    cell: ({ row }) => formatNumber(row.original.orders),
  },
  {
    accessorKey: 'spent',
    header: 'Total spent',
    enableGlobalFilter: false,
    meta: { align: 'end', cellClassName: 'font-medium' },
    cell: ({ row }) => formatCurrency(row.original.spent),
  },
  {
    accessorKey: 'joined',
    header: 'Joined',
    enableGlobalFilter: false,
    meta: { cellClassName: 'whitespace-nowrap text-fg-muted' },
    cell: ({ row }) => formatDate(row.original.joined),
  },
  {
    id: 'actions',
    header: () => <span className="sr-only">Actions</span>,
    enableSorting: false,
    enableGlobalFilter: false,
    meta: { align: 'end', cellClassName: 'py-2' },
    cell: ({ row }) => (
      <MenuTrigger>
        <IconButton size="xs" aria-label={`Actions for ${row.original.name}`}>
          <Ellipsis strokeWidth={1.5} />
        </IconButton>
        <Menu>
          <MenuItem>View customer</MenuItem>
          <MenuItem>Send an email</MenuItem>
          <MenuItem>Change plan</MenuItem>
          <MenuSeparator />
          <MenuItem tone="danger">Close account</MenuItem>
        </Menu>
      </MenuTrigger>
    ),
  },
]

function getCustomerId(customer: Customer): string {
  return customer.id
}

function getCustomerName(customer: Customer): string {
  return customer.name
}

/** Customers table with search, sorting, selection and pagination, plus a switch to preview each state. */
export function CustomersTable() {
  const [search, setSearch] = useState('')
  const [preview, setPreview] = useState<Preview>('ready')

  return (
    <Card padding="none" className="min-w-0">
      <CardSection className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base leading-6 font-medium text-fg">Customers</h2>
          <p className="mt-0.5 text-sm leading-5 text-fg-subtle">
            Sort by a column, search across name, company, plan and status, and select rows.
          </p>
        </div>
        <SegmentedControl
          aria-label="Preview a table state"
          selectedKeys={[preview]}
          onSelectionChange={(keys) => {
            const [key] = keys
            if (isPreview(key)) setPreview(key)
          }}
        >
          {previews.map(({ id, label }) => (
            <SegmentedControlItem key={id} id={id}>
              {label}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </CardSection>
      <CardSection>
        <SearchField
          aria-label="Search customers"
          name="customerSearch"
          placeholder="Search customers…"
          autoComplete="off"
          value={search}
          onChange={setSearch}
          className="w-full sm:max-w-80"
        />
      </CardSection>
      <DataTable
        caption="Customers"
        columns={columns}
        data={preview === 'empty' ? NO_CUSTOMERS : customers}
        status={preview === 'loading' ? 'loading' : preview === 'error' ? 'error' : 'ready'}
        errorMessage="The customer list did not load because the server took too long to answer."
        onRetry={() => setPreview('ready')}
        emptyState={
          preview === 'empty' ? (
            <EmptyState
              titleAs="p"
              icon={<Users strokeWidth={1.5} />}
              title="No customers yet"
              description="Customers appear here after their first order. You can also add one by hand."
              action={
                <Button size="sm" onPress={() => setPreview('ready')}>
                  <UserPlus aria-hidden="true" strokeWidth={1.5} />
                  Add sample customers
                </Button>
              }
            />
          ) : undefined
        }
        globalFilter={search}
        selection="multiple"
        getRowId={getCustomerId}
        getRowLabel={getCustomerName}
        pageSize={10}
      />
    </Card>
  )
}
