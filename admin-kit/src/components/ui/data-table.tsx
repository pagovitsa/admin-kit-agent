'use client'
// React Compiler opt-out for this whole file, on purpose. TanStack Table keeps one mutable table
// instance: `table`, `row`, `header` and `column` keep their identity between renders while what
// their methods return (`getIsSorted()`, `getIsSelected()`, `getRowModel()`…) changes. A compiler
// that caches by identity would show a stale sort arrow or checkbox. The directive covers both
// the component and the helpers receiving mutable TanStack objects.
'use no memo'

import { uiText } from '@/config/messages'
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type FilterFn,
  type Header,
  type PaginationState,
  type Row,
  type RowSelectionState,
  type SortingState,
  type Table as TableInstance,
} from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ChevronsUpDown, SearchX } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Button as AriaButton } from 'react-aria-components'

import { Checkbox } from '@/components/ui/checkbox'
import { EmptyState, ErrorState } from '@/components/ui/empty-state'
import { Pagination } from '@/components/ui/pagination'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
  type TableHeaderProps,
} from '@/components/ui/table'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'

const SELECTION_CELL = 'w-px ps-6 pe-0'
const SKELETON_WIDTHS = ['w-3/4', 'w-1/2', 'w-2/3', 'w-5/6'] as const

type AriaSort = 'ascending' | 'descending' | 'none'

function getAriaSort<TData>(header: Header<TData, unknown>): AriaSort | undefined {
  if (!header.column.getCanSort()) return undefined
  const sorted = header.column.getIsSorted()
  if (sorted === 'asc') return 'ascending'
  if (sorted === 'desc') return 'descending'
  return 'none'
}

function SortIcon({ sort }: { sort: AriaSort }) {
  const Icon = sort === 'ascending' ? ArrowUp : sort === 'descending' ? ArrowDown : ChevronsUpDown
  return (
    <Icon
      aria-hidden="true"
      strokeWidth={1.5}
      className={cn('size-4 shrink-0', sort === 'none' ? 'text-icon-subtle' : 'text-icon')}
    />
  )
}

function HeaderCell<TData>({ header }: { header: Header<TData, unknown> }) {
  const meta = header.column.columnDef.meta
  const sort = getAriaSort(header)
  const content = header.isPlaceholder
    ? null
    : flexRender(header.column.columnDef.header, header.getContext())

  return (
    <TableHead
      colSpan={header.colSpan}
      align={meta?.align}
      aria-sort={sort}
      className={meta?.headerClassName}
    >
      {sort && content !== null ? (
        <AriaButton
          onPress={() => header.column.toggleSorting()}
          className={cn(
            '-mx-1.5 inline-flex h-7 items-center gap-1 rounded-md px-1.5 font-semibold whitespace-nowrap',
            'ring-brand/20 transition-[color,box-shadow] duration-150 outline-none',
            'data-focus-visible:ring-4 data-hovered:text-fg',
            sort === 'none' ? null : 'text-fg',
            meta?.align === 'end' ? 'flex-row-reverse' : null,
          )}
        >
          {content}
          <SortIcon sort={sort} />
        </AriaButton>
      ) : (
        content
      )}
    </TableHead>
  )
}

function SelectAllCell<TData>({ table }: { table: TableInstance<TData> }) {
  const allSelected = table.getIsAllPageRowsSelected()
  return (
    <TableHead className={SELECTION_CELL}>
      <Checkbox
        aria-label={uiText('Select all rows on this page')}
        isSelected={allSelected}
        isIndeterminate={!allSelected && table.getIsSomePageRowsSelected()}
        onChange={(isSelected: boolean) => table.toggleAllPageRowsSelected(isSelected)}
      />
    </TableHead>
  )
}

function SelectRowCell<TData>({ row, label }: { row: Row<TData>; label: string }) {
  return (
    <TableCell className={SELECTION_CELL}>
      <Checkbox
        aria-label={label}
        isSelected={row.getIsSelected()}
        onChange={(isSelected: boolean) => row.toggleSelected(isSelected)}
      />
    </TableCell>
  )
}

