import type { ReactNode } from 'react'

import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'

const rowStyles =
  'flex items-center gap-3 border-b border-line-subtle py-3 first:pt-0 last:border-b-0 last:pb-0'

const chipTones = [
  'bg-tone-brand-bg text-tone-brand-fg',
  'bg-tone-orange-bg text-tone-orange-fg',
  'bg-tone-success-bg text-tone-success-fg',
  'bg-tone-violet-bg text-tone-violet-fg',
  'bg-tone-info-bg text-tone-info-fg',
] as const

export interface RankedListItem {
  id: string
  /** Leading visual: a `<RankedListChip>`, an Avatar or an icon chip. */
  leading?: ReactNode
  label: string
  /** `wrap` lets a long label (a headline) run to two lines instead of truncating. */
  labelOverflow?: 'truncate' | 'wrap'
  caption?: string
  /** Right-hand content: a formatted value, a Delta, a Badge or a Sparkline. */
  trailing?: ReactNode
  /** Fraction (0–1) drawn as a thin bar under the text, e.g. share of the total. */
  share?: number
}

export interface RankedListProps {
  items: ReadonlyArray<RankedListItem>
  /** Names the list, e.g. "Top countries by visitors". */
  label: string
  /** `ol` when the order is a ranking (default), `ul` when it is not. */
  as?: 'ol' | 'ul'
  className?: string
}

/** Rows of leading visual, label with caption, and a trailing value, separated by subtle rules. */
export function RankedList({ items, label, as: List = 'ol', className }: RankedListProps) {
  return (
    <List aria-label={label} className={className}>
      {items.map((item) => (
        <li key={item.id} className={rowStyles}>
          {item.leading}
          <div className="min-w-0 flex-1">
            <p
              className={cn(
                'text-sm leading-5 font-medium text-fg',
                item.labelOverflow === 'wrap' ? 'line-clamp-2 wrap-anywhere' : 'truncate',
              )}
            >
              {item.label}
            </p>
            {item.caption ? (
              <p className="truncate text-xs leading-4 text-fg-subtle">{item.caption}</p>
            ) : null}
            {item.share === undefined ? null : (
              <div
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-chart-track"
              >
                <div
                  className="h-full rounded-full bg-chart-1"
                  style={{ width: `${Math.min(100, Math.max(0, item.share * 100))}%` }}
                />
              </div>
            )}
          </div>
          {item.trailing === undefined ? null : (
            <div className="flex shrink-0 flex-col items-end text-sm leading-5 font-semibold text-fg tabular-nums">
              {item.trailing}
            </div>
          )}
        </li>
      ))}
    </List>
  )
}

export interface RankedListChipProps {
  /** Short text: a country code, a rank, initials. Decorative, so the row label must carry the meaning. */
  children: ReactNode
  /** Position in the list; picks one of five tones in rotation. */
  index?: number
  className?: string
}

/** 40px tinted square for the leading slot of a RankedList row. */
export function RankedListChip({ children, index = 0, className }: RankedListChipProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-10 shrink-0 items-center justify-center rounded-lg text-xs leading-4 font-semibold [&_svg]:size-5',
        chipTones[index % chipTones.length],
        className,
      )}
    >
      {children}
    </span>
  )
}

export interface RankedListSkeletonProps {
  rows?: number
  /** Shape of the leading placeholder; `none` when rows have no leading visual. */
  leading?: 'chip' | 'avatar' | 'none'
}

/** Placeholder rows with the same boxes as RankedList. */
export function RankedListSkeleton({ rows = 5, leading = 'chip' }: RankedListSkeletonProps) {
  return (
    <ul aria-hidden="true">
      {Array.from({ length: rows }, (_, index) => (
        <li key={index} className={rowStyles}>
          {leading === 'none' ? null : (
            <Skeleton
              className={cn('size-10 shrink-0', leading === 'chip' ? 'rounded-lg' : 'rounded-full')}
            />
          )}
          <div className="flex min-w-0 flex-1 flex-col gap-2 py-1">
            <Skeleton className="h-3.5 w-2/3 max-w-44" />
            <Skeleton className="w-1/2 max-w-32" />
          </div>
          <Skeleton className="h-3.5 w-14 shrink-0" />
        </li>
      ))}
    </ul>
  )
}
