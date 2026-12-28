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

export const kpis: MarketingKpi[] = [
  { id: 'spend', label: 'Ad spend', value: 18_640, format: 'currency', delta: 0.052 },
  { id: 'clicks', label: 'Clicks', value: 92_310, format: 'number', delta: 0.118 },
  { id: 'conversions', label: 'Conversions', value: 3_184, format: 'number', delta: 0.074 },
  {
    id: 'costPerAcquisition',
    label: 'Cost per acquisition',
    value: 5.85,
    format: 'currency',
    delta: -0.036,
    improvesWhen: 'down',
  },
]

const MONTH_LENGTHS = [
  ['Apr', 30],
  ['May', 31],
  ['Jun', 30],
] as const

/** "Apr 1" … "Jun 30": the 91 days the reports cover. */
const DAYS = MONTH_LENGTHS.flatMap(([month, length]) =>
  Array.from({ length }, (_, day) => `${month} ${day + 1}`),
)

/** Deterministic daily revenue: a slow rise with a weekly rhythm. */
function dailyRevenue(day: number): number {
  return Math.round(1650 + day * 14 + Math.sin(day * 0.9) * 260 + (day % 7 === 5 ? -310 : 0))
}

function dailySpend(day: number): number {
  return Math.round(540 + day * 3 + Math.cos(day * 0.7) * 70)
}

function buildReport(
  period: CampaignPeriod,
  days: number,
  bucket: number,
  delta: number,
): CampaignReport {
  const start = DAYS.length - days
  const points = Array.from({ length: Math.floor(days / bucket) }, (_, index) => {
    const first = start + index * bucket
    let revenue = 0
    let spend = 0
    for (let day = first; day < first + bucket; day += 1) {
      revenue += dailyRevenue(day)
      spend += dailySpend(day)
    }
    return { label: DAYS[first] ?? '', revenue, spend }
  })
  return { period, delta, points, revenue: points.reduce((sum, point) => sum + point.revenue, 0) }
}

export const campaignReports: Record<CampaignPeriod, CampaignReport> = {
  '7d': buildReport('7d', 7, 1, 0.043),
  '30d': buildReport('30d', 30, 2, 0.091),
  '90d': buildReport('90d', 91, 7, 0.167),
}

export const campaignVisitors: CampaignVisitors[] = [
  { label: 'Mon', visitors: 4_820 },
  { label: 'Tue', visitors: 5_360 },
  { label: 'Wed', visitors: 5_910 },
  { label: 'Thu', visitors: 6_240 },
  { label: 'Fri', visitors: 5_480 },
  { label: 'Sat', visitors: 3_150 },
  { label: 'Sun', visitors: 2_870 },
]

export const audience: AudienceInsights = {
  reach: 412_600,
  ageGroups: [
    { id: '18-24', label: '18–24', share: 0.14 },
    { id: '25-34', label: '25–34', share: 0.36 },
    { id: '35-44', label: '35–44', share: 0.27 },
    { id: '45-54', label: '45–54', share: 0.15 },
    { id: '55-plus', label: '55 and over', share: 0.08 },
  ],
}

export const funnel: FunnelStage[] = [
  { id: 'impressions', label: 'Impressions', value: 1_284_000 },
  { id: 'clicks', label: 'Clicks', value: 92_310 },
  { id: 'visits', label: 'Landing page visits', value: 71_450 },
  { id: 'signups', label: 'Sign-ups', value: 8_920 },
  { id: 'purchases', label: 'Purchases', value: 3_184 },
]

export const channels: ChannelPerformance[] = [
  {
    id: 'search',
    channel: 'Search ads',
    spend: 6_420,
    clicks: 31_840,
    conversionRate: 0.042,
    revenue: 28_610,
  },
  {
    id: 'social',
    channel: 'Social ads',
    spend: 4_980,
    clicks: 27_310,
    conversionRate: 0.027,
    revenue: 15_240,
  },
  {
    id: 'email',
    channel: 'Email',
    spend: 820,
    clicks: 12_460,
    conversionRate: 0.061,
    revenue: 14_980,
  },
  {
    id: 'display',
    channel: 'Display',
    spend: 3_150,
    clicks: 11_920,
    conversionRate: 0.014,
    revenue: 5_870,
  },
  {
    id: 'affiliates',
    channel: 'Affiliates',
    spend: 2_240,
    clicks: 6_130,
    conversionRate: 0.038,
    revenue: 9_420,
  },
  {
    id: 'video',
    channel: 'Video',
    spend: 1_030,
    clicks: 2_650,
    conversionRate: 0.019,
    revenue: 1_760,
  },
]

export const activity: MarketingActivity[] = [
  {
    id: 'a1',
    kind: 'launch',
    actor: 'Irene Vasquez',
    summary: 'launched the “Summer onboarding” campaign.',
    at: '2026-06-30T14:20:00Z',
  },
  {
    id: 'a2',
    kind: 'updated',
    actor: 'Tomas Lindqvist',
    summary: 'raised the Search ads daily budget to $260.',
    at: '2026-06-30T11:05:00Z',
  },
  {
    id: 'a3',
    kind: 'alert',
    actor: 'Budget monitor',
    summary: 'flagged Display at 92% of its monthly budget.',
    at: '2026-06-29T18:40:00Z',
  },
  {
    id: 'a4',
    kind: 'message',
    actor: 'Priya Raman',
    summary: 'commented on the newsletter draft for July.',
    at: '2026-06-29T09:15:00Z',
  },
  {
    id: 'a5',
    kind: 'created',
    actor: 'Daniel Okafor',
    summary: 'added 3 ad variants to “Trial reminder”.',
    at: '2026-06-28T16:30:00Z',
  },
  {
    id: 'a6',
    kind: 'payment',
    actor: 'Billing',
    summary: 'paid the June invoice for Social ads.',
    at: '2026-06-28T08:00:00Z',
  },
  {
    id: 'a7',
    kind: 'member',
    actor: 'Mei Tanaka',
    summary: 'joined the workspace as an analyst.',
    at: '2026-06-27T13:45:00Z',
  },
]