function BodyRow<TData>({
  row,
  selectable,
  selectLabel,
}: {
  row: Row<TData>
  selectable: boolean
  selectLabel: string
}) {
  return (
    <TableRow data-selected={row.getIsSelected() ? true : undefined}>
      {selectable ? <SelectRowCell row={row} label={selectLabel} /> : null}
      {row.getVisibleCells().map((cell) => {
        const meta = cell.column.columnDef.meta
        return (
          <TableCell key={cell.id} align={meta?.align} className={meta?.cellClassName}>
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </TableCell>
        )
      })}
    </TableRow>
  )
}

function SkeletonRows<TData>({
  table,
  rows,
  selectable,
}: {
  table: TableInstance<TData>
  rows: number
  selectable: boolean
}) {
  const columns = table.getVisibleLeafColumns()
  return Array.from({ length: rows }, (_, rowIndex) => (
    <TableRow key={rowIndex} data-static>
      {selectable ? (
        <TableCell className={SELECTION_CELL}>
          <Skeleton className="size-4 rounded-sm" />
        </TableCell>
      ) : null}
      {columns.map((column, columnIndex) => {
        const align = column.columnDef.meta?.align
        const width = SKELETON_WIDTHS[(rowIndex + columnIndex) % SKELETON_WIDTHS.length] ?? 'w-3/4'
        return (
          <TableCell key={column.id} align={align} className={column.columnDef.meta?.cellClassName}>
            <div className={cn('flex h-5 items-center', align === 'end' ? 'justify-end' : null)}>
              <Skeleton className={cn('max-w-40', width)} />
            </div>
          </TableCell>
        )
      })}
    </TableRow>
  ))
}

export interface DataTableProps<TData, TValue = unknown> {
  /** Names the table for screen readers, e.g. "Orders". */
  caption: string
  columns: ColumnDef<TData, TValue>[]
  /** Keep the array reference stable between renders (state, query data or a module constant). */
  data: TData[]
  /** `loading` shows skeleton rows, `error` shows the error state with Retry. */
  status?: 'ready' | 'loading' | 'error'
  /** What failed, shown in the error state. */
  errorMessage?: ReactNode
  onRetry?: () => void
  /** Replaces the default empty row content. Say why it is empty and what to do next. */
  emptyState?: ReactNode
  /** Search text applied across all columns. Own the input outside and pass its value. */
  globalFilter?: string
  /** Optional matching for localized display values. Sorting keeps the raw accessor. */
  globalFilterFn?: FilterFn<TData>
  /** `multiple` adds a checkbox column with select-all for the current page. */
  selection?: 'none' | 'multiple'
  /** Controlled selection, keyed by row id. Leave out to let the table own it. */
  rowSelection?: RowSelectionState
  onRowSelectionChange?: (selection: RowSelectionState) => void
  /** Stable row id (recommended with selection). Defaults to the row index. */
  getRowId?: (row: TData, index: number) => string
  /** Names a row for its checkbox, e.g. the customer name → "Select Ada Lovelace". */
  getRowLabel?: (row: TData) => string
  /** Rows per page. The footer appears when there is more than one page or a selection. */
  pageSize?: number
  headerVariant?: TableHeaderProps['variant']
  className?: string
}

/**
 * Sortable, filterable, paginated table on TanStack Table. Put it in a `<Card padding="none">`.
 * Per column, set `meta.align: 'end'` for numbers and `enableSorting: false` for action columns.
 */
