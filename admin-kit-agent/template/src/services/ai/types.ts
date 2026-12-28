import type { ActivityEvent, Metric, ShareSlice } from '../widget-types'

export type { RequestOptions, Simulation } from '../request'

/** Widgets of the AI dashboard. Also the values accepted by `?fail=` and `?empty=`. */
export const AI_WIDGETS = ['kpis', 'weekly', 'providers', 'usage', 'agents', 'activity'] as const

export type AiWidget = (typeof AI_WIDGETS)[number]

export type AiKpiId = 'agents' | 'tokens' | 'latency' | 'successRate' | 'spend'

export type AiKpi = Metric<AiKpiId>

export const USAGE_PERIODS = ['monthly', 'yearly'] as const

export type UsagePeriod = (typeof USAGE_PERIODS)[number]

export interface ProviderDistribution {
  period: UsagePeriod
  /** Tokens processed per model provider. Provider names are placeholders. */
  providers: ShareSlice[]
}

export interface WeeklyActivityPoint {
  /** Weekday, e.g. "Mon". */
  label: string
  completed: number
  failed: number
}

export interface UsageEntry {
  id: string
  /** Workflow that consumed the tokens. */
  name: string
  tokens: number
  requests: number
  /** Share of all tokens, as a fraction. */
  share: number
}

export type AgentStatus = 'active' | 'idle' | 'paused' | 'failing'

export interface Agent {
  id: string
  name: string
  purpose: string
  status: AgentStatus
  /** Runs in the last 24 hours. */
  runs: number
}

export type AiActivity = ActivityEvent
