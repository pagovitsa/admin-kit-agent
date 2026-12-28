'use client'

import { CalendarDate, Time, type DateValue } from '@internationalized/date'

import { Calendar } from '@/components/ui/calendar'
import { DateField, TimeField } from '@/components/ui/date-field'
import { DatePicker } from '@/components/ui/date-picker'

const sampleDate = new CalendarDate(2026, 3, 14)
const rangeStart = new CalendarDate(2026, 3, 1)
const rangeEnd = new CalendarDate(2026, 3, 31)

function isWeekend(date: DateValue): boolean {
  const day = date.toDate('UTC').getUTCDay()
  return day === 0 || day === 6
}

/** Segment-by-segment date entry: default, required, disabled and invalid. */
export function DateFieldDemos() {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <DateField label="Invoice date" name="invoiceDate" defaultValue={sampleDate} />
      <DateField
        label="Due date"
        name="dueDate"
        description="Leave empty for payment on receipt."
      />
      <DateField label="Created on" defaultValue={sampleDate} isDisabled />
      <DateField
        label="Delivery date"
        defaultValue={sampleDate}
        isInvalid
        errorMessage="Choose a date after the order date."
      />
    </div>
  )
}

/** Time entry in 12-hour and 24-hour form, with seconds, disabled and invalid. */
export function TimeFieldDemos() {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <TimeField label="Opens at" name="opensAt" defaultValue={new Time(9, 30)} />
      <TimeField
        label="Closes at (24-hour)"
        name="closesAt"
        hourCycle={24}
        defaultValue={new Time(17, 45)}
      />
      <TimeField
        label="Cut-off, with seconds"
        granularity="second"
        defaultValue={new Time(14, 0, 0)}
      />
      <TimeField
        label="Pick-up time"
        defaultValue={new Time(23, 15)}
        isInvalid
        errorMessage="Pick-up is only possible between 08:00 and 18:00."
      />
    </div>
  )
}

/** Date field with a calendar popover: default, limited range, disabled and invalid. */
export function DatePickerDemos() {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <DatePicker label="Start date" name="startDate" defaultValue={sampleDate} />
      <DatePicker
        label="Ship by"
        name="shipBy"
        description="March 2026 only, weekdays."
        defaultValue={sampleDate.add({ days: 2 })}
        minValue={rangeStart}
        maxValue={rangeEnd}
        isDateUnavailable={isWeekend}
      />
      <DatePicker label="Signed on" defaultValue={sampleDate} isDisabled />
      <DatePicker
        label="Renewal date"
        defaultValue={sampleDate}
        isInvalid
        errorMessage="The renewal date is in the past."
      />
    </div>
  )
}

/** Inline month grids: free choice, and one with a limited range and blocked weekends. */
export function CalendarDemos() {
  return (
    <div className="flex flex-wrap gap-8">
      <Calendar aria-label="Appointment date" defaultValue={sampleDate} />
      <Calendar
        aria-label="Delivery date, weekdays in March 2026"
        defaultValue={sampleDate.add({ days: 2 })}
        minValue={rangeStart}
        maxValue={rangeEnd}
        isDateUnavailable={isWeekend}
      />
    </div>
  )
}
