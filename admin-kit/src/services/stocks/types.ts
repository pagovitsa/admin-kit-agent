export type { RequestOptions, Simulation } from '../request'

/** Widgets of the stocks dashboard. Also the values accepted by `?fail=` and `?empty=`. */
export const STOCKS_WIDGETS = [
  'performance',
  'watchlist',
  'market',
  'transactions',
  'news',
] as const

export type StocksWidget = (typeof STOCKS_WIDGETS)[number]

export const PERFORMANCE_RANGES = ['1w', '1m', '3m', '1y', 'all'] as const

export type PerformanceRange = (typeof PERFORMANCE_RANGES)[number]

export interface PerformancePoint {
  /** Day, month or year, depending on the range. */
  label: string
  value: number
}

export interface PortfolioPerformance {
  range: PerformanceRange
  /** Portfolio value at the end of the range. */
  value: number
  /** Change over the range, as a fraction. */
  change: number
  points: PerformancePoint[]
}

/** A made-up listed company. Every symbol in this service is fictional. */
export interface Quote {
  symbol: string
  name: string
  price: number
  /** Change over the last 24 hours, as a fraction. */
  change: number
  /** Recent closing prices, oldest first, for the sparkline. */
  history: number[]
}

export interface Watchlist {
  items: Quote[]
  /** Symbols that can still be added. */
  suggestions: Quote[]
}

export interface MarketRow {
  symbol: string
  name: string
  /** Shares held in the portfolio; 0 when none. */
  quantity: number
  price: number
  /** Shares traded in the last 24 hours. */
  volume: number
  /** Fraction. */
  change: number
  marketCap: number
}

export type TradeSide = 'buy' | 'sell'

export interface StockTransaction {
  id: string
  symbol: string
  name: string
  side: TradeSide
  shares: number
  total: number
  /** ISO 8601, UTC. */
  at: string
}

export interface NewsItem {
  id: string
  headline: string
  /** Fictional publication. */
  source: string
  symbol: string
  /** ISO 8601, UTC. */
  at: string
}
