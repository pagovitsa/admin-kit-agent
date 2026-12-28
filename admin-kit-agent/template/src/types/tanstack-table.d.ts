import type { RowData } from '@tanstack/react-table'

declare module '@tanstack/react-table' {
  // The type parameters must match the library's declaration for the merge to apply.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    /** Horizontal alignment of the header and its cells. Use `end` for numeric columns (adds tabular figures). */
    align?: 'start' | 'center' | 'end'
    /** Extra classes for the header cell, e.g. a fixed width. */
    headerClassName?: string
    /** Extra classes for every body cell of the column. */
    cellClassName?: string
  }
}
