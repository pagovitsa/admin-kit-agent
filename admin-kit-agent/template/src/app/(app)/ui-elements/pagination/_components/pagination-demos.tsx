'use client'

import { useState } from 'react'

import { Pagination } from '@/components/ui/pagination'

export interface PaginationDemoProps {
  /** Names the navigation landmark; every demo on the page needs its own. */
  label: string
  totalPages: number
  initialPage?: number
  siblings?: number
  variant?: 'numbered' | 'compact'
}

/** Pagination driven by local state, with the current page echoed underneath. */
export function PaginationDemo({
  label,
  totalPages,
  initialPage = 1,
  siblings,
  variant,
}: PaginationDemoProps) {
  const [page, setPage] = useState(initialPage)

  return (
    <div className="space-y-3">
      <Pagination
        aria-label={label}
        page={page}
        totalPages={totalPages}
        siblings={siblings}
        variant={variant}
        onPageChange={setPage}
      />
      <p className="text-xs leading-4 text-fg-subtle tabular-nums">
        Showing page {page} of {totalPages}
      </p>
    </div>
  )
}

function linkHref(page: number): string {
  return `/ui-elements/pagination?page=${page}`
}

/** Link mode: every page is a real link, so the page number lives in the URL. */
export function LinkPaginationDemo({ page, totalPages }: { page: number; totalPages: number }) {
  return (
    <Pagination
      aria-label="Link pagination example"
      page={page}
      totalPages={totalPages}
      getHref={linkHref}
    />
  )
}
