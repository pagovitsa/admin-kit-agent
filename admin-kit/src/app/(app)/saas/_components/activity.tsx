'use client'

import { useQuery } from '@tanstack/react-query'

import { ActivityCard } from '@/components/widgets/activity-feed'
import type { Simulation } from '@/services/saas'
import { saasActivityQueryOptions } from '@/services/saas/queries'

/** Upgrades, billing problems and other account events. */
export function SaasActivity({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(saasActivityQueryOptions({ simulate }))
  return <ActivityCard query={query} filename="saas-activity.csv" />
}
