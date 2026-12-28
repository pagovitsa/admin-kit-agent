'use client'

import { isSameDay, type CalendarDate } from '@internationalized/date'
import { Button as AriaButton } from 'react-aria-components'

import { cn } from '@/lib/cn'
import type { CalendarEvent } from '@/services/calendar'

import {
  NO_EVENTS,
  countEvents,
  formatLongDate,
  formatWeekday,
  getWeekDays,
  type EventsByDate,
} from './calendar-utils'
import { EventChip } from './event-chip'

interface WeekDayProps {
  date: CalendarDate
  events: CalendarEvent[]
  isToday: boolean
  onOpenDay: (date: CalendarDate) => void
  onEditEvent: (event: CalendarEvent) => void
}

function WeekDay({ date, events, isToday, onOpenDay, onEditEvent }: WeekDayProps) {
  return (
    <li className="flex min-w-0 gap-3 p-3 sm:flex-col sm:gap-2 sm:p-2">
      <AriaButton
        aria-label={`${formatLongDate(date)}${isToday ? ', today' : ''}, ${countEvents(events.length)}, open day`}
        aria-current={isToday ? 'date' : undefined}
        onPress={() => onOpenDay(date)}
        className="flex w-12 shrink-0 cursor-default flex-col items-center gap-1 self-start rounded-lg py-1 ring-brand/20 transition-[background-color,box-shadow] duration-150 outline-none data-focus-visible:ring-4 data-hovered:bg-muted sm:w-full"
      >
        <span className="text-xs leading-4 font-semibold text-fg-muted">
          {formatWeekday(date, 'short')}
        </span>
        <span
          className={cn(
            'flex size-7 items-center justify-center rounded-full text-sm leading-5 font-medium tabular-nums',
            isToday ? 'bg-brand text-on-brand' : 'text-fg',
          )}
        >
          {date.day}
        </span>
      </AriaButton>
      {events.length > 0 ? (
        <ul className="min-w-0 flex-1 space-y-1.5">
          {events.map((event) => (
            <li key={event.id}>
              <EventChip event={event} onEdit={onEditEvent} layout="stacked" />
            </li>
          ))}
        </ul>
      ) : (
        <p className="flex-1 py-2 text-xs leading-4 text-fg-subtle sm:text-center">No events</p>
      )}
    </li>
  )
}

export interface WeekViewProps {
  focused: CalendarDate
  today: CalendarDate
  eventsByDate: EventsByDate
  labelledBy: string
  onOpenDay: (date: CalendarDate) => void
  onEditEvent: (event: CalendarEvent) => void
}

/** Seven days side by side (stacked on small screens), each with its events in time order. */
export function WeekView({
  focused,
  today,
  eventsByDate,
  labelledBy,
  onOpenDay,
  onEditEvent,
}: WeekViewProps) {
  return (
    <ol
      aria-labelledby={labelledBy}
      className="grid grid-cols-1 divide-y divide-line-subtle sm:min-h-80 sm:grid-cols-7 sm:divide-x sm:divide-y-0"
    >
      {getWeekDays(focused).map((date) => (
        <WeekDay
          key={date.toString()}
          date={date}
          events={eventsByDate.get(date.toString()) ?? NO_EVENTS}
          isToday={isSameDay(date, today)}
          onOpenDay={onOpenDay}
          onEditEvent={onEditEvent}
        />
      ))}
    </ol>
  )
}
