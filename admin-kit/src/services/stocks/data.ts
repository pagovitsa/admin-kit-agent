import type {
  MarketRow,
  NewsItem,
  PerformancePoint,
  PerformanceRange,
  PortfolioPerformance,
  Quote,
  StockTransaction,
  Watchlist,
} from './types'

function buildPerformance(
  range: PerformanceRange,
  labels: string[],
  values: number[],
): PortfolioPerformance {
  const points: PerformancePoint[] = labels.map((label, index) => ({
    label,
    value: values[index] ?? 0,
  }))
  const first = values[0] ?? 0
  const last = values[values.length - 1] ?? 0
  return { range, value: last, change: first > 0 ? (last - first) / first : 0, points }
}

export const performance: Record<PerformanceRange, PortfolioPerformance> = {
  '1w': buildPerformance(
    '1w',
    ['Jun 24', 'Jun 25', 'Jun 26', 'Jun 27', 'Jun 28', 'Jun 29', 'Jun 30'],
    [126_480, 127_150, 126_020, 127_940, 128_610, 128_230, 129_340],
  ),
  '1m': buildPerformance(
    '1m',
    ['Jun 2', 'Jun 6', 'Jun 10', 'Jun 14', 'Jun 18', 'Jun 22', 'Jun 26', 'Jun 30'],
    [121_900, 123_240, 122_310, 124_860, 126_120, 125_470, 126_020, 129_340],
  ),
  '3m': buildPerformance(
    '3m',
    ['Apr 7', 'Apr 21', 'May 5', 'May 19', 'Jun 2', 'Jun 16', 'Jun 30'],
    [114_300, 117_820, 116_050, 119_640, 121_900, 125_180, 129_340],
  ),
  '1y': buildPerformance(
    '1y',
    ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    [
      98_400, 101_250, 99_870, 104_310, 108_960, 107_240, 110_520, 113_180, 111_640, 117_820,
      121_900, 129_340,
    ],
  ),
  all: buildPerformance(
    'all',
    ['2021', '2022', '2023', '2024', '2025', '2026'],
    [42_000, 51_300, 48_750, 71_900, 96_200, 129_340],
  ),
}

const quotes: Quote[] = [
  {
    symbol: 'AURX',
    name: 'Aurelia Robotics',
    price: 184.32,
    change: 0.0214,
    history: [171, 174, 172, 178, 181, 179, 184],
  },
  {
    symbol: 'BWEN',
    name: 'Brightwater Energy',
    price: 62.18,
    change: -0.0132,
    history: [66, 65, 64, 65, 63, 63, 62],
  },
  {
    symbol: 'CHLG',
    name: 'Cobalt Harbor Logistics',
    price: 97.45,
    change: 0.0087,
    history: [93, 94, 96, 95, 96, 97, 97],
  },
  {
    symbol: 'DNBL',
    name: 'Dunmore Biolabs',
    price: 241.9,
    change: 0.0356,
    history: [222, 226, 224, 231, 235, 233, 242],
  },
  {
    symbol: 'EMPF',
    name: 'Ember Peak Foods',
    price: 38.74,
    change: -0.0241,
    history: [41, 41, 40, 40, 39, 40, 39],
  },
  {
    symbol: 'FJRD',
    name: 'Fjord Systems',
    price: 129.6,
    change: 0.0149,
    history: [124, 123, 126, 127, 126, 128, 130],
  },
  {
    symbol: 'GLSW',
    name: 'Glasswing Media',
    price: 54.05,
    change: -0.0068,
    history: [55, 56, 55, 54, 55, 54, 54],
  },
  {
    symbol: 'HLCG',
    name: 'Halcyon Grid',
    price: 312.48,
    change: 0.0421,
    history: [288, 291, 296, 294, 301, 300, 312],
  },
]

export const watchlist: Watchlist = {
  items: quotes.slice(0, 5),
  suggestions: quotes.slice(5),
}

