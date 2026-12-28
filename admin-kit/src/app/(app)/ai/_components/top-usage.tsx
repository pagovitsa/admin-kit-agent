'use client'

import { useQuery } from '@tanstack/react-query'
import { Flame } from 'lucide-react'

import type { CsvRows } from '@/components/widgets/download-csv'
import { RankedList, RankedListSkeleton } from '@/components/widgets/ranked-list'
import { WidgetCard } from '@/components/widgets/widget-card'
import { formatNumber, formatPercent } from '@/lib/format'
import type { Simulation, UsageEntry } from '@/services/ai'
import { topUsageQueryOptions } from '@/services/ai/queries'

const emptyContent = {
  icon: <Flame strokeWidth={1.5} />,
  title: 'No usage to rank yet',
  description: 'Workflows are ranked here by the tokens they consume once they start running.',
}

function hasNoEntries(entries: UsageEntry[]): boolean {
  return entries.length === 0
}

function toCsv(entries: UsageEntry[]): CsvRows {
  return [
    ['Workflow', 'Tokens', 'Requests', 'Share'],
    ...entries.map((entry) => [entry.name, entry.tokens, entry.requests, entry.share]),
  ]
}

function toItems(entries: UsageEntry[]) {
  return entries.map((entry) => ({
    id: entry.id,
    label: entry.name,
    caption: `${formatNumber(entry.requests)} requests`,
    share: entry.share,
    trailing: (
      <>
        {formatNumber(entry.tokens, { compact: true })}
        <span className="text-xs leading-4 font-medium text-fg-subtle">
          {formatPercent(entry.share)}
        </span>
      </>
    ),
  }))
}

/** Workflows that consumed the most tokens this month. */
export function TopUsage({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(topUsageQueryOptions({ simulate }))

  return (
    <WidgetCard
      title="Top usage"
      query={query}
      isEmpty={hasNoEntries}
      skeleton={<RankedListSkeleton leading="none" />}
      empty={emptyContent}
      csv={{ filename: 'top-usage.csv', rows: toCsv }}
    >
      {(entries) => <RankedList label="Workflows by tokens used" items={toItems(entries)} />}
    </WidgetCard>
  )
}
