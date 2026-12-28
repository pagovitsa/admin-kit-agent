'use client'

import { useQuery } from '@tanstack/react-query'
import { Split } from 'lucide-react'

import type { CsvRows } from '@/components/widgets/download-csv'
import { DonutBreakdown, DonutBreakdownSkeleton } from '@/components/widgets/donut-breakdown'
import { WidgetCard } from '@/components/widgets/widget-card'
import type { LeadSource, Simulation } from '@/services/crm'
import { leadSourcesQueryOptions } from '@/services/crm/queries'

const emptyContent = {
  icon: <Split strokeWidth={1.5} />,
  title: 'No lead sources yet',
  description: 'Set a source when you add a lead to see which ones bring in the most.',
}

function hasNoSources(sources: LeadSource[]): boolean {
  return sources.length === 0
}

function toCsv(sources: LeadSource[]): CsvRows {
  return [['Source', 'Leads'], ...sources.map((source) => [source.label, source.value])]
}

/** Where this quarter's leads came from. */
export function LeadSources({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(leadSourcesQueryOptions({ simulate }))

  return (
    <WidgetCard
      title="Lead sources"
      query={query}
      isEmpty={hasNoSources}
      skeleton={<DonutBreakdownSkeleton />}
      empty={emptyContent}
      csv={{ filename: 'lead-sources.csv', rows: toCsv }}
    >
      {(sources) => <DonutBreakdown slices={sources} totalLabel="Leads" />}
    </WidgetCard>
  )
}
