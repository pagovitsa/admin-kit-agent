'use client'

import { CalendarPlus, Pencil, Plus } from 'lucide-react'
import { Button as AriaButton } from 'react-aria-components'

import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { cn } from '@/lib/cn'
import type { CalendarEvent } from '@/services/calendar'

import { formatEventTime, toneDotStyles, toneLabels } from './calendar-utils'

export interface DayViewProps {
  events: CalendarEvent[]
  labelledBy: string
  onAdd: () => void
  onEditEvent: (event: CalendarEvent) => void
}

/** One day's events as an agenda, in time order. */
export function DayView({ events, labelledBy, onAdd, onEditEvent }: DayViewProps) {
  if (events.length === 0) {
    return (
      <EmptyState
        icon={<CalendarPlus strokeWidth={1.5} />}
        title="Nothing planned for this day"
        description="Add an event to block out time. It also shows in the week, month and year views."
        action={
          <Button size="sm" onPress={onAdd}>
            <Plus aria-hidden="true" strokeWidth={1.5} />
            Add event
          </Button>
        }
      />
    )
  }

  return (
    <ul aria-labelledby={labelledBy} className="divide-y divide-line-subtle">
      {events.map((event) => (
        <li key={event.id}>
          <AriaButton
            onPress={() => onEditEvent(event)}
            className="group/row flex w-full min-w-0 cursor-default items-center gap-3 px-4 py-3.5 text-start ring-brand transition-colors duration-150 outline-none data-focus-visible:ring-2 data-focus-visible:ring-inset data-hovered:bg-subtle sm:gap-4 sm:px-6"
          >
            <span className="sr-only">Edit event: </span>
            <span className="w-18 shrink-0 text-sm leading-5 text-fg-muted tabular-nums">
              {formatEventTime(event)}
            </span>
            <span
              aria-hidden="true"
              className={cn('h-9 w-1 shrink-0 rounded-full', toneDotStyles[event.tone])}
            />
            <span className="min-w-0 flex-1">
              <span className="block text-sm leading-5 font-medium wrap-anywhere text-fg">
                {event.title}
              </span>
              <span className="block text-xs leading-4 text-fg-subtle">
                {toneLabels[event.tone]} label
              </span>
            </span>
            <Pencil
              aria-hidden="true"
              strokeWidth={1.5}
              className="size-4 shrink-0 text-icon-subtle group-data-hovered/row:text-icon-muted"
            />
          </AriaButton>
        </li>
      ))}
    </ul>
  )
}
