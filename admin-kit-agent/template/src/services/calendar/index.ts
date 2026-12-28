import { parseDate } from '@internationalized/date'

import { respond, type RequestOptions } from '@/services/request'

import type { CalendarEvent, EventTone } from './types'

export * from './types'

type EventSeed = [dayOffset: number, time: string, title: string, tone: EventTone]

/** Offsets are days from the viewer's today, so the sample month always has something in it. */
const seeds: EventSeed[] = [
  [-19, '10:00', 'Quarterly roadmap review', 'brand'],
  [-12, '14:30', 'Supplier call: packaging', 'orange'],
  [-9, '09:00', 'Warehouse stock count', 'warning'],
  [-6, '11:15', 'Design critique', 'violet'],
  [-3, '16:00', 'Release 4.2 go / no-go', 'danger'],
  [-1, '13:00', 'Customer interview: Lindqvist', 'info'],
  [0, '09:30', 'Weekly team sync', 'brand'],
  [0, '12:30', 'Lunch with the support team', 'success'],
  [0, '15:00', 'Pricing page copy review', 'violet'],
  [1, '10:30', 'Onboarding: two new editors', 'success'],
  [2, '08:45', 'Database maintenance window', 'danger'],
  [2, '14:00', 'Accessibility audit hand-off', 'info'],
  [4, '11:00', 'Budget planning', 'warning'],
  [6, '09:00', 'Sprint planning', 'brand'],
  [6, '13:30', 'Vendor demo: analytics', 'orange'],
  [6, '15:30', 'One-to-one: Imani', 'info'],
  [6, '17:00', 'Retro notes due', 'warning'],
  [9, '10:00', 'Help centre content day', 'success'],
  [13, '15:45', 'Security training', 'danger'],
  [17, '09:15', 'Board update dry run', 'violet'],
  [24, '11:30', 'Partner workshop', 'orange'],
  [38, '10:00', 'Annual plan kickoff', 'brand'],
  [-41, '14:00', 'Office move walkthrough', 'info'],
]

/**
 * Sample events placed around `today` (an ISO `YYYY-MM-DD` date from the viewer's clock).
 * Stands in for a network call.
 */
export function getCalendarEvents(
  today: string,
  options: RequestOptions = {},
): Promise<CalendarEvent[]> {
  const anchor = parseDate(today)
  const events = seeds.map(([dayOffset, time, title, tone], index) => ({
    id: `evt-${index + 1}`,
    title,
    date: anchor.add({ days: dayOffset }).toString(),
    time,
    tone,
  }))
  return respond('calendar', 700, options, events, [])
}
