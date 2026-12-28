'use client'

import { useQuery } from '@tanstack/react-query'
import { FileText } from 'lucide-react'

import { Delta } from '@/components/widgets/delta'
import type { CsvRows } from '@/components/widgets/download-csv'
import { RankedList, RankedListSkeleton } from '@/components/widgets/ranked-list'
import { WidgetCard } from '@/components/widgets/widget-card'
import { formatNumber } from '@/lib/format'
import type { ContentPage, Simulation } from '@/services/analytics'
import { topContentQueryOptions } from '@/services/analytics/queries'

const emptyContent = {
  icon: <FileText strokeWidth={1.5} />,
  title: 'No page views yet',
  description: 'Your most read pages are ranked here after the first visits.',
}

function hasNoPages(pages: ContentPage[]): boolean {
  return pages.length === 0
}

function toCsv(pages: ContentPage[]): CsvRows {
  return [
    ['Path', 'Title', 'Views', 'Change'],
    ...pages.map((page) => [page.path, page.title, page.views, page.delta]),
  ]
}

function toItems(pages: ContentPage[]) {
  return pages.map((page) => ({
    id: page.id,
    label: page.title,
    caption: page.path,
    trailing: (
      <>
        {formatNumber(page.views)}
        <Delta value={page.delta} className="text-xs leading-4 [&_svg]:size-3.5" />
      </>
    ),
  }))
}

/** Most viewed pages with their change against the previous 14 days. */
export function TopContent({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(topContentQueryOptions({ simulate }))

  return (
    <WidgetCard
      title="Top content"
      query={query}
      isEmpty={hasNoPages}
      skeleton={<RankedListSkeleton leading="none" />}
      empty={emptyContent}
      csv={{ filename: 'top-content.csv', rows: toCsv }}
    >
      {(pages) => <RankedList label="Top content by page views" items={toItems(pages)} />}
    </WidgetCard>
  )
}
