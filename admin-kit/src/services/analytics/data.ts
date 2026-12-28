import type {
  AnalyticsKpi,
  ChannelTraffic,
  ContentPage,
  CountryVisitors,
  DeviceShare,
  VisitorsPoint,
} from './types'

export const kpis: AnalyticsKpi[] = [
  { id: 'visitors', label: 'Unique visitors', value: 48_920, format: 'number', delta: 0.064 },
  { id: 'pageViews', label: 'Page views', value: 186_400, format: 'number', delta: 0.038 },
  {
    id: 'bounceRate',
    label: 'Bounce rate',
    value: 0.3642,
    format: 'percent',
    delta: -0.021,
    improvesWhen: 'down',
  },
  { id: 'visitTime', label: 'Average visit time', value: 194, format: 'duration', delta: 0.047 },
]

const NEW_VISITORS = [
  1980, 2140, 2060, 2310, 2480, 1720, 1650, 2220, 2390, 2530, 2470, 2710, 1890, 1810,
]
const RETURNING = [1120, 1180, 1240, 1210, 1330, 980, 940, 1260, 1310, 1420, 1390, 1480, 1060, 1010]

export const visitors: VisitorsPoint[] = NEW_VISITORS.map((newVisitors, index) => ({
  label: `Jun ${index + 1}`,
  newVisitors,
  returning: RETURNING[index] ?? 0,
}))

export const devices: DeviceShare[] = [
  { id: 'desktop', label: 'Desktop', value: 26_410 },
  { id: 'mobile', label: 'Mobile', value: 18_590 },
  { id: 'tablet', label: 'Tablet', value: 2_940 },
  { id: 'other', label: 'Other', value: 980 },
]

export const countries: CountryVisitors[] = [
  { id: 'us', code: 'US', name: 'United States', visitors: 15_640, share: 0.32 },
  { id: 'de', code: 'DE', name: 'Germany', visitors: 7_330, share: 0.15 },
  { id: 'gb', code: 'GB', name: 'United Kingdom', visitors: 5_870, share: 0.12 },
  { id: 'gr', code: 'GR', name: 'Greece', visitors: 4_410, share: 0.09 },
  { id: 'br', code: 'BR', name: 'Brazil', visitors: 3_420, share: 0.07 },
]

export const content: ContentPage[] = [
  { id: 'pricing', path: '/pricing', title: 'Plans and pricing', views: 31_280, delta: 0.082 },
  {
    id: 'guide',
    path: '/guides/getting-started',
    title: 'Getting started guide',
    views: 24_910,
    delta: 0.124,
  },
  { id: 'changelog', path: '/changelog', title: 'Changelog', views: 17_460, delta: -0.031 },
  {
    id: 'templates',
    path: '/templates/dashboards',
    title: 'Dashboard templates',
    views: 12_750,
    delta: 0.056,
  },
  {
    id: 'blog',
    path: '/blog/measuring-what-matters',
    title: 'Measuring what matters',
    views: 9_380,
    delta: 0.019,
  },
]

export const channels: ChannelTraffic[] = [
  {
    id: 'search',
    channel: 'Organic search',
    visitors: 19_840,
    bounceRate: 0.318,
    avgVisitSeconds: 221,
    conversionRate: 0.041,
  },
  {
    id: 'direct',
    channel: 'Direct',
    visitors: 11_260,
    bounceRate: 0.342,
    avgVisitSeconds: 208,
    conversionRate: 0.052,
  },
  {
    id: 'referral',
    channel: 'Referral',
    visitors: 7_150,
    bounceRate: 0.371,
    avgVisitSeconds: 187,
    conversionRate: 0.036,
  },
  {
    id: 'social',
    channel: 'Social',
    visitors: 5_930,
    bounceRate: 0.462,
    avgVisitSeconds: 132,
    conversionRate: 0.018,
  },
  {
    id: 'email',
    channel: 'Email',
    visitors: 3_480,
    bounceRate: 0.287,
    avgVisitSeconds: 246,
    conversionRate: 0.067,
  },
  {
    id: 'paid',
    channel: 'Paid search',
    visitors: 1_260,
    bounceRate: 0.418,
    avgVisitSeconds: 154,
    conversionRate: 0.029,
  },
]
