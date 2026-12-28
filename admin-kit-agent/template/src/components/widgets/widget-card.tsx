'use client'

import type { UseQueryResult } from '@tanstack/react-query'
import type { ReactNode } from 'react'

import { Card, CardActions, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState, ErrorState } from '@/components/ui/empty-state'
import { cn } from '@/lib/cn'

import { downloadCsv, type CsvRows } from './download-csv'
import { WidgetMenu } from './widget-menu'

export interface WidgetEmptyContent {
  /** A lucide icon. */
  icon: ReactNode
  title: string
  /** Why it is empty and what to do next. */
  description: string
}

export interface WidgetCsv<T> {
  filename: string
  /** Header row first. */
  rows: (data: T) => CsvRows
}

export interface WidgetCardProps<T> {
  /** Card title. Also names the overflow menu ("<title> options") and the loading and error messages. */
  title: string
  description?: string
  query: UseQueryResult<T>
  isEmpty: (data: T) => boolean
  /** Placeholder with the same boxes as the loaded body. */
  skeleton: ReactNode
  empty: WidgetEmptyContent
  /** Defaults to "<title> could not be loaded. Check your connection and try again." */
  errorMessage?: string
  /** Enables "Download CSV" in the menu while there is data. */
  csv?: WidgetCsv<T>
  /** Header controls shown before the overflow menu: a period control, a button. */
  actions?: ReactNode
  className?: string
  /** Renders the loaded, non-empty data. */
  children: (data: T) => ReactNode
}

/**
 * Dashboard card for one query: header with a named overflow menu (refresh, CSV), then the skeleton,
 * error, empty or loaded body. While `keepPreviousData` shows the old result, the body dims and is busy.
 */
export function WidgetCard<T>({
  title,
  description,
  query,
  isEmpty,
  skeleton,
  empty,
  errorMessage,
  csv,
  actions,
  className,
  children,
}: WidgetCardProps<T>) {
  const name = title.toLowerCase()
  const data = query.data
  const hasData = data !== undefined && !query.isError && !isEmpty(data)

  return (
    <Card className={cn('flex min-w-0 flex-col', className)}>
      <CardHeader>
        <div className="min-w-0">
          <CardTitle>{title}</CardTitle>
          {description ? <CardDescription>{description}</CardDescription> : null}
        </div>
        <CardActions className="ms-auto flex-wrap justify-end">
          {actions}
          <WidgetMenu
            label={`${title} options`}
            onRefresh={() => void query.refetch()}
            onDownload={
              hasData && csv ? () => downloadCsv(csv.filename, csv.rows(data)) : undefined
            }
          />
        </CardActions>
      </CardHeader>

      {query.isPending || query.isPlaceholderData ? (
        <p role="status" className="sr-only">
          Loading {name}…
        </p>
      ) : null}

      {query.isPending ? (
        skeleton
      ) : query.isError ? (
        <ErrorState
          className="my-auto"
          message={
            errorMessage ?? `${title} could not be loaded. Check your connection and try again.`
          }
          onRetry={() => void query.refetch()}
          isRetrying={query.isFetching}
        />
      ) : hasData ? (
        <div
          aria-busy={query.isPlaceholderData}
          className={cn(
            'flex min-w-0 flex-1 flex-col transition-opacity duration-150',
            query.isPlaceholderData ? 'opacity-50' : null,
          )}
        >
          {children(data)}
        </div>
      ) : (
        <EmptyState
          className="my-auto"
          icon={empty.icon}
          title={empty.title}
          description={empty.description}
        />
      )}
    </Card>
  )
}
