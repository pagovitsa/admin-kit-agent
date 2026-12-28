import { keepPreviousData, queryOptions } from '@tanstack/react-query'

import { retryPolicy, scope, type RequestOptions } from '../request'
import {
  getAudienceInsights,
  getCampaignReport,
  getCampaignVisitors,
  getChannelPerformance,
  getConversionFunnel,
  getMarketingActivity,
  getMarketingKpis,
  type CampaignPeriod,
} from './index'

/** Query keys for the marketing dashboard. Invalidate everything with `marketingKeys.all`. */
export const marketingKeys = {
  all: ['marketing'] as const,
  kpis: (options: RequestOptions = {}) => [...marketingKeys.all, 'kpis', scope(options)] as const,
  campaign: (period: CampaignPeriod, options: RequestOptions = {}) =>
    [...marketingKeys.all, 'campaign', period, scope(options)] as const,
  visitors: (options: RequestOptions = {}) =>
    [...marketingKeys.all, 'visitors', scope(options)] as const,
  audience: (options: RequestOptions = {}) =>
    [...marketingKeys.all, 'audience', scope(options)] as const,
  funnel: (options: RequestOptions = {}) =>
    [...marketingKeys.all, 'funnel', scope(options)] as const,
  channels: (options: RequestOptions = {}) =>
    [...marketingKeys.all, 'channels', scope(options)] as const,
  activity: (options: RequestOptions = {}) =>
    [...marketingKeys.all, 'activity', scope(options)] as const,
}

export function marketingKpisQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: marketingKeys.kpis(options),
    queryFn: () => getMarketingKpis(options),
    ...retryPolicy(options),
  })
}

/** Keeps the previous period on screen while the next one loads, so the chart does not collapse. */
export function campaignQueryOptions(period: CampaignPeriod, options: RequestOptions = {}) {
  return queryOptions({
    queryKey: marketingKeys.campaign(period, options),
    queryFn: () => getCampaignReport(period, options),
    placeholderData: keepPreviousData,
    ...retryPolicy(options),
  })
}

export function campaignVisitorsQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: marketingKeys.visitors(options),
    queryFn: () => getCampaignVisitors(options),
    ...retryPolicy(options),
  })
}

export function audienceQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: marketingKeys.audience(options),
    queryFn: () => getAudienceInsights(options),
    ...retryPolicy(options),
  })
}

export function funnelQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: marketingKeys.funnel(options),
    queryFn: () => getConversionFunnel(options),
    ...retryPolicy(options),
  })
}

export function channelPerformanceQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: marketingKeys.channels(options),
    queryFn: () => getChannelPerformance(options),
    ...retryPolicy(options),
  })
}

export function marketingActivityQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: marketingKeys.activity(options),
    queryFn: () => getMarketingActivity(options),
    ...retryPolicy(options),
  })
}
