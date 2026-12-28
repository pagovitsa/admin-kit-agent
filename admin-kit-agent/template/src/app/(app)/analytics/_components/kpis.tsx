'use client'

import { useQuery } from '@tanstack/react-query'
import { Eye, Timer, Undo2, Users } from 'lucide-react'

import { KpiGrid, type KpiPresentation } from '@/components/widgets/kpi-grid'
import type { AnalyticsKpiId, Simulation } from '@/services/analytics'
import { analyticsKpisQueryOptions } from '@/services/analytics/queries'

const presentation: Record<AnalyticsKpiId, KpiPresentation> = {
  visitors: { icon: Users, accent: 'blue' },
  pageViews: { icon: Eye, accent: 'green' },
  bounceRate: { icon: Undo2, accent: 'orange' },
  visitTime: { icon: Timer, accent: 'purple' },
}

/** Visitors, page views, bounce rate and visit time for the last 14 days. */
export function AnalyticsKpis({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(analyticsKpisQueryOptions({ simulate }))
  return (
    <KpiGrid
      query={query}
      presentation={presentation}
      columns={4}
      summary="Visitors, page views, bounce rate and visit time"
    />
  )
}
