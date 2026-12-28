import type {
  InventoryOverview,
  Kpi,
  RegionSales,
  SalesPeriod,
  SalesReport,
  TopProduct,
  TrafficSource,
  Transaction,
  TransactionStatus,
} from './types'

export const kpis: Kpi[] = [
  { id: 'revenue', label: 'Net revenue', value: 184_620.4, format: 'currency', delta: 0.064 },
  { id: 'orders', label: 'Orders', value: 3_482, format: 'number', delta: 0.031 },
  { id: 'customers', label: 'New customers', value: 1_126, format: 'number', delta: -0.018 },
  { id: 'conversion', label: 'Conversion rate', value: 0.0372, format: 'percent', delta: 0.004 },
]

export const salesReports: Record<SalesPeriod, SalesReport> = {
  monthly: {
    period: 'monthly',
    summaries: [
      { channel: 'store', label: 'Online store', total: 128_940, delta: 0.082 },
      { channel: 'marketplace', label: 'Marketplaces', total: 55_680, delta: -0.021 },
    ],
    points: [
      { label: 'Jan', store: 71_200, marketplace: 38_400 },
      { label: 'Feb', store: 68_900, marketplace: 41_150 },
      { label: 'Mar', store: 84_300, marketplace: 44_800 },
      { label: 'Apr', store: 92_750, marketplace: 43_200 },
      { label: 'May', store: 88_100, marketplace: 49_600 },
      { label: 'Jun', store: 101_400, marketplace: 52_300 },
      { label: 'Jul', store: 97_850, marketplace: 47_900 },
      { label: 'Aug', store: 109_200, marketplace: 51_750 },
      { label: 'Sep', store: 114_600, marketplace: 58_200 },
      { label: 'Oct', store: 108_300, marketplace: 60_450 },
      { label: 'Nov', store: 119_150, marketplace: 56_900 },
      { label: 'Dec', store: 128_940, marketplace: 55_680 },
    ],
  },
  yearly: {
    period: 'yearly',
    summaries: [
      { channel: 'store', label: 'Online store', total: 1_184_690, delta: 0.193 },
      { channel: 'marketplace', label: 'Marketplaces', total: 600_330, delta: 0.117 },
    ],
    points: [
      { label: '2021', store: 412_300, marketplace: 268_900 },
      { label: '2022', store: 566_800, marketplace: 341_200 },
      { label: '2023', store: 731_450, marketplace: 420_600 },
      { label: '2024', store: 858_900, marketplace: 478_150 },
      { label: '2025', store: 993_050, marketplace: 537_400 },
      { label: '2026', store: 1_184_690, marketplace: 600_330 },
    ],
  },
}

export const inventory: InventoryOverview = {
  inStockRate: 0.82,
  totalProducts: 1_450,
  inStock: 1_189,
  lowStock: 174,
  outOfStock: 87,
}

export const topProducts: TopProduct[] = [
  {
    id: 'p-01',
    name: 'Fjord Merino Throw',
    category: 'Home textiles',
    unitsSold: 412,
    revenue: 32_548,
    delta: 0.124,
  },
  {
    id: 'p-02',
    name: 'Kiln Stoneware Mug Set',
    category: 'Kitchen',
    unitsSold: 688,
    revenue: 26_144,
    delta: 0.068,
  },
  {
    id: 'p-03',
    name: 'Harbour Canvas Weekender',
    category: 'Bags',
    unitsSold: 173,
    revenue: 22_317,
    delta: -0.035,
  },
  {
    id: 'p-04',
    name: 'Solstice Linen Duvet Cover',
    category: 'Bedding',
    unitsSold: 141,
    revenue: 19_599,
    delta: 0.091,
  },
  {
    id: 'p-05',
    name: 'Tern Oak Desk Organiser',
    category: 'Office',
    unitsSold: 356,
    revenue: 14_952,
    delta: -0.012,
  },
]

export const trafficSources: TrafficSource[] = [
  { id: 'organic', label: 'Organic search', visits: 48_210 },
  { id: 'direct', label: 'Direct', visits: 31_640 },
  { id: 'email', label: 'Email campaigns', visits: 22_975 },
  { id: 'social', label: 'Social media', visits: 17_380 },
  { id: 'referral', label: 'Referrals', visits: 9_125 },
  { id: 'paid', label: 'Paid ads', visits: 6_480 },
]

export const regionSales: RegionSales[] = [
  { id: 'eu', region: 'Europe', revenue: 71_260, share: 0.386 },
  { id: 'na', region: 'North America', revenue: 52_430, share: 0.284 },
  { id: 'apac', region: 'Asia Pacific', revenue: 33_970, share: 0.184 },
  { id: 'latam', region: 'Latin America', revenue: 15_880, share: 0.086 },
  { id: 'mea', region: 'Middle East & Africa', revenue: 11_080, share: 0.06 },
]

const customers: ReadonlyArray<readonly [name: string, email: string]> = [
  ['Ilse Marchetti', 'ilse.marchetti@example.com'],
  ['Tobias Lindqvist', 'tobias.lindqvist@example.com'],
  ['Amara Okonjo', 'amara.okonjo@example.com'],
  ['Ravi Subramanian', 'ravi.subramanian@example.com'],
  ['Helena Vasquez-Montenegro', 'helena.vasquez-montenegro@example.com'],
  ['Kenji Morikawa', 'kenji.morikawa@example.com'],
  ['Saoirse Gallagher', 'saoirse.gallagher@example.com'],
  ['Mateus Carvalho', 'mateus.carvalho@example.com'],
  ['Yasmin El-Khoury', 'yasmin.elkhoury@example.com'],
  ['Dmitri Halvorsen', 'dmitri.halvorsen@example.com'],
  ['Noor Abdelrahman', 'noor.abdelrahman@example.com'],
  ['Clara Whitcombe', 'clara.whitcombe@example.com'],
]

const statusCycle: readonly TransactionStatus[] = [
  'paid',
  'shipped',
  'processing',
  'paid',
  'pending',
  'paid',
  'refunded',
  'shipped',
  'failed',
  'paid',
]

const amounts: readonly number[] = [
  148.5, 62, 1_240.75, 89.9, 315.2, 47.35, 208, 96.4, 512.6, 73.15, 189.99, 34.5, 427.8, 118.25,
]

const HOUR = 3_600_000
const latestOrderAt = Date.UTC(2026, 11, 27, 16, 40)

/** 32 orders, newest first, spaced a few hours apart so dates, statuses and amounts vary. */
export const transactions: Transaction[] = Array.from({ length: 32 }, (_, index) => {
  const [customerName, customerEmail] = customers[index % customers.length] ?? [
    'Guest',
    'guest@example.com',
  ]
  const orderNumber = 1_042 - index
  return {
    id: `ord-${orderNumber}`,
    orderNumber,
    customerName,
    customerEmail,
    placedAt: new Date(latestOrderAt - index * 7 * HOUR).toISOString(),
    status: statusCycle[index % statusCycle.length] ?? 'paid',
    amount: amounts[index % amounts.length] ?? 0,
  }
})
