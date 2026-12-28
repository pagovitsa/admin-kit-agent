'use client'

import { useQuery } from '@tanstack/react-query'
import { Plus, Star } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Menu, MenuItem, MenuTrigger } from '@/components/ui/menu'
import { Delta } from '@/components/widgets/delta'
import type { CsvRows } from '@/components/widgets/download-csv'
import { RankedList, RankedListSkeleton } from '@/components/widgets/ranked-list'
import { Sparkline } from '@/components/widgets/sparkline'
import { WidgetCard } from '@/components/widgets/widget-card'
import { formatCurrency } from '@/lib/format'
import type { Quote, Simulation, Watchlist } from '@/services/stocks'
import { watchlistQueryOptions } from '@/services/stocks/queries'

const NO_QUOTES: Quote[] = []

const emptyContent = {
  icon: <Star strokeWidth={1.5} />,
  title: 'Your watchlist is empty',
  description: 'Use “Add to watchlist” to follow a company’s price without buying it.',
}

function toCsv(quotes: Quote[]): CsvRows {
  return [
    ['Symbol', 'Company', 'Price', '24h change'],
    ...quotes.map((quote) => [quote.symbol, quote.name, quote.price, quote.change]),
  ]
}

function toItems(quotes: Quote[]) {
  return quotes.map((quote) => ({
    id: quote.symbol,
    label: quote.symbol,
    caption: quote.name,
    trailing: (
      <div className="flex items-center gap-3">
        <Sparkline values={quote.history} tone={quote.change < 0 ? 'down' : 'up'} />
        <div className="flex w-18 flex-col items-end">
          {formatCurrency(quote.price)}
          <Delta value={quote.change} className="text-xs leading-4 [&_svg]:size-3.5" />
        </div>
      </div>
    ),
  }))
}

interface AddToWatchlistProps {
  suggestions: Quote[]
  onAdd: (quote: Quote) => void
}

function AddToWatchlist({ suggestions, onAdd }: AddToWatchlistProps) {
  return (
    <MenuTrigger>
      <Button variant="secondary" size="sm" isDisabled={suggestions.length === 0}>
        <Plus aria-hidden="true" strokeWidth={1.5} />
        Add to watchlist
      </Button>
      <Menu aria-label="Companies you can add">
        {suggestions.map((quote) => (
          <MenuItem
            key={quote.symbol}
            textValue={`${quote.symbol} ${quote.name}`}
            onAction={() => onAdd(quote)}
          >
            {quote.symbol} · {quote.name}
          </MenuItem>
        ))}
      </Menu>
    </MenuTrigger>
  )
}

/** Followed companies with a week of prices as a sparkline; more can be added from a short list. */
export function WatchlistCard({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(watchlistQueryOptions({ simulate }))
  const [added, setAdded] = useState<Quote[]>(NO_QUOTES)

  const suggestions = (query.data?.suggestions ?? NO_QUOTES).filter(
    (quote) => !added.some((entry) => entry.symbol === quote.symbol),
  )
  const quotesOf = (watchlist: Watchlist) => [...watchlist.items, ...added]

  function add(quote: Quote) {
    setAdded((current) => [...current, quote])
    toast.success(`Added ${quote.symbol} to your watchlist`)
  }

  return (
    <WidgetCard
      title="My watchlist"
      query={query}
      isEmpty={(watchlist) => quotesOf(watchlist).length === 0}
      skeleton={<RankedListSkeleton leading="none" />}
      empty={emptyContent}
      csv={{ filename: 'watchlist.csv', rows: (watchlist) => toCsv(quotesOf(watchlist)) }}
      actions={<AddToWatchlist suggestions={suggestions} onAdd={add} />}
    >
      {(watchlist) => <RankedList as="ul" label="Watchlist" items={toItems(quotesOf(watchlist))} />}
    </WidgetCard>
  )
}
