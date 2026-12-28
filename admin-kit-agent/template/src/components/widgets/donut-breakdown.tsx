'use client'

import { chartColors } from '@/components/ui/chart'
import { cn } from '@/lib/cn'
import { formatNumber, formatPercent } from '@/lib/format'
import type { ShareSlice } from '@/services/widget-types'

import { DonutLegendSkeleton, DonutSkeleton } from './chart-skeleton'
import { LazyDonutChart } from './lazy-charts'

/** Slice colours in order. A donut shows at most four slices; fold the rest into "Other" in the data. */
const SLICE_STYLES = [
  { fill: chartColors.primary, swatch: 'bg-chart-1' },
  { fill: chartColors.secondary, swatch: 'bg-chart-2' },
  { fill: chartColors.tertiary, swatch: 'bg-chart-3' },
  { fill: chartColors.idle, swatch: 'bg-chart-idle' },
] as const

const layoutStyles = 'flex flex-1 flex-col items-center justify-center gap-5'

export interface DonutBreakdownProps {
  /** Up to four slices, largest first. */
  slices: ReadonlyArray<ShareSlice>
  /** What the whole is, shown under the total in the centre and used in the text alternative: "Sessions". */
  totalLabel: string
  /** Formats the total and each slice value. Defaults to `formatNumber`. */
  formatValue?: (value: number) => string
  className?: string
}

/** Part-to-whole donut with the total in its centre and a legend that lists each slice's value and share. */
export function DonutBreakdown({
  slices,
  totalLabel,
  formatValue = formatNumber,
  className,
}: DonutBreakdownProps) {
  const shown = slices.slice(0, SLICE_STYLES.length)
  const total = shown.reduce((sum, slice) => sum + slice.value, 0)
  const share = (value: number) =>
    formatPercent(total > 0 ? value / total : 0, { maximumFractionDigits: 0 })
  const summary = shown.map((slice) => `${slice.label} ${share(slice.value)}`).join(', ')

  return (
    <div className={cn(layoutStyles, className)}>
      <div className="relative w-full">
        <LazyDonutChart
          label={`${totalLabel}: ${formatValue(total)} in total. ${summary}.`}
          formatValue={formatValue}
          slices={shown.map((slice, index) => ({
            label: slice.label,
            value: slice.value,
            fill: SLICE_STYLES[index]?.fill ?? chartColors.idle,
          }))}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
        >
          <span className="text-xl leading-7 font-semibold text-fg tabular-nums">
            {formatValue(total)}
          </span>
          <span className="text-sm leading-5 text-fg-subtle">{totalLabel}</span>
        </div>
      </div>
      <ul className="flex w-full flex-col gap-3">
        {shown.map((slice, index) => (
          <li key={slice.id} className="flex items-center gap-2 text-sm leading-5">
            <span
              aria-hidden="true"
              className={cn('size-2 shrink-0 rounded-xs', SLICE_STYLES[index]?.swatch)}
            />
            <span className="min-w-0 truncate font-medium text-fg-muted">{slice.label}</span>
            <span className="ms-auto shrink-0 font-medium text-fg tabular-nums">
              {formatValue(slice.value)}
            </span>
            <span className="w-10 shrink-0 text-end text-fg-subtle tabular-nums">
              {share(slice.value)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Placeholder with the same boxes as DonutBreakdown. */
export function DonutBreakdownSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className={layoutStyles}>
      <DonutSkeleton />
      <DonutLegendSkeleton rows={rows} />
    </div>
  )
}
