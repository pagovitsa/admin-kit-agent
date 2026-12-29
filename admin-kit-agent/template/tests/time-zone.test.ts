import { afterEach, describe, expect, it } from 'vitest'

import { localeConfig } from '@/config/locale'
import {
  calendarDay,
  formatClockTime,
  formatDate,
  formatDateTime,
  formatMessageStamp,
  formatTime,
  formatTimeZoneName,
  relativeDayLabel,
  today,
} from '@/lib/format'
import { groupMessagesByDay, type ChatMessage } from '@/services/chats'

const greek = localeConfig.displayLocale === 'el-GR'

const original = localeConfig.timeZone

function useZone(timeZone: string) {
  localeConfig.timeZone = timeZone
}

function message(id: string, sentAt: string): ChatMessage {
  return { id, author: { id: 'u1', name: 'Test' }, text: id, sentAt }
}

/** Three messages around midnight UTC on 28 December 2026. */
const thread = [
  message('late-27', '2026-12-27T21:30:00Z'),
  message('later-27', '2026-12-27T23:30:00Z'),
  message('early-28', '2026-12-28T03:30:00Z'),
]

function labels(now: string): string[] {
  const todayDay = today(new Date(now))
  return groupMessagesByDay(thread).map(
    (group) =>
      `${relativeDayLabel(group.day, todayDay) ?? formatDate(group.day, { dateStyle: 'long' })}: ${group.messages.map((item) => item.id).join(',')}`,
  )
}

afterEach(() => {
  localeConfig.timeZone = original
})

describe('"Today" follows the time zone in the locale config', () => {
  it('UTC: the two evening messages are yesterday', () => {
    useZone('UTC')
    expect(labels('2026-12-28T04:00:00Z')).toEqual([
      'Yesterday: late-27,later-27',
      'Today: early-28',
    ])
  })

  it('Europe/Athens (UTC+2): 23:30 UTC is already today', () => {
    useZone('Europe/Athens')
    expect(today(new Date('2026-12-27T22:30:00Z'))).toBe('2026-12-28')
    expect(labels('2026-12-28T04:00:00Z')).toEqual([
      'Yesterday: late-27',
      'Today: later-27,early-28',
    ])
  })

  it('America/New_York (UTC−5): 03:30 UTC is still yesterday', () => {
    useZone('America/New_York')
    expect(today(new Date('2026-12-28T04:00:00Z'))).toBe('2026-12-27')
    expect(labels('2026-12-28T04:00:00Z')).toEqual(['Today: late-27,later-27,early-28'])
    expect(labels('2026-12-28T06:00:00Z')).toEqual(['Yesterday: late-27,later-27,early-28'])
    expect(labels('2026-12-30T06:00:00Z')).toEqual([
      greek
        ? '27 Δεκεμβρίου 2026: late-27,later-27,early-28'
        : 'December 27, 2026: late-27,later-27,early-28',
    ])
  })

  it('list stamps show the time for today and the date otherwise, in that zone', () => {
    useZone('Europe/Athens')
    expect(formatMessageStamp('2026-12-27T23:30:00Z', '2026-12-28')).toBe(
      greek ? '1:30 π.μ.' : '1:30 AM',
    )
    expect(formatMessageStamp('2026-12-27T21:30:00Z', '2026-12-28')).toBe(
      greek ? '27/12/26' : '12/27/26',
    )
    useZone('UTC')
    expect(formatMessageStamp('2026-12-27T23:30:00Z', '2026-12-28')).toBe(
      greek ? '27/12/26' : '12/27/26',
    )
  })

  it('instants move with the zone; calendar days and clock times never do', () => {
    useZone('America/New_York')
    expect(formatDateTime('2026-12-28T03:30:00Z')).toBe(
      greek ? '27 Δεκ 2026, 10:30 μ.μ.' : 'Dec 27, 2026, 10:30 PM',
    )
    expect(formatTime('2026-12-28T03:30:00Z')).toBe(greek ? '10:30 μ.μ.' : '10:30 PM')
    expect(formatTimeZoneName('2026-12-28T03:30:00Z')).toBe(greek ? 'GMT-5' : 'EST')
    expect(formatDate('2026-12-28')).toBe(greek ? '28 Δεκ 2026' : 'Dec 28, 2026')
    expect(calendarDay('2026-12-28')).toBe('2026-12-28')
    expect(formatClockTime('09:30')).toBe(greek ? '9:30 π.μ.' : '9:30 AM')
    useZone('UTC')
    expect(formatTimeZoneName('2026-12-28T03:30:00Z')).toBe('UTC')
  })

  it('names yesterday across a month and a year boundary', () => {
    expect(relativeDayLabel('2026-12-31', '2027-01-01')).toBe('Yesterday')
    expect(relativeDayLabel('2027-01-01', '2027-01-01')).toBe('Today')
    expect(relativeDayLabel('2026-12-30', '2027-01-01')).toBeNull()
  })
})
