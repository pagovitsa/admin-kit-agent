'use client'

import { isSameDay, isSameMonth, type CalendarDate } from '@internationalized/date'
import { useEffect, useRef, type KeyboardEvent } from 'react'
import { Button as AriaButton } from 'react-aria-components'

import { cn } from '@/lib/cn'
import type { CalendarEvent } from '@/services/calendar'

import {
  NO_EVENTS,
  countEvents,
  formatLongDate,
  formatWeekday,
  getMonthWeeks,
  getWeekDays,
  getWeekEnd,
  toneDotStyles,
  type EventsByDate,
} from './calendar-utils'
import { EventChip } from './event-chip'

const MAX_CHIPS = 2
const MAX_DOTS = 3

function getKeyboardTarget(key: string, date: CalendarDate): CalendarDate | null {
  switch (key) {
    case 'ArrowLeft':
      return date.subtract({ days: 1 })
    case 'ArrowRight':
      return date.add({ days: 1 })
    case 'ArrowUp':
      return date.subtract({ weeks: 1 })
    case 'ArrowDown':
      return date.add({ weeks: 1 })
    case 'Home':
      return getWeekDays(date)[0] ?? null
    case 'End':
      return getWeekEnd(date)
    case 'PageUp':
      return date.subtract({ months: 1 })
    case 'PageDown':
      return date.add({ months: 1 })
    default:
      return null
  }
}

interface DayCellProps {
  date: CalendarDate
  events: CalendarEvent[]
  isToday: boolean
  isFocused: boolean
  isOutside: boolean
  onOpenDay: (date: CalendarDate) => void
  onEditEvent: (event: CalendarEvent) => void
}

function DayCell({
  date,
  events,
  isToday,
  isFocused,
  isOutside,
  onOpenDay,
  onEditEvent,
}: DayCellProps) {
  const hidden = events.length - MAX_CHIPS
  const label = [
    formatLongDate(date),
    isToday ? 'today' : null,
    events.length > 0 ? countEvents(events.length) : 'no events',
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <td
      aria-selected={isFocused}
      className={cn(
        'h-20 border-s border-t border-line-subtle p-1 align-top first:border-s-0 sm:h-28 sm:p-1.5',
        isOutside ? 'bg-subtle' : null,
      )}
    >
      <div className="flex h-full min-w-0 flex-col items-center gap-1 sm:items-stretch">
        <AriaButton
          data-day-button=""
          data-date={date.toString()}
          aria-label={label}
          aria-current={isToday ? 'date' : undefined}
          excludeFromTabOrder={!isFocused}
          onPress={() => onOpenDay(date)}
          className={cn(
            'flex size-7 shrink-0 cursor-default items-center justify-center rounded-full text-sm leading-5 font-medium tabular-nums ring-brand/20 outline-none',
            'transition-[background-color,color,box-shadow] duration-150 data-focus-visible:ring-4',
            isToday
              ? 'bg-brand text-on-brand data-hovered:bg-brand-hover'
              : cn('data-hovered:bg-muted', isOutside ? 'text-fg-subtle' : 'text-fg'),
          )}
        >
          {date.day}
        </AriaButton>
        {events.length > 0 ? (
          <>
            <ul className="hidden min-w-0 flex-col gap-1 sm:flex">
              {events.slice(0, MAX_CHIPS).map((event) => (
                <li key={event.id} className="min-w-0">
                  <EventChip event={event} onEdit={onEditEvent} excludeFromTabOrder={!isFocused} />
                </li>
              ))}
            </ul>
            {hidden > 0 ? (
              <AriaButton
                aria-label={`${hidden} more on ${formatLongDate(date)}, open day`}
                excludeFromTabOrder={!isFocused}
                onPress={() => onOpenDay(date)}
                className="hidden cursor-default rounded-md px-1.5 text-start text-xs leading-4 font-medium text-fg-subtle ring-brand/20 outline-none data-focus-visible:ring-4 data-hovered:text-fg sm:block"
              >
                +{hidden} more
              </AriaButton>
            ) : null}
            <span aria-hidden="true" className="flex items-center gap-0.5 sm:hidden">
              {events.slice(0, MAX_DOTS).map((event) => (
                <span
                  key={event.id}
                  className={cn('size-1.5 rounded-full', toneDotStyles[event.tone])}
                />
              ))}
            </span>
          </>
        ) : null}
      </div>
    </td>
  )
}

export interface MonthViewProps {
  /** The focused day; its month is the one shown. */
  focused: CalendarDate
  today: CalendarDate
  eventsByDate: EventsByDate
  /** Names the grid, e.g. the id of the "December 2026" heading. */
  labelledBy: string
  onFocusChange: (date: CalendarDate) => void
  onOpenDay: (date: CalendarDate) => void
  onEditEvent: (event: CalendarEvent) => void
}

/**
 * Month grid. One day is in the Tab order; arrow keys move by day and week, Home and End go to the
 * ends of the week, Page Up and Page Down change month. Enter opens the day.
 */
export function MonthView({
  focused,
  today,
  eventsByDate,
  labelledBy,
  onFocusChange,
  onOpenDay,
  onEditEvent,
}: MonthViewProps) {
  const tableRef = useRef<HTMLTableElement>(null)
  const shouldMoveFocus = useRef(false)
  const weeks = getMonthWeeks(focused)
  const focusedKey = focused.toString()

  useEffect(() => {
    if (!shouldMoveFocus.current) return
    shouldMoveFocus.current = false
    tableRef.current
      ?.querySelector<HTMLElement>(`[data-day-button][data-date="${focusedKey}"]`)
      ?.focus()
  }, [focusedKey])

  function handleKeyDown(event: KeyboardEvent<HTMLTableElement>) {
    const origin = event.target
    if (!(origin instanceof HTMLElement) || origin.dataset.dayButton === undefined) return
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const target = getKeyboardTarget(event.key, focused)
    if (!target) return
    event.preventDefault()
    shouldMoveFocus.current = true
    onFocusChange(target)
  }

  return (
    <table
      ref={tableRef}
      role="grid"
      aria-labelledby={labelledBy}
      onKeyDown={handleKeyDown}
      className="w-full table-fixed border-collapse"
    >
      <thead>
        <tr>
          {(weeks[0] ?? []).map((day) => (
            <th
              key={day.toString()}
              scope="col"
              abbr={formatWeekday(day, 'long')}
              className="border-s border-line-subtle bg-muted px-1 py-2.5 text-center text-xs leading-4 font-semibold text-fg-muted first:border-s-0"
            >
              <span aria-hidden="true" className="sm:hidden">
                {formatWeekday(day, 'narrow')}
              </span>
              <span aria-hidden="true" className="max-sm:hidden">
                {formatWeekday(day, 'short')}
              </span>
              <span className="sr-only">{formatWeekday(day, 'long')}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeks.map((week) => (
          <tr key={week[0]?.toString()}>
            {week.map((date) => (
              <DayCell
                key={date.toString()}
                date={date}
                events={eventsByDate.get(date.toString()) ?? NO_EVENTS}
                isToday={isSameDay(date, today)}
                isFocused={isSameDay(date, focused)}
                isOutside={!isSameMonth(date, focused)}
                onOpenDay={onOpenDay}
                onEditEvent={onEditEvent}
              />
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
