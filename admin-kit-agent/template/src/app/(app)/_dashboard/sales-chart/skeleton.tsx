import { Skeleton } from '@/components/ui/skeleton'
import { PlotSkeleton } from '@/components/widgets/chart-skeleton'

const STAT_PLACEHOLDERS = ['store', 'marketplace'] as const

export const salesStatsStyles = 'mb-6 flex flex-col gap-4 sm:flex-row sm:gap-10'

/** Two series stat blocks: swatch and label, then value, change and caption. */
export function SalesStatsSkeleton() {
  return (
    <div aria-hidden="true" className={salesStatsStyles}>
      {STAT_PLACEHOLDERS.map((id) => (
        <div key={id}>
          <div className="flex h-5 items-center gap-1.5">
            <Skeleton className="size-2 rounded-xs" />
            <Skeleton className="w-24" />
          </div>
          <div className="mt-1.5 flex h-7 items-center gap-2">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="w-12" />
            <Skeleton className="w-20" />
          </div>
        </div>
      ))}
    </div>
  )
}

/** Plot placeholder with the chart's fixed 270px height: dashed grid lines and a faint area. */
export function SalesPlotSkeleton() {
  return (
    <PlotSkeleton curve="M0 78 C 12 70, 20 74, 30 60 S 48 52, 58 44 S 76 40, 86 28 S 96 24, 100 20 L 100 100 L 0 100 Z" />
  )
}
