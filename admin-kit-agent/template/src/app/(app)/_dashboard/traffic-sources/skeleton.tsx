import { Skeleton } from '@/components/ui/skeleton'

const BAR_WIDTHS = ['w-full', 'w-4/5', 'w-3/5', 'w-1/2', 'w-1/3', 'w-1/4'] as const

export const trafficHeadStyles =
  'mb-3 flex items-center justify-between gap-3 text-xs leading-4 font-semibold text-fg-muted'
export const trafficListStyles = 'flex flex-col gap-2'
export const trafficRowStyles = 'flex items-center gap-3'
export const trafficTrackStyles = 'relative flex h-8 min-w-0 flex-1 items-center'

/** Six bars of descending width with a value placeholder on the right. */
export function TrafficSourcesSkeleton() {
  return (
    <div aria-hidden="true">
      <div className={trafficHeadStyles}>
        <Skeleton className="w-12" />
        <Skeleton className="w-10" />
      </div>
      <ul className={trafficListStyles}>
        {BAR_WIDTHS.map((width) => (
          <li key={width} className={trafficRowStyles}>
            <div className={trafficTrackStyles}>
              <Skeleton className={`h-full rounded-md ${width}`} />
            </div>
            <div className="flex w-14 shrink-0 justify-end">
              <Skeleton className="w-10" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
