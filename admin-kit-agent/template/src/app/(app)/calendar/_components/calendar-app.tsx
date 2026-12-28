'use client'

import { isSameDay, parseDate, today as getToday, type CalendarDate } from '@internationalized/date'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { useId, useMemo, useState, useSyncExternalStore } from 'react'
import type { Key } from 'react-aria-components'
import { toast } from 'sonner'

import { Button, IconButton } from '@/components/ui/button'
import { ButtonGroup, SegmentedControl, SegmentedControlItem } from '@/components/ui/button-group'
import { Card } from '@/components/ui/card'
import { ErrorState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { localeConfig } from '@/config/locale'
import { getCalendarEvents, type CalendarEvent, type CalendarEventDraft } from '@/services/calendar'

import {
  NO_EVENTS,
  calendarViews,
  formatLongDate,
  formatMonthYear,
  formatWeekRange,
  getWeekDays,
  groupEventsByDate,
  type CalendarViewName,
} from './calendar-utils'
import { DayView } from './day-view'
import { EventDialog, type EventDialogTarget } from './event-dialog'
import { MonthView } from './month-view'
import { WeekView } from './week-view'
import { YearView } from './year-view'

const EVENTS_QUERY_KEY = ['calendar', 'events'] as const

const viewUnits: Record<CalendarViewName, 'months' | 'weeks' | 'days' | 'years'> = {
  month: 'months',
  week: 'weeks',
  day: 'days',
  year: 'years',
}

function isCalendarView(key: Key | undefined): key is CalendarViewName {
  return calendarViews.some((view) => view.id === key)
}

function subscribeToNothing() {
  return () => {}
}

function readToday(): string {
  return getToday(localeConfig.timeZone).toString()
}

function readServerToday(): null {
  return null
}

/** The viewer's date as `YYYY-MM-DD`. `null` on the server and during hydration, so markup matches. */
function useToday(): string | null {
  return useSyncExternalStore(subscribeToNothing, readToday, readServerToday)
}

function getTitle(view: CalendarViewName, focused: CalendarDate): string {
  switch (view) {
    case 'month':
      return formatMonthYear(focused)
    case 'week':
      return formatWeekRange(getWeekDays(focused))
    case 'day':
      return formatLongDate(focused)
    case 'year':
      return String(focused.year)
  }
}

function CalendarSkeleton() {
  return (
    <Card padding="none">
      <p role="status" className="sr-only">
        Loading calendar…
      </p>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-36 rounded-lg" />
          <Skeleton className="h-6 w-40" />
        </div>
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-56 rounded-lg" />
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
      </div>
      <div className="grid grid-cols-7">
        {Array.from({ length: 35 }, (_, index) => (
          <div
            key={index}
            className="h-20 border-s border-t border-line-subtle p-1.5 nth-[7n+1]:border-s-0 sm:h-28"
          >
            <Skeleton className="size-7 rounded-full" />
            {index % 4 === 1 ? <Skeleton className="mt-2 hidden h-5 w-full sm:block" /> : null}
          </div>
        ))}
      </div>
    </Card>
  )
}

interface CalendarBoardProps {
  today: CalendarDate
  events: CalendarEvent[]
}

function CalendarBoard({ today, events }: CalendarBoardProps) {
  const queryClient = useQueryClient()
  const titleId = useId()
  const addButtonId = useId()
  const [view, setView] = useState<CalendarViewName>('month')
  const [focused, setFocused] = useState<CalendarDate>(today)
  const [dialogTarget, setDialogTarget] = useState<EventDialogTarget | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const eventsByDate = useMemo(() => groupEventsByDate(events), [events])
  const title = getTitle(view, focused)
  const unit = viewUnits[view].slice(0, -1)

  function setEvents(update: (current: CalendarEvent[]) => CalendarEvent[]) {
    queryClient.setQueryData<CalendarEvent[]>(EVENTS_QUERY_KEY, (current = []) => update(current))
  }

  function openDialog(target: EventDialogTarget) {
    setDialogTarget(target)
    setIsDialogOpen(true)
  }

  function openDay(date: CalendarDate) {
    setFocused(date)
    setView('day')
  }

  function handleSave(draft: CalendarEventDraft, id: string | null) {
    if (id) {
      setEvents((current) => current.map((event) => (event.id === id ? { ...draft, id } : event)))
      toast.success(`Saved “${draft.title}”`)
    } else {
      setEvents((current) => [...current, { ...draft, id: `evt-${crypto.randomUUID()}` }])
      toast.success(`Added “${draft.title}” on ${formatLongDate(parseDate(draft.date))}`)
    }
    setFocused(parseDate(draft.date))
  }

  function handleDelete(event: CalendarEvent) {
    setEvents((current) => current.filter((item) => item.id !== event.id))
    toast.success(`Deleted “${event.title}”`, {
      action: {
        label: 'Undo',
        onClick: () =>
          setEvents((current) =>
            current.some((item) => item.id === event.id) ? current : [...current, event],
          ),
      },
    })
    // The chip that opened the dialog is gone, so focus needs a new home.
    requestAnimationFrame(() => document.getElementById(addButtonId)?.focus())
  }

  return (
    <Card padding="none" className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-4 sm:px-6">
        <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
          <ButtonGroup aria-label="Change the dates shown">
            <IconButton
              variant="secondary"
              aria-label={`Previous ${unit}`}
              onPress={() => setFocused(focused.subtract({ [viewUnits[view]]: 1 }))}
            >
              <ChevronLeft strokeWidth={1.5} />
            </IconButton>
            <Button
              variant="secondary"
              isDisabled={isSameDay(focused, today)}
              onPress={() => setFocused(today)}
            >
              Today
            </Button>
            <IconButton
              variant="secondary"
              aria-label={`Next ${unit}`}
              onPress={() => setFocused(focused.add({ [viewUnits[view]]: 1 }))}
            >
              <ChevronRight strokeWidth={1.5} />
            </IconButton>
          </ButtonGroup>
          <h2
            id={titleId}
            aria-live="polite"
            className="min-w-0 text-base leading-6 font-semibold tracking-[-0.2px] text-fg"
          >
            {title}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl
            aria-label="Calendar view"
            selectedKeys={[view]}
            onSelectionChange={(keys) => {
              const [key] = keys
              if (isCalendarView(key)) setView(key)
            }}
          >
            {calendarViews.map(({ id, label }) => (
              <SegmentedControlItem key={id} id={id}>
                {label}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
          <Button
            id={addButtonId}
            onPress={() => openDialog({ mode: 'create', date: focused.toString() })}
          >
            <Plus aria-hidden="true" strokeWidth={1.5} />
            Add event
          </Button>
        </div>
      </div>
      {events.length === 0 ? (
        <p
          role="status"
          className="border-t border-line bg-subtle px-4 py-3 text-sm leading-5 text-fg-muted sm:px-6"
        >
          There are no events yet. Use “Add event” to put the first one on the calendar.
        </p>
      ) : null}
      <div className="border-t border-line">
        {view === 'month' ? (
          <MonthView
            focused={focused}
            today={today}
            eventsByDate={eventsByDate}
            labelledBy={titleId}
            onFocusChange={setFocused}
            onOpenDay={openDay}
            onEditEvent={(event) => openDialog({ mode: 'edit', event })}
          />
        ) : view === 'week' ? (
          <WeekView
            focused={focused}
            today={today}
            eventsByDate={eventsByDate}
            labelledBy={titleId}
            onOpenDay={openDay}
            onEditEvent={(event) => openDialog({ mode: 'edit', event })}
          />
        ) : view === 'day' ? (
          <DayView
            events={eventsByDate.get(focused.toString()) ?? NO_EVENTS}
            labelledBy={titleId}
            onAdd={() => openDialog({ mode: 'create', date: focused.toString() })}
            onEditEvent={(event) => openDialog({ mode: 'edit', event })}
          />
        ) : (
          <YearView
            focused={focused}
            today={today}
            eventsByDate={eventsByDate}
            labelledBy={titleId}
            onOpenMonth={(month) => {
              setFocused(month)
              setView('month')
            }}
          />
        )}
      </div>
      <EventDialog
        target={dialogTarget}
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </Card>
  )
}

/**
 * Month, week, day and year calendar on `@internationalized/date`. Events load once from the mock
 * service and then live in the query cache, so they survive moving between pages.
 */
export function CalendarApp() {
  const todayKey = useToday()
  const query = useQuery({
    queryKey: EVENTS_QUERY_KEY,
    queryFn: () => getCalendarEvents(readToday()),
    enabled: todayKey !== null,
    // The cache is the working copy: a background refetch would undo local edits.
    staleTime: Infinity,
    gcTime: Infinity,
  })
  const today = useMemo(() => (todayKey ? parseDate(todayKey) : null), [todayKey])

  if (query.isError) {
    return (
      <Card>
        <ErrorState
          titleAs="h2"
          title="The calendar could not be loaded"
          message="Your events did not arrive. Check your connection and try again."
          onRetry={() => void query.refetch()}
          isRetrying={query.isFetching}
        />
      </Card>
    )
  }

  if (!today || !query.data) return <CalendarSkeleton />

  return <CalendarBoard today={today} events={query.data} />
}
