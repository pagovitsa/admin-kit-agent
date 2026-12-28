import { respond, type RequestOptions } from '../request'
import * as data from './data'
import type {
  MarketRow,
  NewsItem,
  PerformanceRange,
  PortfolioPerformance,
  StockTransaction,
  Watchlist,
} from './types'

export * from './types'

export function getPortfolioPerformance(
  range: PerformanceRange,
  options: RequestOptions = {},
): Promise<PortfolioPerformance> {
  return respond('portfolio performance', 1000, options, data.performance[range], {
    range,
    value: 0,
    change: 0,
    points: [],
  })
}

export function getWatchlist(options: RequestOptions = {}): Promise<Watchlist> {
  return respond('watchlist', 850, options, data.watchlist, {
    items: [],
    suggestions: data.watchlist.suggestions,
  })
}

export function getMarketOverview(options: RequestOptions = {}): Promise<MarketRow[]> {
  return respond('market overview', 1100, options, data.market, [])
}

export function getStockTransactions(options: RequestOptions = {}): Promise<StockTransaction[]> {
  return respond('last transactions', 950, options, data.transactions, [])
}

export function getMarketNews(options: RequestOptions = {}): Promise<NewsItem[]> {
  return respond('market news', 900, options, data.news, [])
}
