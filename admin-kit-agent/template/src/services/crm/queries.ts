import { keepPreviousData, queryOptions } from '@tanstack/react-query'

import { retryPolicy, scope, type RequestOptions } from '../request'
import {
  getAgenda,
  getCrmActivity,
  getCrmKpis,
  getLeadReport,
  getLeadSources,
  getSalesReps,
  type LeadPeriod,
} from './index'

/** Query keys for the CRM dashboard. Invalidate everything with `crmKeys.all`. */
export const crmKeys = {
  all: ['crm'] as const,
  kpis: (options: RequestOptions = {}) => [...crmKeys.all, 'kpis', scope(options)] as const,
  growth: (period: LeadPeriod, options: RequestOptions = {}) =>
    [...crmKeys.all, 'growth', period, scope(options)] as const,
  sources: (options: RequestOptions = {}) => [...crmKeys.all, 'sources', scope(options)] as const,
  reps: (options: RequestOptions = {}) => [...crmKeys.all, 'reps', scope(options)] as const,
  agenda: (options: RequestOptions = {}) => [...crmKeys.all, 'agenda', scope(options)] as const,
  activity: (options: RequestOptions = {}) => [...crmKeys.all, 'activity', scope(options)] as const,
}

export function crmKpisQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: crmKeys.kpis(options),
    queryFn: () => getCrmKpis(options),
    ...retryPolicy(options),
  })
}

/** Keeps the previous period on screen while the next one loads, so the chart does not collapse. */
export function leadReportQueryOptions(period: LeadPeriod, options: RequestOptions = {}) {
  return queryOptions({
    queryKey: crmKeys.growth(period, options),
    queryFn: () => getLeadReport(period, options),
    placeholderData: keepPreviousData,
    ...retryPolicy(options),
  })
}

export function leadSourcesQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: crmKeys.sources(options),
    queryFn: () => getLeadSources(options),
    ...retryPolicy(options),
  })
}

export function salesRepsQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: crmKeys.reps(options),
    queryFn: () => getSalesReps(options),
    ...retryPolicy(options),
  })
}

export function agendaQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: crmKeys.agenda(options),
    queryFn: () => getAgenda(options),
    ...retryPolicy(options),
  })
}

export function crmActivityQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: crmKeys.activity(options),
    queryFn: () => getCrmActivity(options),
    ...retryPolicy(options),
  })
}
