import { Skeleton } from '@/components/ui/skeleton'

const ROWS = [0, 1, 2, 3, 4] as const

export const productRowStyles =
  'flex items-center gap-3 border-b border-line-subtle py-3 first:pt-0 last:border-b-0 last:pb-0'

/** Five ranked rows: thumbnail, two text lines, amount and change. */
export function TopProductsSkeleton() {
  return (
    <ul aria-hidden="true">
      {ROWS.map((row) => (
        <li key={row} className={productRowStyles}>
          <Skeleton className="size-10 shrink-0 rounded-lg" />
          <div className="flex min-w-0 flex-1 flex-col gap-2 py-1">
            <Skeleton className="h-3.5 w-2/3 max-w-44" />
            <Skeleton className="w-1/2 max-w-32" />
          </div>
          <div className="flex shrink-0 flex-col items-end gap-2 py-1">
            <Skeleton className="h-3.5 w-16" />
            <Skeleton className="w-10" />
          </div>
        </li>
      ))}
    </ul>
  )
}
