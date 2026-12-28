import type { ActivityEvent, Metric, ShareSlice } from '../widget-types'

export type { RequestOptions, Simulation } from '../request'

/** Widgets of the CRM dashboard. Also the values accepted by `?fail=` and `?empty=`. */
export const CRM_WIDGETS = ['kpis', 'growth', 'sources', 'reps', 'agenda', 'activity'] as const

export type CrmWidget = (typeof CRM_WIDGETS)[number]

export type CrmKpiId = 'revenue' | 'leads' | 'deals' | 'customers'

export type CrmKpi = Metric<CrmKpiId>

export const LEAD_PERIODS = ['6m', '12m'] as const

export type LeadPeriod = (typeof LEAD_PERIODS)[number]

export interface LeadPoint {
  /** Month, e.g. "Jan". */
  label: string
  leads: number
  /** Leads that became customers. */
  converted: number
}

export interface LeadReport {
  period: LeadPeriod
  leads: number
  leadsDelta: number
  /** Converted leads divided by leads, as a fraction. */
  conversionRate: number
  conversionDelta: number
  points: LeadPoint[]
}

export interface SalesRep {
  id: string
  name: string
  region: string
  dealsClosed: number
  revenue: number
  /** Share of the quarterly quota reached, as a fraction; can pass 1. */
  quotaAttainment: number
}

export type AgendaKind = 'meeting' | 'call' | 'task'

export interface AgendaItem {
  id: string
  kind: AgendaKind
  title: string
  /** Who it is with or about. */
  contact: string
  /** ISO 8601, UTC. */
  startsAt: string
  endsAt: string
}

export type LeadSource = ShareSlice

export type CrmActivity = ActivityEvent
