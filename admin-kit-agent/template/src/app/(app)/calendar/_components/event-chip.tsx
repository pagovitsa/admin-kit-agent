'use client'

import { Button as AriaButton } from 'react-aria-components'

import { cn } from '@/lib/cn'
import type { CalendarEvent } from '@/services/calendar'

import { formatEventTime, toneStyles } from './calendar-utils'

export interface EventChipProps {
  event: CalendarEvent
  onEdit: (event: CalendarEvent) => void
  /** `compact` is one truncated line (month cells); `stacked` puts the time above a wrapping title. */
  layout?: 'compact' | 'stacked'
  /** Keeps the chip out of the Tab order while its day is not the focused one. */
  excludeFromTabOrder?: boolean
  className?: string
}

/** An event as a tinted chip. Pressing it opens the event for editing. */
export function EventChip({
  event,
  onEdit,
  layout = 'compact',
  excludeFromTabOrder,
  className,
}: EventChipProps) {
  return (
    <AriaButton
      onPress={() => onEdit(event)}
      excludeFromTabOrder={excludeFromTabOrder}
      className={cn(
        'flex w-full min-w-0 cursor-default rounded-md px-1.5 py-1 text-start text-xs leading-4 font-medium ring-brand/20 outline-none',
        'transition-shadow duration-150 data-focus-visible:ring-4 data-hovered:shadow-xs',
        layout === 'compact' ? 'items-center gap-1' : 'flex-col gap-0.5 px-2 py-1.5',
        toneStyles[event.tone],
        className,
      )}
    >
      <span className="sr-only">Edit event: </span>
      <span
        className={cn(
          'shrink-0 font-normal tabular-nums',
          layout === 'compact' ? 'max-xl:sr-only' : null,
        )}
      >
        {formatEventTime(event)}
      </span>
      <span className={layout === 'compact' ? 'min-w-0 truncate' : 'wrap-anywhere'}>
        {event.title}
      </span>
    </AriaButton>
  )
}
