import { respond, type RequestOptions } from '../request'
import * as data from './data'
import type {
  Agent,
  AiActivity,
  AiKpi,
  ProviderDistribution,
  UsageEntry,
  UsagePeriod,
  WeeklyActivityPoint,
} from './types'

export * from './types'

export function getAiKpis(options: RequestOptions = {}): Promise<AiKpi[]> {
  return respond('key figures', 700, options, data.kpis, [])
}

export function getProviderDistribution(
  period: UsagePeriod,
  options: RequestOptions = {},
): Promise<ProviderDistribution> {
  return respond('provider distribution', 850, options, data.providers[period], {
    period,
    providers: [],
  })
}

export function getWeeklyActivity(options: RequestOptions = {}): Promise<WeeklyActivityPoint[]> {
  return respond('weekly activity', 1000, options, data.weeklyActivity, [])
}

export function getTopUsage(options: RequestOptions = {}): Promise<UsageEntry[]> {
  return respond('top usage', 900, options, data.usage, [])
}

export function getAgents(options: RequestOptions = {}): Promise<Agent[]> {
  return respond('agents', 950, options, data.agents, [])
}

export function getAiActivity(options: RequestOptions = {}): Promise<AiActivity[]> {
  return respond('recent activities', 1050, options, data.activity, [])
}
