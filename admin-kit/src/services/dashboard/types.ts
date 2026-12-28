/** Widgets of the e-commerce dashboard. Also the values accepted by `?fail=` and `?empty=`. */
export const DASHBOARD_WIDGETS = [
  'kpis',
  'sales',
  'inventory',
  'products',
  'traffic',
  'regions',
  'transactions',
] as const

export type DashboardWidget = (typeof DASHBOARD_WIDGETS)[number]

export type { RequestOptions, Simulation } from '../request'

export type KpiId = 'revenue' | 'orders' | 'customers' | 'conversion'

export interface Kpi {
  id: KpiId
  label: string
  value: number
  format: 'currency' | 'number' | 'percent'
  /** Change against the previous period, as a fraction: 0.043 is +4.3%. */
  delta: number
}

export type SalesPeriod = 'monthly' | 'yearly'

export type SalesChannel = 'store' | 'marketplace'

export interface SalesPoint {
  /** Month ("Jan") or year ("2026"). */
  label: string
  store: number
  marketplace: number
}

export interface SalesSeriesSummary {
  channel: SalesChannel
  label: string
  total: number
  delta: number
}

export interface SalesReport {
  period: SalesPeriod
  summaries: SalesSeriesSummary[]
  points: SalesPoint[]
}

export interface InventoryOverview {
  /** Share of the catalogue that can be ordered right now, as a fraction. */
  inStockRate: number
  totalProducts: number
  inStock: number
  lowStock: number
  outOfStock: number
}

export interface TopProduct {
  id: string
  name: string
  category: string
  unitsSold: number
  revenue: number
  delta: number
}

export interface TrafficSource {
  id: string
  label: string
  visits: number
}

export interface RegionSales {
  id: string
  region: string
  revenue: number
  /** Share of total revenue, as a fraction. */
  share: number
}

export const TRANSACTION_STATUSES = [
  'paid',
  'processing',
  'shipped',
  'pending',
  'refunded',
  'failed',
] as const

export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number]

export interface Transaction {
  id: string
  orderNumber: number
  customerName: string
  customerEmail: string
  /** ISO 8601, UTC. */
  placedAt: string
  status: TransactionStatus
  amount: number
}
