import type { Metric, ShareSlice } from '../widget-types'

export type { RequestOptions, Simulation } from '../request'

/** Widgets of the analytics dashboard. Also the values accepted by `?fail=` and `?empty=`. */
export const ANALYTICS_WIDGETS = [
  'kpis',
  'visitors',
  'devices',
  'countries',
  'content',
  'channels',
] as const

export type AnalyticsWidget = (typeof ANALYTICS_WIDGETS)[number]

export type AnalyticsKpiId = 'visitors' | 'pageViews' | 'bounceRate' | 'visitTime'

export type AnalyticsKpi = Metric<AnalyticsKpiId>

export interface VisitorsPoint {
  /** Day, e.g. "Jun 3". */
  label: string
  /** First-time visitors that day. */
  newVisitors: number
  returning: number
}

export type DeviceShare = ShareSlice

export interface CountryVisitors {
  id: string
  /** ISO 3166-1 alpha-2. */
  code: string
  name: string
  visitors: number
  /** Share of all visitors, as a fraction. */
  share: number
}

export interface ContentPage {
  id: string
  path: string
  title: string
  views: number
  delta: number
}

export interface ChannelTraffic {
  id: string
  channel: string
  visitors: number
  /** Fraction. */
  bounceRate: number
  avgVisitSeconds: number
  /** Fraction of visits that reached a goal. */
  conversionRate: number
}
