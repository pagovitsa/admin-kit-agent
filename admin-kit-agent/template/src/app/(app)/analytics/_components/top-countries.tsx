'use client'

import { useQuery } from '@tanstack/react-query'
import { Globe } from 'lucide-react'

import type { CsvRows } from '@/components/widgets/download-csv'
import { RankedList, RankedListChip, RankedListSkeleton } from '@/components/widgets/ranked-list'
import { WidgetCard } from '@/components/widgets/widget-card'
import { formatNumber, formatPercent } from '@/lib/format'
import type { CountryVisitors, Simulation } from '@/services/analytics'
import { topCountriesQueryOptions } from '@/services/analytics/queries'

const emptyContent = {
  icon: <Globe strokeWidth={1.5} />,
  title: 'No countries yet',
  description: 'Visitors are grouped by country here once your site has traffic.',
}

function hasNoCountries(countries: CountryVisitors[]): boolean {
  return countries.length === 0
}

function toCsv(countries: CountryVisitors[]): CsvRows {
  return [
    ['Country', 'Code', 'Visitors', 'Share'],
    ...countries.map((country) => [country.name, country.code, country.visitors, country.share]),
  ]
}

function toItems(countries: CountryVisitors[]) {
  return countries.map((country, index) => ({
    id: country.id,
    leading: <RankedListChip index={index}>{country.code}</RankedListChip>,
    label: country.name,
    share: country.share,
    trailing: (
      <>
        {formatNumber(country.visitors)}
        <span className="text-xs leading-4 font-medium text-fg-subtle">
          {formatPercent(country.share)}
        </span>
      </>
    ),
  }))
}

/** Countries that sent the most visitors, with their share of the total. */
export function TopCountries({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(topCountriesQueryOptions({ simulate }))

  return (
    <WidgetCard
      title="Top countries"
      query={query}
      isEmpty={hasNoCountries}
      skeleton={<RankedListSkeleton />}
      empty={emptyContent}
      csv={{ filename: 'top-countries.csv', rows: toCsv }}
    >
      {(countries) => <RankedList label="Top countries by visitors" items={toItems(countries)} />}
    </WidgetCard>
  )
}
