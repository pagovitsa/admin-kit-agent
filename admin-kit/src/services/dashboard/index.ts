import { delay } from '@/lib/delay'

import * as data from './data'
import type {
  InventoryOverview,
  Kpi,
  RegionSales,
  RequestOptions,
  SalesPeriod,
  SalesReport,
  TopProduct,
  TrafficSource,
  Transaction,
} from './types'

export * from './types'

/** Thrown by a request that could not be completed; `message` is safe to show. */
export class DashboardRequestError extends Error {
  constructor(resource: string) {
    super(`The ${resource} could not be loaded.`)
    this.name = 'DashboardRequestError'
  }
}

/**
 * Stands in for a network call: waits, then resolves with `value`.
 * `simulate: 'error'` rejects and `simulate: 'empty'` resolves with `empty`, so every state can be seen.
 */
async function respond<T>(
  resource: string,
  latency: number,
  { simulate }: RequestOptions,
  value: T,
  empty: T,
): Promise<T> {
  await delay(latency)
  if (simulate === 'error') throw new DashboardRequestError(resource)
  return simulate === 'empty' ? empty : value
}

export function getKpis(options: RequestOptions = {}): Promise<Kpi[]> {
  return respond('key figures', 700, options, data.kpis, [])
}

export function getSalesReport(
  period: SalesPeriod,
  options: RequestOptions = {},
): Promise<SalesReport> {
  return respond('sales report', 1000, options, data.salesReports[period], {
    period,
    summaries: [],
    points: [],
  })
}

export function getInventoryOverview(
  options: RequestOptions = {},
): Promise<InventoryOverview | null> {
  return respond<InventoryOverview | null>('inventory overview', 850, options, data.inventory, null)
}

export function getTopProducts(options: RequestOptions = {}): Promise<TopProduct[]> {
  return respond('top products', 900, options, data.topProducts, [])
}

export function getTrafficSources(options: RequestOptions = {}): Promise<TrafficSource[]> {
  return respond('traffic sources', 950, options, data.trafficSources, [])
}

export function getRegionSales(options: RequestOptions = {}): Promise<RegionSales[]> {
  return respond('sales by region', 1050, options, data.regionSales, [])
}

export function getTransactions(options: RequestOptions = {}): Promise<Transaction[]> {
  return respond('transactions', 1150, options, data.transactions, [])
}
