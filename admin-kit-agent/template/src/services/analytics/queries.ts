import { queryOptions } from '@tanstack/react-query'

import { retryPolicy, scope, type RequestOptions } from '../request'
import {
  getAnalyticsKpis,
  getDevices,
  getTopChannels,
  getTopContent,
  getTopCountries,
  getVisitors,
} from './index'

/** Query keys for the analytics dashboard. Invalidate everything with `analyticsKeys.all`. */
export const analyticsKeys = {
  all: ['analytics'] as const,
  kpis: (options: RequestOptions = {}) => [...analyticsKeys.all, 'kpis', scope(options)] as const,
  visitors: (options: RequestOptions = {}) =>
    [...analyticsKeys.all, 'visitors', scope(options)] as const,
  devices: (options: RequestOptions = {}) =>
    [...analyticsKeys.all, 'devices', scope(options)] as const,
  countries: (options: RequestOptions = {}) =>
    [...analyticsKeys.all, 'countries', scope(options)] as const,
  content: (options: RequestOptions = {}) =>
    [...analyticsKeys.all, 'content', scope(options)] as const,
  channels: (options: RequestOptions = {}) =>
    [...analyticsKeys.all, 'channels', scope(options)] as const,
}

export function analyticsKpisQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: analyticsKeys.kpis(options),
    queryFn: () => getAnalyticsKpis(options),
    ...retryPolicy(options),
  })
}

export function visitorsQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: analyticsKeys.visitors(options),
    queryFn: () => getVisitors(options),
    ...retryPolicy(options),
  })
}

export function devicesQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: analyticsKeys.devices(options),
    queryFn: () => getDevices(options),
    ...retryPolicy(options),
  })
}

export function topCountriesQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: analyticsKeys.countries(options),
    queryFn: () => getTopCountries(options),
    ...retryPolicy(options),
  })
}

export function topContentQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: analyticsKeys.content(options),
    queryFn: () => getTopContent(options),
    ...retryPolicy(options),
  })
}

export function topChannelsQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: analyticsKeys.channels(options),
    queryFn: () => getTopChannels(options),
    ...retryPolicy(options),
  })
}
