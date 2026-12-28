import { respond, type RequestOptions } from '../request'
import * as data from './data'
import type {
  AnalyticsKpi,
  ChannelTraffic,
  ContentPage,
  CountryVisitors,
  DeviceShare,
  VisitorsPoint,
} from './types'

export * from './types'

export function getAnalyticsKpis(options: RequestOptions = {}): Promise<AnalyticsKpi[]> {
  return respond('key figures', 700, options, data.kpis, [])
}

export function getVisitors(options: RequestOptions = {}): Promise<VisitorsPoint[]> {
  return respond('visitors report', 1000, options, data.visitors, [])
}

export function getDevices(options: RequestOptions = {}): Promise<DeviceShare[]> {
  return respond('device breakdown', 850, options, data.devices, [])
}

export function getTopCountries(options: RequestOptions = {}): Promise<CountryVisitors[]> {
  return respond('top countries', 900, options, data.countries, [])
}

export function getTopContent(options: RequestOptions = {}): Promise<ContentPage[]> {
  return respond('top content', 950, options, data.content, [])
}

export function getTopChannels(options: RequestOptions = {}): Promise<ChannelTraffic[]> {
  return respond('top channels', 1100, options, data.channels, [])
}
