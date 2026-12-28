import type { Metadata } from 'next'

import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { readSimulations, type SearchParams } from '@/components/widgets/simulation'
import { STOCKS_WIDGETS } from '@/services/stocks'

import { LastTransactions } from './_components/last-transactions'
import { MarketNews } from './_components/market-news'
import { MarketOverview } from './_components/market-overview'
import { PortfolioPerformance } from './_components/portfolio-performance'
import { TradeCard } from './_components/trade-card'
import { WatchlistCard } from './_components/watchlist'

export const metadata: Metadata = {
  title: 'Stocks',
  description: 'Portfolio performance, watchlist, market overview and recent trades.',
}

export default async function StocksDashboardPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const simulate = readSimulations(await searchParams, STOCKS_WIDGETS)

  return (
    <Page>
      <PageHeader
        title="Stocks"
        description="A sample portfolio with made-up companies: performance, watchlist and practice orders."
      />
      <PageContent>
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <PortfolioPerformance simulate={simulate.performance} className="xl:col-span-2" />
          <WatchlistCard simulate={simulate.watchlist} />
        </div>
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <MarketOverview simulate={simulate.market} className="xl:col-span-2" />
          <TradeCard simulate={simulate.market} />
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <LastTransactions simulate={simulate.transactions} />
          <MarketNews simulate={simulate.news} />
        </div>
      </PageContent>
    </Page>
  )
}
