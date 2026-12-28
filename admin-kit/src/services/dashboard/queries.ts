import { keepPreviousData, queryOptions } from '@tanstack/react-query'

import {
  getInventoryOverview,
  getKpis,
  getRegionSales,
  getSalesReport,
  getTopProducts,
  getTrafficSources,
  getTransactions,
  type RequestOptions,
  type SalesPeriod,
  type Simulation,
} from './index'

function scope(options: RequestOptions): { simulate: Simulation | null } {
  return { simulate: options.simulate ?? null }
}

/** Query keys for the dashboard. Invalidate everything with `dashboardKeys.all`. */
export const dashboardKeys = {
  all: ['dashboard'] as const,
  kpis: (options: RequestOptions = {}) => [...dashboardKeys.all, 'kpis', scope(options)] as const,
  sales: (period: SalesPeriod, options: RequestOptions = {}) =>
    [...dashboardKeys.all, 'sales', period, scope(options)] as const,
  inventory: (options: RequestOptions = {}) =>
    [...dashboardKeys.all, 'inventory', scope(options)] as const,
  topProducts: (options: RequestOptions = {}) =>
    [...dashboardKeys.all, 'top-products', scope(options)] as const,
  trafficSources: (options: RequestOptions = {}) =>
    [...dashboardKeys.all, 'traffic-sources', scope(options)] as const,
  regionSales: (options: RequestOptions = {}) =>
    [...dashboardKeys.all, 'region-sales', scope(options)] as const,
  transactions: (options: RequestOptions = {}) =>
    [...dashboardKeys.all, 'transactions', scope(options)] as const,
}

/** A forced failure fails on every attempt, so retrying it only delays the error state. */
function retryPolicy(options: RequestOptions): { retry?: false } {
  return options.simulate === 'error' ? { retry: false } : {}
}

export function kpisQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: dashboardKeys.kpis(options),
    queryFn: () => getKpis(options),
    ...retryPolicy(options),
  })
}

/** Keeps the previous period on screen while the next one loads, so the chart does not collapse. */
export function salesQueryOptions(period: SalesPeriod, options: RequestOptions = {}) {
  return queryOptions({
    queryKey: dashboardKeys.sales(period, options),
    queryFn: () => getSalesReport(period, options),
    placeholderData: keepPreviousData,
    ...retryPolicy(options),
  })
}

export function inventoryQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: dashboardKeys.inventory(options),
    queryFn: () => getInventoryOverview(options),
    ...retryPolicy(options),
  })
}

export function topProductsQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: dashboardKeys.topProducts(options),
    queryFn: () => getTopProducts(options),
    ...retryPolicy(options),
  })
}

export function trafficSourcesQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: dashboardKeys.trafficSources(options),
    queryFn: () => getTrafficSources(options),
    ...retryPolicy(options),
  })
}

export function regionSalesQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: dashboardKeys.regionSales(options),
    queryFn: () => getRegionSales(options),
    ...retryPolicy(options),
  })
}

export function transactionsQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: dashboardKeys.transactions(options),
    queryFn: () => getTransactions(options),
    ...retryPolicy(options),
  })
}
