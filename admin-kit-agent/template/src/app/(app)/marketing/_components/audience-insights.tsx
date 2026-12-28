'use client'

import { useQuery } from '@tanstack/react-query'
import { UsersRound } from 'lucide-react'

import { Meter } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import type { CsvRows } from '@/components/widgets/download-csv'
import {
  HeadlineStat,
  HeadlineStats,
  HeadlineStatsSkeleton,
} from '@/components/widgets/headline-stat'
import { WidgetCard } from '@/components/widgets/widget-card'
import { formatNumber, formatPercent } from '@/lib/format'
import type { AudienceInsights as Audience, Simulation } from '@/services/marketing'
import { audienceQueryOptions } from '@/services/marketing/queries'

const listStyles = 'flex flex-col gap-4'
const SKELETON_ROWS = [0, 1, 2, 3, 4] as const

const emptyContent = {
  icon: <UsersRound strokeWidth={1.5} />,
  title: 'No audience data yet',
  description: 'Age groups appear once your campaigns have reached enough people to report on.',
}

function hasNoAudience(audience: Audience | null): boolean {
  return audience === null || audience.ageGroups.length === 0
}

function toCsv(audience: Audience | null): CsvRows {
  return [
    ['Age group', 'Share'],
    ...(audience?.ageGroups ?? []).map((group) => [group.label, group.share]),
  ]
}

function AudienceSkeleton() {
  return (
    <>
      <HeadlineStatsSkeleton />
      <ul aria-hidden="true" className={listStyles}>
        {SKELETON_ROWS.map((row) => (
          <li key={row} className="flex flex-col gap-2">
            <div className="flex h-5 items-center justify-between">
              <Skeleton className="w-16" />
              <Skeleton className="w-10" />
            </div>
            <Skeleton className="h-2 w-full" />
          </li>
        ))}
      </ul>
    </>
  )
}

/** How many people the campaigns reached and how they split by age. */
export function AudienceInsights({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(audienceQueryOptions({ simulate }))

  return (
    <WidgetCard
      title="Audience insights"
      query={query}
      isEmpty={hasNoAudience}
      skeleton={<AudienceSkeleton />}
      empty={emptyContent}
      csv={{ filename: 'audience-insights.csv', rows: toCsv }}
    >
      {(audience) => (
        <>
          <HeadlineStats>
            <HeadlineStat
              label="People reached"
              value={formatNumber(audience?.reach ?? 0)}
              caption="by age group"
            />
          </HeadlineStats>
          <ul className={listStyles}>
            {audience?.ageGroups.map((group) => (
              <li key={group.id}>
                <Meter
                  label={group.label}
                  value={group.share * 100}
                  valueLabel={formatPercent(group.share)}
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </WidgetCard>
  )
}
