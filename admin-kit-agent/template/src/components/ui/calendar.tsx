'use client'

import { isToday } from '@internationalized/date'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  Calendar as AriaCalendar,
  CalendarCell as AriaCalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  CalendarHeading,
  Text,
  composeRenderProps,
  type CalendarCellProps,
  type CalendarProps as AriaCalendarProps,
  type DateValue,
} from 'react-aria-components'

import { IconButton } from '@/components/ui/button'
import { localeConfig } from '@/config/locale'
import { cn } from '@/lib/cn'
import { DisplayLocale } from '@/lib/display-locale'

export interface CalendarProps<T extends DateValue> extends Omit<AriaCalendarProps<T>, 'children'> {
  /** Shown under the grid while the selection is invalid. */
  errorMessage?: string
}

/**
 * One-month date grid. Arrow keys move by day and week, Page Up/Down by month. Limit the range
 * with `minValue` / `maxValue` and block days with `isDateUnavailable`.
 */
export function Calendar<T extends DateValue>({
  errorMessage,
  className,
  ...props
}: CalendarProps<T>) {
  return (
    <DisplayLocale>
      <AriaCalendar
        {...props}
        className={composeRenderProps(className, (value) => cn('w-fit max-w-full', value))}
      >
        <header className="mb-3 flex items-center justify-between gap-2">
          <IconButton slot="previous" aria-label="Previous month" size="sm">
            <ChevronLeft strokeWidth={1.5} className="rtl:rotate-180" />
          </IconButton>
          <CalendarHeading className="min-w-0 truncate text-sm leading-5 font-semibold text-fg" />
          <IconButton slot="next" aria-label="Next month" size="sm">
            <ChevronRight strokeWidth={1.5} className="rtl:rotate-180" />
          </IconButton>
        </header>
        <CalendarGrid className="border-separate border-spacing-0.5">
          <CalendarGridHeader>
            {(day) => (
              <CalendarHeaderCell className="size-9 text-xs leading-4 font-medium text-fg-subtle">
                {day}
              </CalendarHeaderCell>
            )}
          </CalendarGridHeader>
          <CalendarGridBody>{(date) => <CalendarCell date={date} />}</CalendarGridBody>
        </CalendarGrid>
        {errorMessage ? (
          <Text slot="errorMessage" className="mt-2 block text-xs leading-4 text-danger">
            {errorMessage}
          </Text>
        ) : null}
      </AriaCalendar>
    </DisplayLocale>
  )
}

/**
 * Day button of a Calendar. Today, in the app time zone of the locale config, is outlined; the
 * selected day is filled with the brand colour.
 */
export function CalendarCell({ className, ...props }: CalendarCellProps) {
  const today = isToday(props.date, localeConfig.timeZone)

  return (
    <AriaCalendarCell
      {...props}
      className={composeRenderProps(className, (value) =>
        cn(
          'flex size-9 cursor-default items-center justify-center rounded-lg border border-transparent text-sm leading-5 text-fg tabular-nums outline-none',
          'transition-[background-color,border-color,color,box-shadow] duration-150',
          'data-hovered:bg-muted data-pressed:bg-muted-strong',
          'data-focus-visible:border-brand data-focus-visible:ring-4 data-focus-visible:ring-brand/20',
          'data-selected:border-brand data-selected:bg-brand data-selected:text-on-brand',
          'data-selected:data-hovered:border-brand-hover data-selected:data-hovered:bg-brand-hover',
          'data-selected:data-invalid:border-danger data-selected:data-invalid:bg-danger',
          'data-disabled:text-fg-disabled data-unavailable:text-fg-disabled data-unavailable:line-through',
          'data-outside-month:hidden',
          today && 'border-line-strong font-semibold',
          value,
        ),
      )}
    />
  )
}
