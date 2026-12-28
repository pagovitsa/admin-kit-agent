import {
  endOfWeek,
  getWeeksInMonth,
  startOfMonth,
  startOfWeek,
  type CalendarDate,
} from '@internationalized/date'

import { DEFAULT_LOCALE, formatClockTime, formatDate, formatDateParts } from '@/lib/format'
import type { CalendarEvent, EventTone } from '@/services/calendar'

export type CalendarViewName = 'month' | 'week' | 'day' | 'year'

export const calendarViews: { id: CalendarViewName; label: string }[] = [
  { id: 'month', label: 'Month' },
  { id: 'week', label: 'Week' },
  { id: 'day', label: 'Day' },
  { id: 'year', label: 'Year' },
]

export const toneStyles: Record<EventTone, string> = {
  brand: 'bg-tone-brand-bg text-tone-brand-fg',
  success: 'bg-tone-success-bg text-tone-success-fg',
  warning: 'bg-tone-warning-bg text-tone-warning-fg',
  danger: 'bg-tone-danger-bg text-tone-danger-fg',
  info: 'bg-tone-info-bg text-tone-info-fg',
  violet: 'bg-tone-violet-bg text-tone-violet-fg',
  orange: 'bg-tone-orange-bg text-tone-orange-fg',
}

export const toneDotStyles: Record<EventTone, string> = {
  brand: 'bg-tone-brand-fg',
  success: 'bg-tone-success-fg',
  warning: 'bg-tone-warning-fg',
  danger: 'bg-tone-danger-fg',
  info: 'bg-tone-info-fg',
  violet: 'bg-tone-violet-fg',
  orange: 'bg-tone-orange-fg',
}

export const toneLabels: Record<EventTone, string> = {
  brand: 'Indigo',
  success: 'Green',
  warning: 'Amber',
  danger: 'Red',
  info: 'Blue',
  violet: 'Violet',
  orange: 'Orange',
}

/** "Monday, December 28, 2026". */
export function formatLongDate(date: CalendarDate): string {
  return formatDate(date.toString(), { dateStyle: 'full' })
}

/** "December 2026". */
export function formatMonthYear(date: CalendarDate): string {
  return formatDateParts(date.toString(), { month: 'long', year: 'numeric' })
}

/** "December". */
export function formatMonthName(date: CalendarDate): string {
  return formatDateParts(date.toString(), { month: 'long' })
}

/** "Mon" or "Monday". */
export function formatWeekday(date: CalendarDate, width: 'short' | 'long' | 'narrow'): string {
  return formatDateParts(date.toString(), { weekday: width })
}

/** "Dec 27 – Jan 2, 2027". */
export function formatWeekRange(days: CalendarDate[]): string {
  const first = days[0]
  const last = days[days.length - 1]
  if (!first || !last) return ''
  const start = formatDateParts(first.toString(), { month: 'short', day: 'numeric' })
  const end = formatDateParts(last.toString(), { month: 'short', day: 'numeric', year: 'numeric' })
  return `${start} – ${end}`
}

/** "9:30 AM" from the event's wall-clock time. */
export function formatEventTime(event: Pick<CalendarEvent, 'time'>): string {
  return formatClockTime(event.time)
}

/** The seven days of the week that holds `date`, starting on the locale's first day (Sunday). */
export function getWeekDays(date: CalendarDate): CalendarDate[] {
  const start = startOfWeek(date, DEFAULT_LOCALE)
  return Array.from({ length: 7 }, (_, index) => start.add({ days: index }))
}

/** Full weeks that cover the month of `date`, including the days that spill into its neighbours. */
export function getMonthWeeks(date: CalendarDate): CalendarDate[][] {
  const first = startOfWeek(startOfMonth(date), DEFAULT_LOCALE)
  return Array.from({ length: getWeeksInMonth(date, DEFAULT_LOCALE) }, (_, week) =>
    Array.from({ length: 7 }, (__, day) => first.add({ days: week * 7 + day })),
  )
}

export function getWeekEnd(date: CalendarDate): CalendarDate {
  return endOfWeek(date, DEFAULT_LOCALE)
}

export type EventsByDate = ReadonlyMap<string, CalendarEvent[]>

/** Events keyed by ISO date, each day sorted by start time. */
export function groupEventsByDate(events: CalendarEvent[]): EventsByDate {
  const byDate = new Map<string, CalendarEvent[]>()
  for (const event of events) {
    const day = byDate.get(event.date)
    if (day) day.push(event)
    else byDate.set(event.date, [event])
  }
  for (const day of byDate.values()) day.sort((a, b) => a.time.localeCompare(b.time))
  return byDate
}

export const NO_EVENTS: CalendarEvent[] = []

/** "3 events", "1 event". */
export function countEvents(count: number): string {
  return `${count} ${count === 1 ? 'event' : 'events'}`
}
