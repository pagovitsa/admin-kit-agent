'use client'

import { useQuery } from '@tanstack/react-query'
import { Filter } from 'lucide-react'

import type { CsvRows } from '@/components/widgets/download-csv'
import { FunnelBars, FunnelBarsSkeleton } from '@/components/widgets/funnel-bars'
import { WidgetCard } from '@/components/widgets/widget-card'
import type { FunnelStage, Simulation } from '@/services/marketing'
import { funnelQueryOptions } from '@/services/marketing/queries'

const emptyContent = {
  icon: <Filter strokeWidth={1.5} />,
  title: 'No funnel data yet',
  description: 'Connect an ad account to follow people from the first impression to a purchase.',
}

function hasNoStages(stages: FunnelStage[]): boolean {
  return stages.length === 0
}

function toCsv(stages: FunnelStage[]): CsvRows {
  return [['Stage', 'People'], ...stages.map((stage) => [stage.label, stage.value])]
}

/** From impression to purchase: how many people reach each step. */
export function ConversionFunnel({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(funnelQueryOptions({ simulate }))

  return (
    <WidgetCard
      title="Conversion funnel"
      query={query}
      isEmpty={hasNoStages}
      skeleton={<FunnelBarsSkeleton />}
      empty={emptyContent}
      csv={{ filename: 'conversion-funnel.csv', rows: toCsv }}
    >
      {(stages) => <FunnelBars label="Conversion funnel" steps={stages} />}
    </WidgetCard>
  )
}
