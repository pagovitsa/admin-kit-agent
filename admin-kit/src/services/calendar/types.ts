export const eventTones = [
  'brand',
  'success',
  'warning',
  'danger',
  'info',
  'violet',
  'orange',
] as const

export type EventTone = (typeof eventTones)[number]

export interface CalendarEvent {
  id: string
  title: string
  /** ISO calendar date, `YYYY-MM-DD`, in the viewer's own calendar (no time zone). */
  date: string
  /** 24-hour wall-clock start time, `HH:mm`. */
  time: string
  tone: EventTone
}

export type CalendarEventDraft = Omit<CalendarEvent, 'id'>
