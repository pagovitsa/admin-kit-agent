'use client'

import { useQuery } from '@tanstack/react-query'
import { Network } from 'lucide-react'
import { useState } from 'react'

import type { CsvRows } from '@/components/widgets/download-csv'
import { DonutBreakdown, DonutBreakdownSkeleton } from '@/components/widgets/donut-breakdown'
import { PeriodSelect } from '@/components/widgets/period-control'
import { WidgetCard } from '@/components/widgets/widget-card'
import { formatNumber } from '@/lib/format'
import type { ProviderDistribution as Distribution, Simulation, UsagePeriod } from '@/services/ai'
import { providersQueryOptions } from '@/services/ai/queries'

const periods = [
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' },
] as const satisfies ReadonlyArray<{ id: UsagePeriod; label: string }>

const emptyContent = {
  icon: <Network strokeWidth={1.5} />,
  title: 'No provider usage yet',
  description:
    'Connect a model provider and run an agent to see how tokens split between providers.',
}

function formatTokens(value: number): string {
  return formatNumber(value, { compact: true })
}

function hasNoProviders(distribution: Distribution): boolean {
  return distribution.providers.length === 0
}

function toCsv(distribution: Distribution): CsvRows {
  return [
    ['Provider', 'Tokens'],
    ...distribution.providers.map((provider) => [provider.label, provider.value]),
  ]
}

/** Tokens processed per model provider, this month or this year. */
export function ProviderDistribution({ simulate }: { simulate?: Simulation }) {
  const [period, setPeriod] = useState<UsagePeriod>('monthly')
  const query = useQuery(providersQueryOptions(period, { simulate }))

  return (
    <WidgetCard
      title="Provider distribution"
      query={query}
      isEmpty={hasNoProviders}
      skeleton={<DonutBreakdownSkeleton />}
      empty={emptyContent}
      csv={{ filename: `provider-distribution-${period}.csv`, rows: toCsv }}
      actions={
        <PeriodSelect
          label="Provider usage period"
          options={periods}
          value={period}
          onChange={setPeriod}
        />
      }
    >
      {(distribution) => (
        <DonutBreakdown
          slices={distribution.providers}
          totalLabel="Tokens"
          formatValue={formatTokens}
        />
      )}
    </WidgetCard>
  )
}
