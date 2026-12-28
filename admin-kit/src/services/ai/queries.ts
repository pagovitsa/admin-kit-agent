import { keepPreviousData, queryOptions } from '@tanstack/react-query'

import { retryPolicy, scope, type RequestOptions } from '../request'
import {
  getAgents,
  getAiActivity,
  getAiKpis,
  getProviderDistribution,
  getTopUsage,
  getWeeklyActivity,
  type UsagePeriod,
} from './index'

/** Query keys for the AI dashboard. Invalidate everything with `aiKeys.all`. */
export const aiKeys = {
  all: ['ai'] as const,
  kpis: (options: RequestOptions = {}) => [...aiKeys.all, 'kpis', scope(options)] as const,
  providers: (period: UsagePeriod, options: RequestOptions = {}) =>
    [...aiKeys.all, 'providers', period, scope(options)] as const,
  weekly: (options: RequestOptions = {}) => [...aiKeys.all, 'weekly', scope(options)] as const,
  usage: (options: RequestOptions = {}) => [...aiKeys.all, 'usage', scope(options)] as const,
  agents: (options: RequestOptions = {}) => [...aiKeys.all, 'agents', scope(options)] as const,
  activity: (options: RequestOptions = {}) => [...aiKeys.all, 'activity', scope(options)] as const,
}

export function aiKpisQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: aiKeys.kpis(options),
    queryFn: () => getAiKpis(options),
    ...retryPolicy(options),
  })
}

/** Keeps the previous period on screen while the next one loads, so the donut does not collapse. */
export function providersQueryOptions(period: UsagePeriod, options: RequestOptions = {}) {
  return queryOptions({
    queryKey: aiKeys.providers(period, options),
    queryFn: () => getProviderDistribution(period, options),
    placeholderData: keepPreviousData,
    ...retryPolicy(options),
  })
}

export function weeklyActivityQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: aiKeys.weekly(options),
    queryFn: () => getWeeklyActivity(options),
    ...retryPolicy(options),
  })
}

export function topUsageQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: aiKeys.usage(options),
    queryFn: () => getTopUsage(options),
    ...retryPolicy(options),
  })
}

export function agentsQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: aiKeys.agents(options),
    queryFn: () => getAgents(options),
    ...retryPolicy(options),
  })
}

export function aiActivityQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: aiKeys.activity(options),
    queryFn: () => getAiActivity(options),
    ...retryPolicy(options),
  })
}
