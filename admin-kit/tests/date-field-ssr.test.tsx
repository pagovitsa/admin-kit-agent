import { CalendarDate, CalendarDateTime, Time } from '@internationalized/date'
import type { ReactElement } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { DateField, TimeField } from '@/components/ui/date-field'
import { DatePicker } from '@/components/ui/date-picker'

/**
 * S1: Node 20 and 24 put U+202F before "AM" in `formatToParts`, Chrome a plain space, so the
 * server HTML and the first client render differed. The server HTML must carry plain spaces only.
 */
const NARROW_SPACES = /[\u202F\u2009]/

function literals(html: string): string[] {
  return [...html.matchAll(/data-type="literal"[^>]*>([^<]*)</g)].map((match) => match[1] ?? '')
}

describe('date and time fields on the server', () => {
  const cases: [string, ReactElement][] = [
    ['12-hour time', <TimeField key="a" aria-label="Opens at" defaultValue={new Time(9, 30)} />],
    [
      '24-hour time',
      <TimeField key="b" aria-label="Closes at" hourCycle={24} defaultValue={new Time(17, 45)} />,
    ],
    [
      'time with seconds',
      <TimeField
        key="c"
        aria-label="Cut-off"
        granularity="second"
        defaultValue={new Time(14, 0, 0)}
      />,
    ],
    [
      'date',
      <DateField key="d" aria-label="Invoice date" defaultValue={new CalendarDate(2026, 3, 4)} />,
    ],
    [
      'date and time',
      <DateField
        key="e"
        aria-label="Starts"
        granularity="minute"
        defaultValue={new CalendarDateTime(2026, 3, 4, 9, 5)}
      />,
    ],
    [
      'date picker',
      <DatePicker key="f" aria-label="Due date" defaultValue={new CalendarDate(2026, 1, 7)} />,
    ],
  ]

  it.each(cases)('%s renders no engine-specific space', (_name, element) => {
    const html = renderToString(element)
    expect(html).not.toMatch(NARROW_SPACES)
    expect(literals(html).length).toBeGreaterThan(0)
  })

  it('keeps a plain space before the day period and every segment editable and labelled', () => {
    const html = renderToString(<TimeField aria-label="Opens at" defaultValue={new Time(9, 30)} />)
    expect(literals(html)).toContain(' ')
    expect(html).toMatch(/data-type="dayPeriod"[^>]*>AM</)
    expect(html.match(/role="spinbutton"/g)).toHaveLength(3)
    expect(html).toMatch(/aria-label="hour, Opens at"/)
  })

  it('S8: editable segments are 24px targets and the scroller is positioned', () => {
    const html = renderToString(
      <DateField aria-label="Invoice date" defaultValue={new CalendarDate(2026, 3, 4)} />,
    )
    const month = /<span[^>]*data-type="month"[^>]*>/.exec(html)?.[0] ?? ''
    expect(month).toContain('min-w-6')
    expect(month).toContain('h-6')
    expect(month).toContain('justify-center')
    const literal = /<span[^>]*data-type="literal"[^>]*>/.exec(html)?.[0] ?? ''
    expect(literal).not.toContain('min-w-6')
    expect(html).toMatch(/class="[^"]*\brelative\b[^"]*overflow-x-auto/)
  })
})
