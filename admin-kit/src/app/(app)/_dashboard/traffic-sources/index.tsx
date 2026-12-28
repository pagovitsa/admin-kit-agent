'use client'

import { useQuery } from '@tanstack/react-query'
import { Compass } from 'lucide-react'

import { Card, CardActions, CardHeader, CardTitle } from '@/components/ui/card'
import { EmptyState, ErrorState } from '@/components/ui/empty-state'
import { formatNumber } from '@/lib/format'
import type { Simulation, TrafficSource } from '@/services/dashboard'
import { trafficSourcesQueryOptions } from '@/services/dashboard/queries'

import { downloadCsv } from '@/components/widgets/download-csv'
import { WidgetMenu } from '@/components/widgets/widget-menu'
import {
  TrafficSourcesSkeleton,
  trafficHeadStyles,
  trafficListStyles,
  trafficRowStyles,
  trafficTrackStyles,
} from './skeleton'

function exportSources(sources: TrafficSource[]) {
  downloadCsv('traffic-sources.csv', [
    ['Source', 'Visits'],
    ...sources.map((source) => [source.label, source.visits]),
  ])
}

function SourceRow({ source, max }: { source: TrafficSource; max: number }) {
  const width = max > 0 ? Math.max(2, (source.visits / max) * 100) : 0
  return (
    <li className={trafficRowStyles}>
      <div className={trafficTrackStyles}>
        <span
          aria-hidden="true"
          className="absolute inset-y-0 start-0 rounded-md bg-muted"
          style={{ width: `${width}%` }}
        />
        <span className="relative truncate px-3 text-sm leading-5 font-medium text-fg">
          {source.label}
        </span>
      </div>
      <span className="w-14 shrink-0 text-end text-sm leading-5 font-medium text-fg-muted tabular-nums">
        {formatNumber(source.visits, { compact: true })}
      </span>
    </li>
  )
}

function SourceList({ sources }: { sources: TrafficSource[] }) {
  const max = Math.max(...sources.map((source) => source.visits))
  return (
    <>
      <div aria-hidden="true" className={trafficHeadStyles}>
        <span>Source</span>
        <span>Visits</span>
      </div>
      <ul aria-label="Visits by source" className={trafficListStyles}>
        {sources.map((source) => (
          <SourceRow key={source.id} source={source} max={max} />
        ))}
      </ul>
    </>
  )
}

/** Where this month's store visits came from, largest source first. */
export function TrafficSources({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(trafficSourcesQueryOptions({ simulate }))
  const sources = query.data
  const hasData = sources !== undefined && sources.length > 0

  return (
    <Card>
      <CardHeader>
        <CardTitle>Traffic sources</CardTitle>
        <CardActions>
          <WidgetMenu
            label="Traffic sources options"
            onRefresh={() => void query.refetch()}
            onDownload={hasData ? () => exportSources(sources) : undefined}
          />
        </CardActions>
      </CardHeader>

      {query.isPending ? (
        <>
          <p role="status" className="sr-only">
            Loading traffic sources…
          </p>
          <TrafficSourcesSkeleton />
        </>
      ) : query.isError ? (
        <ErrorState
          message="Traffic sources could not be loaded. Check your connection and try again."
          onRetry={() => void query.refetch()}
          isRetrying={query.isFetching}
        />
      ) : hasData ? (
        <SourceList sources={sources} />
      ) : (
        <EmptyState
          icon={<Compass strokeWidth={1.5} />}
          title="No visits recorded yet"
          description="Share your store link or start a campaign to see where visitors come from."
        />
      )}
    </Card>
  )
}
