'use client'

import { useQuery } from '@tanstack/react-query'
import { CircleDollarSign, Handshake, UserPlus, Users } from 'lucide-react'

import { KpiGrid, type KpiPresentation } from '@/components/widgets/kpi-grid'
import type { CrmKpiId, Simulation } from '@/services/crm'
import { crmKpisQueryOptions } from '@/services/crm/queries'

const presentation: Record<CrmKpiId, KpiPresentation> = {
  revenue: { icon: CircleDollarSign, accent: 'green' },
  leads: { icon: UserPlus, accent: 'blue' },
  deals: { icon: Handshake, accent: 'orange' },
  customers: { icon: Users, accent: 'purple' },
}

/** Revenue won, new leads, deals closed and active customers this quarter. */
export function CrmKpis({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(crmKpisQueryOptions({ simulate }))
  return (
    <KpiGrid
      query={query}
      presentation={presentation}
      columns={4}
      summary="Revenue, leads, deals and customers"
    />
  )
}
