import { respond, type RequestOptions } from '../request'
import * as data from './data'
import type {
  AudienceInsights,
  CampaignPeriod,
  CampaignReport,
  CampaignVisitors,
  ChannelPerformance,
  FunnelStage,
  MarketingActivity,
  MarketingKpi,
} from './types'

export * from './types'

export function getMarketingKpis(options: RequestOptions = {}): Promise<MarketingKpi[]> {
  return respond('key figures', 700, options, data.kpis, [])
}

export function getCampaignReport(
  period: CampaignPeriod,
  options: RequestOptions = {},
): Promise<CampaignReport> {
  return respond('campaign report', 1000, options, data.campaignReports[period], {
    period,
    revenue: 0,
    delta: 0,
    points: [],
  })
}

export function getCampaignVisitors(options: RequestOptions = {}): Promise<CampaignVisitors[]> {
  return respond('campaign visitors', 900, options, data.campaignVisitors, [])
}

export function getAudienceInsights(
  options: RequestOptions = {},
): Promise<AudienceInsights | null> {
  return respond<AudienceInsights | null>('audience insights', 850, options, data.audience, null)
}

export function getConversionFunnel(options: RequestOptions = {}): Promise<FunnelStage[]> {
  return respond('conversion funnel', 950, options, data.funnel, [])
}

export function getChannelPerformance(options: RequestOptions = {}): Promise<ChannelPerformance[]> {
  return respond('channel performance', 1100, options, data.channels, [])
}

export function getMarketingActivity(options: RequestOptions = {}): Promise<MarketingActivity[]> {
  return respond('recent activities', 1050, options, data.activity, [])
}
