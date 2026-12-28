'use client'

import { useQuery } from '@tanstack/react-query'
import { BadgeDollarSign, MousePointerClick, Target, Wallet } from 'lucide-react'

import { KpiGrid, type KpiPresentation } from '@/components/widgets/kpi-grid'
import type { MarketingKpiId, Simulation } from '@/services/marketing'
import { marketingKpisQueryOptions } from '@/services/marketing/queries'

const presentation: Record<MarketingKpiId, KpiPresentation> = {
  spend: { icon: Wallet, accent: 'blue' },
  clicks: { icon: MousePointerClick, accent: 'green' },
  conversions: { icon: Target, accent: 'orange' },
  costPerAcquisition: { icon: BadgeDollarSign, accent: 'purple' },
}

/** Spend, clicks, conversions and cost per acquisition this month. */
export function MarketingKpis({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(marketingKpisQueryOptions({ simulate }))
  return (
    <KpiGrid
      query={query}
      presentation={presentation}
      columns={4}
      summary="Spend, clicks, conversions and cost per acquisition"
    />
  )
}
