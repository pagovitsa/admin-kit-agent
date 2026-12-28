import { cn } from '@/lib/cn'
import { formatCurrency } from '@/lib/format'
import type { SalesChannel, SalesPeriod, SalesSeriesSummary } from '@/services/dashboard'

import { Delta } from '@/components/widgets/delta'

const swatchStyles: Record<SalesChannel, string> = {
  store: 'bg-chart-1',
  marketplace: 'bg-chart-2',
}

const comparisonLabels: Record<SalesPeriod, string> = {
  monthly: 'vs last month',
  yearly: 'vs last year',
}

/** Legend entry and headline figure for one series: swatch, label, total, change. */
export function SeriesStat({
  summary,
  period,
}: {
  summary: SalesSeriesSummary
  period: SalesPeriod
}) {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-1.5 text-sm leading-5 font-medium text-fg-muted">
        <span
          aria-hidden="true"
          className={cn('size-2 shrink-0 rounded-xs', swatchStyles[summary.channel])}
        />
        <span className="truncate">{summary.label}</span>
      </p>
      <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
        <span className="text-xl leading-7 font-semibold text-fg tabular-nums">
          {formatCurrency(summary.total, { maximumFractionDigits: 0 })}
        </span>
        <Delta value={summary.delta} />
        <span className="text-sm leading-5 text-fg-subtle">{comparisonLabels[period]}</span>
      </p>
    </div>
  )
}
