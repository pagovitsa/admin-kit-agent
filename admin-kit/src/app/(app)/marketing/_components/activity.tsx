'use client'

import { useQuery } from '@tanstack/react-query'

import { ActivityCard } from '@/components/widgets/activity-feed'
import type { Simulation } from '@/services/marketing'
import { marketingActivityQueryOptions } from '@/services/marketing/queries'

/** What the marketing team and its automations did most recently. */
export function MarketingActivity({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(marketingActivityQueryOptions({ simulate }))
  return <ActivityCard query={query} filename="marketing-activity.csv" />
}
