import { useId, type ComponentProps } from 'react'

import { cn } from '@/lib/cn'

// The scroll wrapper measures overflow in the browser, so it lives in its own client file.
// The rest of this file stays Server-compatible.
export { TableContainer } from './table-container'

export type TableAlign = 'start' | 'center' | 'end'

const alignStyles: Record<TableAlign, string> = {
  start: 'text-start',
  center: 'text-center',
  end: 'text-end tabular-nums',
}

/** Presentational table. Give it a TableCaption so the table has a name. */
export function Table({ className, ...props }: ComponentProps<'table'>) {
  return (
    <table
      data-slot="table"
      {...props}
      className={cn(
        'w-full caption-bottom border-separate border-spacing-0 text-sm leading-5 text-fg',
        className,
      )}
    />
  )
}

export interface TableHeaderProps extends ComponentProps<'thead'> {
  /** `lined`: rule under the header. `filled`: muted band with rounded ends. */
  variant?: 'lined' | 'filled'
}

export function TableHeader({ variant = 'lined', className, ...props }: TableHeaderProps) {
  return (
    <thead
      data-slot="table-header"
      {...props}
      className={cn(
        variant === 'lined'
          ? '[&>tr>*]:border-b [&>tr>*]:border-line'
          : '[&_th]:bg-muted [&_th:first-child]:rounded-s-lg [&_th:last-child]:rounded-e-lg',
        className,
      )}
    />
  )
}

/**
 * Rows get a subtle rule between them, a hover step and a selected fill (`data-selected` on the row).
 * Put `data-static` on rows that hold a placeholder (empty, error, skeleton) to skip the hover step.
 */
export function TableBody({ className, ...props }: ComponentProps<'tbody'>) {
  return (
    <tbody
      data-slot="table-body"
      {...props}
      className={cn(
        '[&>tr:last-child>*]:border-b-0 [&>tr>*]:border-b [&>tr>*]:border-line-subtle',
        '[&>tr]:transition-colors [&>tr]:duration-150 [&>tr]:data-selected:bg-muted [&>tr:not([data-static])]:hover:bg-subtle',
        className,
      )}
    />
  )
}

export function TableRow(props: ComponentProps<'tr'>) {
  return <tr data-slot="table-row" {...props} />
}

export interface TableHeadProps extends Omit<ComponentProps<'th'>, 'align'> {
  /** Use `end` for numeric columns, matching the cells below. */
  align?: TableAlign
}

/** Column header cell. Sentence case, never uppercase. */
export function TableHead({ align = 'start', className, ...props }: TableHeadProps) {
  return (
    <th
      scope="col"
      data-slot="table-head"
      {...props}
      className={cn(
        'px-6 py-2.5 text-xs leading-4 font-semibold whitespace-nowrap text-fg-muted',
        alignStyles[align],
        className,
      )}
    />
  )
}

export interface TableCellProps extends Omit<ComponentProps<'td'>, 'align'> {
  /** `end` right-aligns and switches to tabular figures: use it for numbers, money and dates in columns. */
  align?: TableAlign
}

export function TableCell({ align = 'start', className, ...props }: TableCellProps) {
  return (
    <td
      data-slot="table-cell"
      {...props}
      className={cn('px-6 py-3.5 text-sm leading-5', alignStyles[align], className)}
    />
  )
}

export interface TableCaptionProps extends ComponentProps<'caption'> {
  /** Captions name the table for screen readers; show one only when it adds something for everyone. */
  visibility?: 'sr-only' | 'visible'
}

/** Names the table. Its `id` (generated when not given) also names the scroll region of a wide table. */
export function TableCaption({
  visibility = 'sr-only',
  id,
  className,
  ...props
}: TableCaptionProps) {
  const generatedId = useId()

  return (
    <caption
      data-slot="table-caption"
      {...props}
      id={id ?? generatedId}
      className={cn(
        visibility === 'sr-only'
          ? 'sr-only'
          : 'px-6 py-3 text-start text-xs leading-4 text-fg-subtle',
        className,
      )}
    />
  )
}