export function DataTable<TData, TValue = unknown>({
  caption,
  columns,
  data,
  status = 'ready',
  errorMessage,
  onRetry,
  emptyState,
  globalFilter,
  globalFilterFn,
  selection = 'none',
  rowSelection,
  onRowSelectionChange,
  getRowId,
  getRowLabel,
  pageSize = 10,
  headerVariant = 'lined',
  className,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize })
  const [internalSelection, setInternalSelection] = useState<RowSelectionState>({})
  const selectedState = rowSelection ?? internalSelection
  const selectable = selection === 'multiple'
  const query = globalFilter?.trim() ?? ''

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack v8 requires the file-level compiler opt-out above.
  const table = useReactTable({
    data,
    columns,
    state: { sorting, pagination, rowSelection: selectedState, globalFilter: query },
    globalFilterFn: globalFilterFn ?? 'auto',
    enableRowSelection: selectable,
    getRowId,
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    onRowSelectionChange: (updater) => {
      const next = typeof updater === 'function' ? updater(selectedState) : updater
      setInternalSelection(next)
      onRowSelectionChange?.(next)
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  const rows = table.getRowModel().rows
  const columnCount = table.getVisibleLeafColumns().length + (selectable ? 1 : 0)
  const totalRows = table.getFilteredRowModel().rows.length
  const totalPages = table.getPageCount()
  const selectedCount = selectable ? table.getFilteredSelectedRowModel().rows.length : 0
  const firstRow = pagination.pageIndex * pagination.pageSize + 1
  const lastRow = Math.min(totalRows, firstRow + rows.length - 1)
  const isReady = status === 'ready'

  let body: ReactNode
  if (status === 'loading') {
    body = (
      <SkeletonRows
        table={table}
        rows={Math.min(pagination.pageSize, 10)}
        selectable={selectable}
      />
    )
  } else if (status === 'error') {
    body = (
      <TableRow data-static>
        <TableCell colSpan={columnCount}>
          <ErrorState titleAs="p" message={errorMessage} onRetry={onRetry} />
        </TableCell>
      </TableRow>
    )
  } else if (rows.length === 0) {
    body = (
      <TableRow data-static>
        <TableCell colSpan={columnCount}>
          {emptyState ?? (
            <EmptyState
              titleAs="p"
              icon={<SearchX strokeWidth={1.5} />}
              title={query ? uiText('No matching results') : uiText('Nothing to show yet')}
              description={
                query
                  ? `${uiText('Nothing matches')} “${query}”. ${uiText('Check the spelling or try a shorter search.')}`
                  : uiText('Rows will appear here once there is data.')
              }
            />
          )}
        </TableCell>
      </TableRow>
    )
  } else {
    body = rows.map((row, index) => (
      <BodyRow
        key={row.id}
        row={row}
        selectable={selectable}
        selectLabel={`Select ${getRowLabel ? getRowLabel(row.original) : `row ${firstRow + index}`}`}
      />
    ))
  }

  return (
    <div data-slot="data-table" className={cn('min-w-0', className)}>
      {status === 'loading' ? (
        <p role="status" className="sr-only">
          {uiText('Loading')} {caption}…
        </p>
      ) : null}
      <TableContainer>
        <Table aria-busy={status === 'loading'}>
          <TableCaption>{caption}</TableCaption>
          <TableHeader variant={headerVariant}>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {selectable ? <SelectAllCell table={table} /> : null}
                {headerGroup.headers.map((header) => (
                  <HeaderCell key={header.id} header={header} />
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>{body}</TableBody>
        </Table>
      </TableContainer>
      {isReady && totalRows > 0 && (totalPages > 1 || selectedCount > 0) ? (
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line-subtle px-6 py-3">
          <p aria-live="polite" className="text-sm leading-5 text-fg-subtle tabular-nums">
            {selectedCount > 0 ? `${formatNumber(selectedCount)} selected · ` : null}
            {formatNumber(firstRow)}–{formatNumber(lastRow)} {uiText('of')}{' '}
            {formatNumber(totalRows)}
          </p>
          {totalPages > 1 ? (
            <Pagination
              aria-label={`${caption} ${uiText('pages')}`}
              page={pagination.pageIndex + 1}
              totalPages={totalPages}
              onPageChange={(page: number) => table.setPageIndex(page - 1)}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
