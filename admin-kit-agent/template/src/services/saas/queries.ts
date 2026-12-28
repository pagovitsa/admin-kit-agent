import { keepPreviousData, queryOptions } from '@tanstack/react-query'

import { retryPolicy, scope, type RequestOptions } from '../request'
import {
  getCustomerGrowth,
  getPlanMix,
  getRecentSignUps,
  getSaasActivity,
  getSaasKpis,
  type GrowthPeriod,
} from './index'

/** Query keys for the SaaS dashboard. Invalidate everything with `saasKeys.all`. */
export const saasKeys = {
  all: ['saas'] as const,
  kpis: (options: RequestOptions = {}) => [...saasKeys.all, 'kpis', scope(options)] as const,
  growth: (period: GrowthPeriod, options: RequestOptions = {}) =>
    [...saasKeys.all, 'growth', period, scope(options)] as const,
  plans: (options: RequestOptions = {}) => [...saasKeys.all, 'plans', scope(options)] as const,
  signUps: (options: RequestOptions = {}) => [...saasKeys.all, 'sign-ups', scope(options)] as const,
  activity: (options: RequestOptions = {}) =>
    [...saasKeys.all, 'activity', scope(options)] as const,
}

export function saasKpisQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: saasKeys.kpis(options),
    queryFn: () => getSaasKpis(options),
    ...retryPolicy(options),
  })
}

/** Keeps the previous period on screen while the next one loads, so the chart does not collapse. */
export function customerGrowthQueryOptions(period: GrowthPeriod, options: RequestOptions = {}) {
  return queryOptions({
    queryKey: saasKeys.growth(period, options),
    queryFn: () => getCustomerGrowth(period, options),
    placeholderData: keepPreviousData,
    ...retryPolicy(options),
  })
}

export function planMixQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: saasKeys.plans(options),
    queryFn: () => getPlanMix(options),
    ...retryPolicy(options),
  })
}

export function recentSignUpsQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: saasKeys.signUps(options),
    queryFn: () => getRecentSignUps(options),
    ...retryPolicy(options),
  })
}

export function saasActivityQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: saasKeys.activity(options),
    queryFn: () => getSaasActivity(options),
    ...retryPolicy(options),
  })
}
