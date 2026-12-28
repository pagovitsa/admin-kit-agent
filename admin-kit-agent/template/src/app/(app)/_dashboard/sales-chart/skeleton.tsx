import { Skeleton } from '@/components/ui/skeleton'

const STAT_PLACEHOLDERS = ['store', 'marketplace'] as const
const GRID_LINES = [0, 1, 2, 3, 4] as const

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
    <div aria-hidden="true" className="relative h-[270px] w-full overflow-hidden">
      <div className="absolute inset-x-0 top-2 bottom-7 flex flex-col justify-between">
        {GRID_LINES.map((line) => (
          <div key={line} className="border-t border-dashed border-line" />
        ))}
      </div>
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-2 h-[calc(100%-2.25rem)] w-full animate-skeleton fill-skeleton"
      >
        <path d="M0 78 C 12 70, 20 74, 30 60 S 48 52, 58 44 S 76 40, 86 28 S 96 24, 100 20 L 100 100 L 0 100 Z" />
      </svg>
    </div>
  )
}