export const market: MarketRow[] = [
  {
    symbol: 'AURX',
    name: 'Aurelia Robotics',
    quantity: 120,
    price: 184.32,
    volume: 8_420_000,
    change: 0.0214,
    marketCap: 48_600_000_000,
  },
  {
    symbol: 'BWEN',
    name: 'Brightwater Energy',
    quantity: 300,
    price: 62.18,
    volume: 5_130_000,
    change: -0.0132,
    marketCap: 17_900_000_000,
  },
  {
    symbol: 'CHLG',
    name: 'Cobalt Harbor Logistics',
    quantity: 85,
    price: 97.45,
    volume: 2_760_000,
    change: 0.0087,
    marketCap: 9_400_000_000,
  },
  {
    symbol: 'DNBL',
    name: 'Dunmore Biolabs',
    quantity: 40,
    price: 241.9,
    volume: 6_980_000,
    change: 0.0356,
    marketCap: 31_200_000_000,
  },
  {
    symbol: 'EMPF',
    name: 'Ember Peak Foods',
    quantity: 0,
    price: 38.74,
    volume: 3_340_000,
    change: -0.0241,
    marketCap: 6_100_000_000,
  },
  {
    symbol: 'FJRD',
    name: 'Fjord Systems',
    quantity: 150,
    price: 129.6,
    volume: 4_610_000,
    change: 0.0149,
    marketCap: 22_700_000_000,
  },
  {
    symbol: 'GLSW',
    name: 'Glasswing Media',
    quantity: 0,
    price: 54.05,
    volume: 1_920_000,
    change: -0.0068,
    marketCap: 4_300_000_000,
  },
  {
    symbol: 'HLCG',
    name: 'Halcyon Grid',
    quantity: 25,
    price: 312.48,
    volume: 9_870_000,
    change: 0.0421,
    marketCap: 64_800_000_000,
  },
  {
    symbol: 'IRLF',
    name: 'Ironleaf Materials',
    quantity: 0,
    price: 76.2,
    volume: 2_150_000,
    change: -0.0318,
    marketCap: 8_800_000_000,
  },
  {
    symbol: 'JNPC',
    name: 'Juniper Cloud',
    quantity: 60,
    price: 208.14,
    volume: 7_240_000,
    change: 0.0273,
    marketCap: 39_500_000_000,
  },
]

export const transactions: StockTransaction[] = [
  {
    id: 't1',
    symbol: 'HLCG',
    name: 'Halcyon Grid',
    side: 'buy',
    shares: 10,
    total: 3_124.8,
    at: '2026-06-30T14:42:00Z',
  },
  {
    id: 't2',
    symbol: 'BWEN',
    name: 'Brightwater Energy',
    side: 'sell',
    shares: 50,
    total: 3_109,
    at: '2026-06-30T10:15:00Z',
  },
  {
    id: 't3',
    symbol: 'AURX',
    name: 'Aurelia Robotics',
    side: 'buy',
    shares: 20,
    total: 3_686.4,
    at: '2026-06-29T15:30:00Z',
  },
  {
    id: 't4',
    symbol: 'JNPC',
    name: 'Juniper Cloud',
    side: 'buy',
    shares: 15,
    total: 3_122.1,
    at: '2026-06-27T13:05:00Z',
  },
  {
    id: 't5',
    symbol: 'EMPF',
    name: 'Ember Peak Foods',
    side: 'sell',
    shares: 200,
    total: 7_748,
    at: '2026-06-26T09:48:00Z',
  },
  {
    id: 't6',
    symbol: 'FJRD',
    name: 'Fjord Systems',
    side: 'buy',
    shares: 30,
    total: 3_888,
    at: '2026-06-24T16:20:00Z',
  },
]

export const news: NewsItem[] = [
  {
    id: 'n1',
    headline: 'Halcyon Grid raises full-year outlook after record storage orders',
    source: 'Ledger Daily',
    symbol: 'HLCG',
    at: '2026-06-30T12:10:00Z',
  },
  {
    id: 'n2',
    headline: 'Dunmore Biolabs reports positive results from its phase 2 trial',
    source: 'Market Brief',
    symbol: 'DNBL',
    at: '2026-06-30T08:25:00Z',
  },
  {
    id: 'n3',
    headline: 'Ember Peak Foods trims margin guidance as input costs climb',
    source: 'The Trading Desk',
    symbol: 'EMPF',
    at: '2026-06-29T16:40:00Z',
  },
  {
    id: 'n4',
    headline: 'Aurelia Robotics opens a second assembly plant ahead of schedule',
    source: 'Ledger Daily',
    symbol: 'AURX',
    at: '2026-06-29T09:00:00Z',
  },
  {
    id: 'n5',
    headline: 'Juniper Cloud signs a multi-year hosting deal with a logistics group',
    source: 'Market Brief',
    symbol: 'JNPC',
    at: '2026-06-28T14:15:00Z',
  },
]
