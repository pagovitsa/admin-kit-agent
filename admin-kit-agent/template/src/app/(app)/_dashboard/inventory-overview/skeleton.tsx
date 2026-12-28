import { Skeleton } from '@/components/ui/skeleton'

import { gaugeFrameStyles } from './gauge'

const STAT_PLACEHOLDERS = ['in-stock', 'low-stock', 'out-of-stock'] as const

export const inventoryStripStyles =
  'mt-5 grid grid-cols-3 divide-x divide-line rounded-lg bg-muted py-2.5'

/** Half ring with a centre value, then the three-cell strip. */
export function InventoryOverviewSkeleton() {
  return (
    <div aria-hidden="true">
      <div className={gaugeFrameStyles}>
        <div className="absolute inset-0 overflow-hidden">
          <div className="aspect-square w-full animate-skeleton rounded-full border-[1.5rem] border-skeleton" />
        </div>
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2.5 pb-1">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="w-28" />
        </div>
      </div>
      <div className={inventoryStripStyles}>
        {STAT_PLACEHOLDERS.map((id) => (
          <div key={id} className="flex flex-col items-center gap-2 px-2 py-1">
            <Skeleton className="h-4 w-10" />
            <Skeleton className="w-14" />
          </div>
        ))}
      </div>
    </div>
  )
}
