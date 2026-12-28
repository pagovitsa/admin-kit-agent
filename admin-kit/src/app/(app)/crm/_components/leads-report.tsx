'use client'

import { useQuery } from '@tanstack/react-query'
import type { ColumnDef } from '@tanstack/react-table'
import { ContactRound } from 'lucide-react'

import { Avatar } from '@/components/ui/avatar'
import { Meter, type ProgressTone } from '@/components/ui/progress'
import type { CsvRows } from '@/components/widgets/download-csv'
import { TableCard } from '@/components/widgets/table-card'
import { formatCurrency, formatNumber, formatPercent } from '@/lib/format'
import type { SalesRep, Simulation } from '@/services/crm'
import { salesRepsQueryOptions } from '@/services/crm/queries'

function quotaTone(attainment: number): ProgressTone {
  if (attainment >= 0.9) return 'success'
  return attainment >= 0.6 ? 'brand' : 'warning'
}

const columns: ColumnDef<SalesRep>[] = [
  {
    id: 'rep',
    accessorKey: 'name',
    header: 'Rep',
    cell: ({ row }) => (
      <div className="flex min-w-44 items-center gap-3">
        <Avatar name={row.original.name} size={32} />
        <div className="min-w-0">
          <p className="truncate font-medium text-fg">{row.original.name}</p>
          <p className="truncate text-xs leading-4 text-fg-subtle">{row.original.region}</p>
        </div>
      </div>
    ),
  },
  {
    accessorKey: 'dealsClosed',
    header: 'Deals closed',
    meta: { align: 'end' },
    cell: ({ row }) => formatNumber(row.original.dealsClosed),
  },
  {
    accessorKey: 'revenue',
    header: 'Revenue',
    meta: { align: 'end' },
    cell: ({ row }) => (
      <span className="font-medium text-fg">
        {formatCurrency(row.original.revenue, { maximumFractionDigits: 0 })}
      </span>
    ),
  },
  {
    id: 'performance',
    accessorKey: 'quotaAttainment',
    header: 'Performance',
    cell: ({ row }) => (
      <div className="flex min-w-40 items-center gap-3">
        <Meter
          aria-label={`${row.original.name}: share of quota reached`}
          value={Math.min(100, row.original.quotaAttainment * 100)}
          valueLabel={formatPercent(row.original.quotaAttainment, { maximumFractionDigits: 0 })}
          tone={quotaTone(row.original.quotaAttainment)}
          size="sm"
        />
        <span aria-hidden="true" className="w-10 shrink-0 text-end text-fg-muted tabular-nums">
          {formatPercent(row.original.quotaAttainment, { maximumFractionDigits: 0 })}
        </span>
      </div>
    ),
  },
]

const emptyContent = {
  icon: <ContactRound strokeWidth={1.5} />,
  title: 'No closed deals yet',
  description: 'Reps are ranked here by revenue once they close their first deal this quarter.',
}

function getRepId(rep: SalesRep): string {
  return rep.id
}

function toCsv(reps: SalesRep[]): CsvRows {
  return [
    ['Rep', 'Region', 'Deals closed', 'Revenue', 'Quota attainment'],
    ...reps.map((rep) => [rep.name, rep.region, rep.dealsClosed, rep.revenue, rep.quotaAttainment]),
  ]
}

/** Sales reps by deals, revenue and share of their quarterly quota. */
export function LeadsReport({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(salesRepsQueryOptions({ simulate }))

  return (
    <TableCard
      title="Leads report"
      query={query}
      columns={columns}
      getRowId={getRepId}
      csv={{ filename: 'leads-report.csv', rows: toCsv }}
      empty={emptyContent}
    />
  )
}
