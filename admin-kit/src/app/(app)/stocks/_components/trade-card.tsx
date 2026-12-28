'use client'

import { useQuery } from '@tanstack/react-query'
import { ArrowLeftRight } from 'lucide-react'

import { Skeleton } from '@/components/ui/skeleton'
import { WidgetCard } from '@/components/widgets/widget-card'
import type { MarketRow, Simulation } from '@/services/stocks'
import { marketQueryOptions } from '@/services/stocks/queries'

import { TradeForm } from './trade-form'

const emptyContent = {
  icon: <ArrowLeftRight strokeWidth={1.5} />,
  title: 'No companies to trade',
  description: 'Prices are needed to prepare an order. Refresh the market data and try again.',
}

function hasNoRows(rows: MarketRow[]): boolean {
  return rows.length === 0
}

function TradeSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-5">
      <Skeleton className="h-9 w-full rounded-lg" />
      <Skeleton className="h-10 w-full rounded-lg" />
      <Skeleton className="h-10 w-full rounded-lg" />
      <div className="flex flex-col gap-3">
        <Skeleton className="w-full" />
        <Skeleton className="w-full" />
      </div>
      <Skeleton className="h-10 w-full rounded-lg" />
    </div>
  )
}

/** Practice order form: pick a side, a company and a number of shares. Nothing is traded. */
export function TradeCard({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(marketQueryOptions({ simulate }))

  return (
    <WidgetCard
      title="Buy or sell"
      description="Practice orders only. Nothing is traded."
      query={query}
      isEmpty={hasNoRows}
      skeleton={<TradeSkeleton />}
      empty={emptyContent}
      errorMessage="Prices could not be loaded, so orders are paused. Check your connection and try again."
    >
      {(rows) => <TradeForm rows={rows} />}
    </WidgetCard>
  )
}
