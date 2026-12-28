import { keepPreviousData, queryOptions } from '@tanstack/react-query'

import { retryPolicy, scope, type RequestOptions } from '../request'
import {
  getMarketNews,
  getMarketOverview,
  getPortfolioPerformance,
  getStockTransactions,
  getWatchlist,
  type PerformanceRange,
} from './index'

/** Query keys for the stocks dashboard. Invalidate everything with `stocksKeys.all`. */
export const stocksKeys = {
  all: ['stocks'] as const,
  performance: (range: PerformanceRange, options: RequestOptions = {}) =>
    [...stocksKeys.all, 'performance', range, scope(options)] as const,
  watchlist: (options: RequestOptions = {}) =>
    [...stocksKeys.all, 'watchlist', scope(options)] as const,
  market: (options: RequestOptions = {}) => [...stocksKeys.all, 'market', scope(options)] as const,
  transactions: (options: RequestOptions = {}) =>
    [...stocksKeys.all, 'transactions', scope(options)] as const,
  news: (options: RequestOptions = {}) => [...stocksKeys.all, 'news', scope(options)] as const,
}

/** Keeps the previous range on screen while the next one loads, so the chart does not collapse. */
export function performanceQueryOptions(range: PerformanceRange, options: RequestOptions = {}) {
  return queryOptions({
    queryKey: stocksKeys.performance(range, options),
    queryFn: () => getPortfolioPerformance(range, options),
    placeholderData: keepPreviousData,
    ...retryPolicy(options),
  })
}

export function watchlistQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: stocksKeys.watchlist(options),
    queryFn: () => getWatchlist(options),
    ...retryPolicy(options),
  })
}

/** Shared by the market table and the order form, so both read one request. */
export function marketQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: stocksKeys.market(options),
    queryFn: () => getMarketOverview(options),
    ...retryPolicy(options),
  })
}

export function stockTransactionsQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: stocksKeys.transactions(options),
    queryFn: () => getStockTransactions(options),
    ...retryPolicy(options),
  })
}

export function marketNewsQueryOptions(options: RequestOptions = {}) {
  return queryOptions({
    queryKey: stocksKeys.news(options),
    queryFn: () => getMarketNews(options),
    ...retryPolicy(options),
  })
}
