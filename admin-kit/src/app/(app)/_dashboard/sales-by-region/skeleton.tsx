import { Skeleton } from '@/components/ui/skeleton'

const ROWS = ['w-28', 'w-36', 'w-24', 'w-32', 'w-40'] as const

export const regionListStyles = 'flex flex-col gap-4'

/** Five rows: label and value on one line, a full-width track under it. */
export function SalesByRegionSkeleton() {
  return (
    <ul aria-hidden="true" className={regionListStyles}>
      {ROWS.map((width) => (
        <li key={width} className="flex flex-col gap-2">
          <div className="flex h-5 items-center justify-between gap-3">
            <Skeleton className={width} />
            <Skeleton className="w-20" />
          </div>
          <Skeleton className="h-2 w-full" />
        </li>
      ))}
    </ul>
  )
}
