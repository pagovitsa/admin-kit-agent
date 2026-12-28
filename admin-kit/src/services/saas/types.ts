import type { ActivityEvent, Metric, ShareSlice } from '../widget-types'

export type { RequestOptions, Simulation } from '../request'

/** Widgets of the SaaS dashboard. Also the values accepted by `?fail=` and `?empty=`. */
export const SAAS_WIDGETS = ['kpis', 'growth', 'plans', 'signups', 'activity'] as const

export type SaasWidget = (typeof SAAS_WIDGETS)[number]

export type SaasKpiId = 'mrr' | 'customers' | 'growth' | 'churn' | 'trials'

export type SaasKpi = Metric<SaasKpiId>

export const GROWTH_PERIODS = ['monthly', 'yearly'] as const

export type GrowthPeriod = (typeof GROWTH_PERIODS)[number]

export interface GrowthPoint {
  /** Month ("Jan") or year ("2026"). */
  label: string
  /** Customers who started paying. */
  added: number
  /** Customers who cancelled. */
  churned: number
}

export interface CustomerGrowth {
  period: GrowthPeriod
  /** Added minus churned over the whole period. */
  netNew: number
  delta: number
  points: GrowthPoint[]
}

export type Plan = 'starter' | 'team' | 'business' | 'enterprise'

export interface SignUp {
  id: string
  name: string
  company: string
  plan: Plan
  /** ISO 8601, UTC. */
  at: string
}

export type PlanShare = ShareSlice

export type SaasActivity = ActivityEvent
