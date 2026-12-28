'use client'

import { useQuery } from '@tanstack/react-query'
import { CircleDollarSign, FlaskConical, TrendingUp, UserMinus, Users } from 'lucide-react'

import { KpiGrid, type KpiPresentation } from '@/components/widgets/kpi-grid'
import type { SaasKpiId, Simulation } from '@/services/saas'
import { saasKpisQueryOptions } from '@/services/saas/queries'

const presentation: Record<SaasKpiId, KpiPresentation> = {
  mrr: { icon: CircleDollarSign, accent: 'green' },
  customers: { icon: Users, accent: 'blue' },
  growth: { icon: TrendingUp, accent: 'purple' },
  churn: { icon: UserMinus, accent: 'orange' },
  trials: { icon: FlaskConical, accent: 'blue' },
}

/** MRR, customers, growth, churn and trials this month. */
export function SaasKpis({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(saasKpisQueryOptions({ simulate }))
  return (
    <KpiGrid
      query={query}
      presentation={presentation}
      columns={5}
      summary="MRR, customers, growth, churn and trials"
    />
  )
}
