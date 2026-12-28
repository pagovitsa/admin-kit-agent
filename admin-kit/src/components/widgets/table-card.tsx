'use client'

import type { UseQueryResult } from '@tanstack/react-query'
import type { ColumnDef } from '@tanstack/react-table'
import type { ReactNode } from 'react'

import { Card, CardSection, CardTitle } from '@/components/ui/card'
import { DataTable } from '@/components/ui/data-table'
import { EmptyState } from '@/components/ui/empty-state'
import { cn } from '@/lib/cn'

import { downloadCsv, type CsvRows } from './download-csv'
import type { WidgetEmptyContent } from './widget-card'
import { WidgetMenu } from './widget-menu'

const NO_ROWS: never[] = []

export interface TableCardProps<T> {
  /** Card title. Also names the table, the overflow menu and the error message. */
  title: string
  query: UseQueryResult<T[]>
  /** Module-level column definitions (stable reference). */
  columns: ColumnDef<T>[]
  /** The rows to show when they are a filtered view of the query data. Keep the reference stable (`useMemo`). */
  rows?: T[]
  /** Builds the CSV from the rows on screen; header row first. */
  csv?: { filename: string; rows: (rows: T[]) => CsvRows }
  empty: WidgetEmptyContent
  /** Header controls before the overflow menu: tabs, a filter. */
  actions?: ReactNode
  pageSize?: number
  getRowId?: (row: T) => string
  className?: string
}

/** Dashboard card that holds one sortable DataTable, with the same header menu and states as WidgetCard. */
export function TableCard<T>({
  title,
  query,
  columns,
  rows,
  csv,
  empty,
  actions,
  pageSize = 6,
  getRowId,
  className,
}: TableCardProps<T>) {
  const data = rows ?? query.data ?? NO_ROWS
  const canExport = csv !== undefined && !query.isError && data.length > 0

  return (
    <Card padding="none" className={cn('min-w-0', className)}>
      <CardSection className="flex flex-wrap items-center justify-between gap-3 px-5">
        <CardTitle>{title}</CardTitle>
        <div className="flex min-w-0 flex-wrap items-center justify-end gap-1.5">
          {actions}
          <WidgetMenu
            label={`${title} options`}
            onRefresh={() => void query.refetch()}
            onDownload={canExport ? () => downloadCsv(csv.filename, csv.rows(data)) : undefined}
          />
        </div>
      </CardSection>
      <DataTable
        caption={title}
        columns={columns}
        data={data}
        status={query.isPending ? 'loading' : query.isError ? 'error' : 'ready'}
        errorMessage={`${title} could not be loaded. Check your connection and try again.`}
        onRetry={() => void query.refetch()}
        getRowId={getRowId}
        pageSize={pageSize}
        emptyState={
          <EmptyState
            titleAs="p"
            icon={empty.icon}
            title={empty.title}
            description={empty.description}
          />
        }
      />
    </Card>
  )
}
