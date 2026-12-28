import { Skeleton } from '@/components/ui/skeleton'
import { formatNumber, formatPercent } from '@/lib/format'

const listStyles = 'flex flex-col gap-4'
const SKELETON_WIDTHS = ['w-full', 'w-3/4', 'w-1/2', 'w-1/3', 'w-1/5'] as const

export interface FunnelStep {
  id: string
  label: string
  value: number
}

export interface FunnelBarsProps {
  /** Steps in order; the first is the widest bar. */
  steps: ReadonlyArray<FunnelStep>
  /** Names the list, e.g. "Conversion funnel". */
  label: string
  formatValue?: (value: number) => string
}

/** Horizontal stepped bars: each step's count, its width relative to the first step, and the share kept from the step before. */
export function FunnelBars({ steps, label, formatValue = formatNumber }: FunnelBarsProps) {
  const first = steps[0]?.value ?? 0

  return (
    <ol aria-label={label} className={listStyles}>
      {steps.map((step, index) => {
        const previous = steps[index - 1]?.value
        const width = first > 0 ? Math.max(2, (step.value / first) * 100) : 0
        return (
          <li key={step.id}>
            <div className="flex items-baseline justify-between gap-3 text-sm leading-5">
              <span className="min-w-0 truncate font-medium text-fg">{step.label}</span>
              <span className="shrink-0 text-fg-subtle tabular-nums">
                <span className="font-semibold text-fg">{formatValue(step.value)}</span>
                {previous ? ` · ${formatPercent(step.value / previous)} of previous step` : null}
              </span>
            </div>
            <div aria-hidden="true" className="mt-2 h-6 w-full rounded-md bg-chart-track">
              <div className="h-full rounded-md bg-chart-1" style={{ width: `${width}%` }} />
            </div>
          </li>
        )
      })}
    </ol>
  )
}

/** Placeholder with narrowing bars. */
export function FunnelBarsSkeleton({ steps = 5 }: { steps?: number }) {
  return (
    <ol aria-hidden="true" className={listStyles}>
      {Array.from({ length: steps }, (_, index) => (
        <li key={index}>
          <div className="flex h-5 items-center justify-between gap-3">
            <Skeleton className="w-28" />
            <Skeleton className="w-20" />
          </div>
          <Skeleton
            className={`mt-2 h-6 rounded-md ${SKELETON_WIDTHS[index % SKELETON_WIDTHS.length]}`}
          />
        </li>
      ))}
    </ol>
  )
}
