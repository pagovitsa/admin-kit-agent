'use client'

import { isSameDay, isSameMonth, startOfMonth, type CalendarDate } from '@internationalized/date'
import { Button as AriaButton } from 'react-aria-components'

import { cn } from '@/lib/cn'

import {
  countEvents,
  formatMonthName,
  formatMonthYear,
  formatWeekday,
  getMonthWeeks,
  type EventsByDate,
} from './calendar-utils'

interface MiniMonthProps {
  month: CalendarDate
  today: CalendarDate
  eventsByDate: EventsByDate
  onOpenMonth: (month: CalendarDate) => void
}

function MiniMonth({ month, today, eventsByDate, onOpenMonth }: MiniMonthProps) {
  const weeks = getMonthWeeks(month)
  const days = weeks.flat().filter((date) => isSameMonth(date, month))
  const eventCount = days.reduce(
    (sum, date) => sum + (eventsByDate.get(date.toString())?.length ?? 0),
    0,
  )
  const isCurrent = isSameMonth(month, today)

  return (
    <li>
      <AriaButton
        aria-label={`${formatMonthYear(month)}${isCurrent ? ', this month' : ''}, ${countEvents(eventCount)}, open month`}
        aria-current={isCurrent ? 'date' : undefined}
        onPress={() => onOpenMonth(month)}
        className="block w-full cursor-default rounded-xl border border-line p-3 text-start ring-brand/20 transition-[background-color,border-color,box-shadow] duration-150 outline-none data-focus-visible:border-brand data-focus-visible:ring-4 data-hovered:bg-subtle"
      >
        <span className="flex items-center justify-between gap-2 px-1">
          <span
            className={cn('text-sm leading-5 font-semibold', isCurrent ? 'text-brand' : 'text-fg')}
          >
            {formatMonthName(month)}
          </span>
          {eventCount > 0 ? (
            <span className="rounded-full bg-muted px-1.5 text-xs leading-5 text-fg-muted tabular-nums">
              {eventCount}
            </span>
          ) : null}
        </span>
        <span
          aria-hidden="true"
          className="mt-2 grid grid-cols-7 gap-y-0.5 text-center text-xs leading-4"
        >
          {(weeks[0] ?? []).map((date) => (
            <span key={date.toString()} className="py-1 font-medium text-fg-subtle">
              {formatWeekday(date, 'narrow')}
            </span>
          ))}
          {weeks.flat().map((date) => {
            const key = date.toString()
            if (!isSameMonth(date, month)) return <span key={key} />
            const hasEvents = eventsByDate.has(key)
            return (
              <span key={key} className="flex justify-center">
                <span
                  className={cn(
                    'flex size-6 items-center justify-center rounded-full tabular-nums',
                    isSameDay(date, today)
                      ? 'bg-brand font-medium text-on-brand'
                      : hasEvents
                        ? 'bg-tone-brand-bg font-medium text-tone-brand-fg'
                        : 'text-fg-muted',
                  )}
                >
                  {date.day}
                </span>
              </span>
            )
          })}
        </span>
      </AriaButton>
    </li>
  )
}

export interface YearViewProps {
  focused: CalendarDate
  today: CalendarDate
  eventsByDate: EventsByDate
  labelledBy: string
  onOpenMonth: (month: CalendarDate) => void
}

/** Twelve small months. Days with events are tinted; pressing a month opens it. */
export function YearView({ focused, today, eventsByDate, labelledBy, onOpenMonth }: YearViewProps) {
  const january = startOfMonth(focused.set({ month: 1 }))

  return (
    <ol
      aria-labelledby={labelledBy}
      className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3 2xl:grid-cols-4"
    >
      {Array.from({ length: 12 }, (_, index) => january.add({ months: index })).map((month) => (
        <MiniMonth
          key={month.toString()}
          month={month}
          today={today}
          eventsByDate={eventsByDate}
          onOpenMonth={onOpenMonth}
        />
      ))}
    </ol>
  )
}
