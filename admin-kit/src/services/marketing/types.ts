import type { ActivityEvent, Metric } from '../widget-types'

export type { RequestOptions, Simulation } from '../request'

/** Widgets of the marketing dashboard. Also the values accepted by `?fail=` and `?empty=`. */
export const MARKETING_WIDGETS = [
  'kpis',
  'campaign',
  'visitors',
  'audience',
  'funnel',
  'channels',
  'activity',
] as const

export type MarketingWidget = (typeof MARKETING_WIDGETS)[number]

export type MarketingKpiId = 'spend' | 'clicks' | 'conversions' | 'costPerAcquisition'

export type MarketingKpi = Metric<MarketingKpiId>

export const CAMPAIGN_PERIODS = ['7d', '30d', '90d'] as const

export type CampaignPeriod = (typeof CAMPAIGN_PERIODS)[number]

export interface CampaignPoint {
  /** Day or week start, e.g. "Jun 3". */
  label: string
  revenue: number
  spend: number
}

export interface CampaignReport {
  period: CampaignPeriod
  /** Revenue attributed to campaigns in the period. */
  revenue: number
  /** Change against the previous period of the same length, as a fraction. */
  delta: number
  points: CampaignPoint[]
}

export interface CampaignVisitors {
  /** Weekday, e.g. "Mon". */
  label: string
  visitors: number
}

export interface AudienceSegment {
  id: string
  label: string
  /** Share of the reached audience, as a fraction. */
  share: number
}

export interface AudienceInsights {
  reach: number
  ageGroups: AudienceSegment[]
}

export interface FunnelStage {
  id: string
  label: string
  value: number
}

export interface ChannelPerformance {
  id: string
  channel: string
  spend: number
  clicks: number
  /** Fraction of clicks that converted. */
  conversionRate: number
  revenue: number
}

export type MarketingActivity = ActivityEvent
