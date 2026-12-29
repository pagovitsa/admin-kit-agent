import { describe, expect, it } from 'vitest'

import { localeConfig } from '@/config/locale'

import {
  DEFAULT_CURRENCY,
  DEFAULT_LOCALE,
  DEFAULT_TIME_ZONE,
  EMPTY_VALUE,
  calendarDay,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatNumber,
  formatPercent,
  formatTime,
  normalizeIntlSpaces,
  today,
} from './format'
import { fromMinorUnits, minorUnitDigits, roundHalfAwayFromZero, toMinorUnits } from './money'

const greek = localeConfig.displayLocale === 'el-GR'

describe('format defaults', () => {
  it('come from the locale config', () => {
    expect(DEFAULT_LOCALE).toBe(localeConfig.displayLocale)
    expect(DEFAULT_CURRENCY).toBe(localeConfig.currency)
    expect(DEFAULT_TIME_ZONE).toBe(localeConfig.timeZone)
  })

  it('format numbers, money and percentages', () => {
    expect(formatNumber(12400)).toBe(greek ? '12.400' : '12,400')
    expect(formatNumber(12400, { compact: true })).toBe(greek ? '12,4\u00A0χιλ.' : '12.4K')
    expect(formatCurrency(1234.5)).toBe(greek ? '1.234,50\u00A0$' : '$1,234.50')
    expect(formatCurrency(1234.5, { currency: 'EUR', locale: 'el-GR' })).toBe('1.234,50\u00A0€')
    expect(formatPercent(0.125)).toBe(greek ? '12,5%' : '12.5%')
    expect(formatNumber(Number.NaN)).toBe(EMPTY_VALUE)
  })
})

describe('dates and times', () => {
  it('S1: never contain the narrow spaces that differ between engines', () => {
    expect(normalizeIntlSpaces('9:30\u202FAM')).toBe('9:30 AM')
    expect(normalizeIntlSpaces('9:30\u2009–\u200910:00')).toBe('9:30 – 10:00')
    const instant = '2026-03-14T09:30:00Z'
    expect(formatTime(instant)).toBe(greek ? '9:30 π.μ.' : '9:30 AM')
    expect(formatDateTime(instant)).toBe(greek ? '14 Μαρ 2026, 9:30 π.μ.' : 'Mar 14, 2026, 9:30 AM')
    for (const text of [formatTime(instant), formatDateTime(instant, { timeStyle: 'long' })]) {
      expect(text).not.toMatch(/[\u202F\u2009]/)
    }
  })

  it('use the app time zone, not the machine zone, when none is passed', () => {
    const lateEvening = '2026-03-14T23:30:00Z'
    expect(formatDate(lateEvening)).toBe(
      formatDate(lateEvening, { timeZone: localeConfig.timeZone }),
    )
    expect(formatDate(lateEvening, { timeZone: 'UTC' })).toBe(
      greek ? '14 Μαρ 2026' : 'Mar 14, 2026',
    )
    expect(formatDate(lateEvening, { timeZone: 'Europe/Athens' })).toBe(
      greek ? '15 Μαρ 2026' : 'Mar 15, 2026',
    )
    expect(formatDate('not a date')).toBe(EMPTY_VALUE)
  })

  it('decide the calendar day in an explicit zone', () => {
    const instant = '2026-12-28T22:30:00Z'
    expect(calendarDay(instant, 'UTC')).toBe('2026-12-28')
    expect(calendarDay(instant, 'Europe/Athens')).toBe('2026-12-29')
    expect(calendarDay(instant, 'America/New_York')).toBe('2026-12-28')
    expect(today(new Date('2026-01-01T00:30:00Z'), 'America/New_York')).toBe('2025-12-31')
    expect(today(new Date('2026-01-01T00:30:00Z'))).toBe(
      calendarDay('2026-01-01T00:30:00Z', localeConfig.timeZone),
    )
  })
})

describe('money', () => {
  it('rounds halves away from zero despite binary noise', () => {
    expect(toMinorUnits(1.005, 'USD')).toBe(101)
    expect(toMinorUnits(-1.005, 'USD')).toBe(-101)
    expect(toMinorUnits(0.1 + 0.2, 'USD')).toBe(30)
    expect(roundHalfAwayFromZero(2.5)).toBe(3)
    expect(roundHalfAwayFromZero(-2.5)).toBe(-3)
    expect(roundHalfAwayFromZero(Number.NaN)).toBe(0)
  })

  it('knows the minor unit of a currency', () => {
    expect(minorUnitDigits('USD')).toBe(2)
    expect(minorUnitDigits('JPY')).toBe(0)
    expect(toMinorUnits(12.5, 'USD')).toBe(1250)
    expect(fromMinorUnits(1250, 'USD')).toBe(12.5)
    expect(toMinorUnits(999.4, 'JPY')).toBe(999)
  })
})
