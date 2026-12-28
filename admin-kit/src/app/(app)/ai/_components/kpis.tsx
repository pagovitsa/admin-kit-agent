'use client'

import { useQuery } from '@tanstack/react-query'
import { Bot, CircleCheck, Coins, Gauge, Wallet } from 'lucide-react'

import { KpiGrid, type KpiPresentation } from '@/components/widgets/kpi-grid'
import type { AiKpiId, Simulation } from '@/services/ai'
import { aiKpisQueryOptions } from '@/services/ai/queries'

const presentation: Record<AiKpiId, KpiPresentation> = {
  agents: { icon: Bot, accent: 'blue' },
  tokens: { icon: Coins, accent: 'purple' },
  latency: { icon: Gauge, accent: 'orange' },
  successRate: { icon: CircleCheck, accent: 'green' },
  spend: { icon: Wallet, accent: 'blue' },
}

/** Agents, tokens, latency, success rate and spend this month. */
export function AiKpis({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(aiKpisQueryOptions({ simulate }))
  return (
    <KpiGrid
      query={query}
      presentation={presentation}
      columns={5}
      summary="Agents, tokens, latency, success rate and spend"
    />
  )
}
