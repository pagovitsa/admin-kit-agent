'use client'

import { useQuery } from '@tanstack/react-query'
import { Layers } from 'lucide-react'

import type { CsvRows } from '@/components/widgets/download-csv'
import { DonutBreakdown, DonutBreakdownSkeleton } from '@/components/widgets/donut-breakdown'
import { WidgetCard } from '@/components/widgets/widget-card'
import type { PlanShare, Simulation } from '@/services/saas'
import { planMixQueryOptions } from '@/services/saas/queries'

const emptyContent = {
  icon: <Layers strokeWidth={1.5} />,
  title: 'No paying customers yet',
  description: 'The split between plans appears once the first customer subscribes.',
}

function hasNoPlans(plans: PlanShare[]): boolean {
  return plans.length === 0
}

function toCsv(plans: PlanShare[]): CsvRows {
  return [['Plan', 'Customers'], ...plans.map((plan) => [plan.label, plan.value])]
}

/** Paying customers by plan. */
export function PlanMix({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(planMixQueryOptions({ simulate }))

  return (
    <WidgetCard
      title="Plan mix"
      query={query}
      isEmpty={hasNoPlans}
      skeleton={<DonutBreakdownSkeleton />}
      empty={emptyContent}
      csv={{ filename: 'plan-mix.csv', rows: toCsv }}
    >
      {(plans) => <DonutBreakdown slices={plans} totalLabel="Customers" />}
    </WidgetCard>
  )
}
