'use client'

import { uiText } from '@/config/messages'
import { ChevronLeft, ChevronRight, Ellipsis } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'

import { Button, ButtonLink, IconButton } from '@/components/ui/button'
import { cn } from '@/lib/cn'

export type PageRangeItem = number | 'ellipsis-start' | 'ellipsis-end'

function toInteger(value: number, fallback: number): number {
  return Number.isFinite(value) ? Math.floor(value) : fallback
}

function pagesBetween(start: number, end: number): number[] {
  return Array.from({ length: Math.max(0, end - start + 1) }, (_, index) => start + index)
}

/**
 * Page numbers to show, with gaps collapsed into ellipses.
 * Always includes the first and last page and `siblings` pages on each side of the current one.
 * The result has a constant length (`2 * siblings + 5`) once `total` exceeds it, so the control never
 * changes width while paging, and a gap of a single page is shown as that page instead of an ellipsis.
 *
 * getPageRange(1, 12)  → [1, 2, 3, 4, 5, 'ellipsis-end', 12]
 * getPageRange(6, 12)  → [1, 'ellipsis-start', 5, 6, 7, 'ellipsis-end', 12]
 * getPageRange(12, 12) → [1, 'ellipsis-start', 8, 9, 10, 11, 12]
 */
export function getPageRange(current: number, total: number, siblings = 1): PageRangeItem[] {
  const totalPages = Math.max(0, toInteger(total, 0))
  if (totalPages === 0) return []

  const siblingCount = Math.max(0, toInteger(siblings, 1))
  const page = Math.min(Math.max(toInteger(current, 1), 1), totalPages)
  const slots = siblingCount * 2 + 5

  if (totalPages <= slots) return pagesBetween(1, totalPages)

  const left = Math.max(page - siblingCount, 1)
  const right = Math.min(page + siblingCount, totalPages)
  const hasStartEllipsis = left > 3
  const hasEndEllipsis = right < totalPages - 2
  const edgeCount = siblingCount * 2 + 3

  if (hasStartEllipsis && hasEndEllipsis) {
    return [1, 'ellipsis-start', ...pagesBetween(left, right), 'ellipsis-end', totalPages]
  }

  if (hasEndEllipsis) {
    return [...pagesBetween(1, edgeCount), 'ellipsis-end', totalPages]
  }

  return [1, 'ellipsis-start', ...pagesBetween(totalPages - edgeCount + 1, totalPages)]
}

type PaginationNavigation =
  | {
      /** Controlled mode: called with the requested page (1-based). */
      onPageChange: (page: number) => void
      getHref?: never
    }
  | {
      /** Link mode: every page is a real link, so the page lives in the URL. */
      getHref: (page: number) => string
      onPageChange?: never
    }

export type PaginationProps = Omit<ComponentProps<'nav'>, 'children'> &
  PaginationNavigation & {
    /** Current page, 1-based. */
    page: number
    totalPages: number
    /** Pages shown on each side of the current page. */
    siblings?: number
    /** `numbered` shows page buttons (default); `compact` shows "Page 3 of 12" between the arrows. */
    variant?: 'numbered' | 'compact'
  }

interface PageControlProps {
  page: number
  getHref: ((page: number) => string) | undefined
  onPageChange: ((page: number) => void) | undefined
}

function PageNumber({
  page,
  isCurrent,
  getHref,
  onPageChange,
}: PageControlProps & { isCurrent: boolean }) {
  const variant = isCurrent ? 'secondary' : 'ghost'
  const className = cn('min-w-8 px-2 tabular-nums', isCurrent ? 'text-fg' : 'text-fg-muted')
  const label = isCurrent
    ? `${uiText('Page')} ${page}, ${uiText('current page')}`
    : `${uiText('Go to page')} ${page}`

  if (getHref) {
    return (
      <ButtonLink
        href={getHref(page)}
        variant={variant}
        size="sm"
        className={className}
        aria-label={label}
        aria-current={isCurrent ? 'page' : undefined}
      >
        {page}
      </ButtonLink>
    )
  }

  return (
    <Button
      variant={variant}
      size="sm"
      className={className}
      aria-label={label}
      aria-current={isCurrent ? 'page' : undefined}
      onPress={() => onPageChange?.(page)}
    >
      {page}
    </Button>
  )
}

function PageStep({
  page,
  label,
  isDisabled,
  getHref,
  onPageChange,
  children,
}: PageControlProps & { label: string; isDisabled: boolean; children: ReactNode }) {
  if (getHref && !isDisabled) {
    return (
      <ButtonLink
        href={getHref(page)}
        variant="secondary"
        size="sm"
        className="w-8 px-0"
        aria-label={label}
      >
        <span aria-hidden="true" className="contents">
          {children}
        </span>
      </ButtonLink>
    )
  }

  return (
    <IconButton
      variant="secondary"
      size="sm"
      aria-label={label}
      isDisabled={isDisabled}
      onPress={() => onPageChange?.(page)}
    >
      {children}
    </IconButton>
  )
}

/**
 * Page navigation for tables and lists. Pass `onPageChange` to control it from state,
 * or `getHref` to render real links (preferred when the page number belongs in the URL).
 * Renders nothing when there are no pages.
 */
export function Pagination({
  page,
  totalPages,
  siblings = 1,
  variant = 'numbered',
  onPageChange,
  getHref,
  className,
  'aria-label': ariaLabel = 'Pagination',
  ...props
}: PaginationProps) {
  const lastPage = Math.max(0, toInteger(totalPages, 0))
  if (lastPage === 0) return null

  const currentPage = Math.min(Math.max(toInteger(page, 1), 1), lastPage)

  return (
    <nav {...props} aria-label={ariaLabel} className={cn('flex items-center', className)}>
      <ul className="flex items-center gap-1">
        <li>
          <PageStep
            page={currentPage - 1}
            label={uiText('Go to previous page')}
            isDisabled={currentPage <= 1}
            getHref={getHref}
            onPageChange={onPageChange}
          >
            <ChevronLeft strokeWidth={1.5} />
          </PageStep>
        </li>

        {variant === 'compact' ? (
          <li className="px-2 text-sm leading-5 font-medium text-fg-muted tabular-nums">
            Page <span className="text-fg">{currentPage}</span> of {lastPage}
          </li>
        ) : (
          getPageRange(currentPage, lastPage, siblings).map((item) =>
            typeof item === 'number' ? (
              <li key={item}>
                <PageNumber
                  page={item}
                  isCurrent={item === currentPage}
                  getHref={getHref}
                  onPageChange={onPageChange}
                />
              </li>
            ) : (
              <li
                key={item}
                aria-hidden="true"
                className="flex size-8 items-center justify-center text-icon-subtle"
              >
                <Ellipsis strokeWidth={1.5} className="size-4" />
              </li>
            ),
          )
        )}

        <li>
          <PageStep
            page={currentPage + 1}
            label={uiText('Go to next page')}
            isDisabled={currentPage >= lastPage}
            getHref={getHref}
            onPageChange={onPageChange}
          >
            <ChevronRight strokeWidth={1.5} />
          </PageStep>
        </li>
      </ul>
    </nav>
  )
}
