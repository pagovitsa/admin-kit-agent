'use client'

import { useQuery } from '@tanstack/react-query'

import { ActivityCard } from '@/components/widgets/activity-feed'
import type { Simulation } from '@/services/ai'
import { aiActivityQueryOptions } from '@/services/ai/queries'

/** Deployments, failures and configuration changes across the agents. */
export function AiActivity({ simulate, className }: { simulate?: Simulation; className?: string }) {
  const query = useQuery(aiActivityQueryOptions({ simulate }))
  return <ActivityCard query={query} filename="ai-activity.csv" className={className} />
}
