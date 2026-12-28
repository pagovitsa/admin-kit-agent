'use client'

import { useQuery } from '@tanstack/react-query'
import { Newspaper } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import type { CsvRows } from '@/components/widgets/download-csv'
import { RankedList, RankedListSkeleton } from '@/components/widgets/ranked-list'
import { WidgetCard } from '@/components/widgets/widget-card'
import { formatDateTime } from '@/lib/format'
import type { NewsItem, Simulation } from '@/services/stocks'
import { marketNewsQueryOptions } from '@/services/stocks/queries'

const emptyContent = {
  icon: <Newspaper strokeWidth={1.5} />,
  title: 'No news right now',
  description:
    'Headlines about the companies you hold or watch appear here. Refresh to check again.',
}

function hasNoNews(news: NewsItem[]): boolean {
  return news.length === 0
}

function toCsv(news: NewsItem[]): CsvRows {
  return [
    ['Headline', 'Source', 'Symbol', 'Published (UTC)'],
    ...news.map((item) => [item.headline, item.source, item.symbol, item.at]),
  ]
}

function toItems(news: NewsItem[]) {
  return news.map((item) => ({
    id: item.id,
    label: item.headline,
    labelOverflow: 'wrap' as const,
    caption: `${item.source} · ${formatDateTime(item.at)}`,
    trailing: (
      <Badge tone="neutral" translate="no">
        {item.symbol}
      </Badge>
    ),
  }))
}

/** Sample headlines about the made-up companies, newest first. */
export function MarketNews({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(marketNewsQueryOptions({ simulate }))

  return (
    <WidgetCard
      title="Market news"
      description="Sample headlines. Times are shown in UTC."
      query={query}
      isEmpty={hasNoNews}
      skeleton={<RankedListSkeleton leading="none" />}
      empty={emptyContent}
      csv={{ filename: 'market-news.csv', rows: toCsv }}
    >
      {(news) => <RankedList as="ul" label="Market news" items={toItems(news)} />}
    </WidgetCard>
  )
}
