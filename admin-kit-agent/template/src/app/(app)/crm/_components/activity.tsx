'use client'

import { useQuery } from '@tanstack/react-query'

import { ActivityCard } from '@/components/widgets/activity-feed'
import type { Simulation } from '@/services/crm'
import { crmActivityQueryOptions } from '@/services/crm/queries'

/** What the sales team did most recently, with "View all" for the full list. */
export function CrmActivity({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(crmActivityQueryOptions({ simulate }))
  return <ActivityCard query={query} filename="crm-activity.csv" />
}
