import { localeConfig } from '@/config/locale'

/**
 * Intl helpers for numbers, currency and dates. Formatters are expensive to build,
 * so each locale + options pair is created once and reused. Locale, currency and time zone
 * defaults come from `src/config/locale.ts`.
 */

export const DEFAULT_LOCALE = localeConfig.displayLocale
export const DEFAULT_CURRENCY = localeConfig.currency
export const DEFAULT_TIME_ZONE = localeConfig.timeZone

/** Read at call time, so the zone in the locale config is the single switch (and tests can move it). */
function appTimeZone(): string {
  return localeConfig.timeZone
}

/** Shown when a value is missing or cannot be formatted. */
export const EMPTY_VALUE = '—'

/**
 * Engines disagree on the space Intl puts inside dates and times: one writes "9:30 AM" with a
 * narrow no-break space (U+202F), another with a plain space, and `formatToParts` can differ from
 * `format` in the same engine. Server and browser would then render different text, which React
 * reports as a hydration error. Every date and time string goes through this so both sides agree.
 */
export function normalizeIntlSpaces(text: string): string {
  return text.replace(/[\u202F\u2009]/g, ' ')
}

const numberFormatters = new Map<string, Intl.NumberFormat>()
const dateFormatters = new Map<string, Intl.DateTimeFormat>()

function getNumberFormatter(locale: string, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = `${locale}|${JSON.stringify(options)}`
  let formatter = numberFormatters.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, options)
    numberFormatters.set(key, formatter)
  }
  return formatter
}

function getDateFormatter(
  locale: string,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  const key = `${locale}|${JSON.stringify(options)}`
  let formatter = dateFormatters.get(key)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, options)
    dateFormatters.set(key, formatter)
  }
  return formatter
}

export interface FormatNumberOptions {
  locale?: string
  /** Short form: 12,400 → "12.4K". */
  compact?: boolean
  minimumFractionDigits?: number
  maximumFractionDigits?: number
}

/** 12400 → "12,400"; with `compact` → "12.4K". */
export function formatNumber(value: number, options: FormatNumberOptions = {}): string {
  if (!Number.isFinite(value)) return EMPTY_VALUE
  const {
    locale = DEFAULT_LOCALE,
    compact = false,
    minimumFractionDigits,
    maximumFractionDigits,
  } = options
  return getNumberFormatter(locale, {
    notation: compact ? 'compact' : 'standard',
    minimumFractionDigits,
    maximumFractionDigits: maximumFractionDigits ?? (compact ? 1 : undefined),
  }).format(value)
}

export interface FormatCurrencyOptions extends FormatNumberOptions {
  /** ISO 4217 code. Defaults to the currency in the locale config. */
  currency?: string
}

/** 1234.5 → "$1,234.50"; with `compact` → "$1.2K". */
export function formatCurrency(value: number, options: FormatCurrencyOptions = {}): string {
  if (!Number.isFinite(value)) return EMPTY_VALUE
  const {
    locale = DEFAULT_LOCALE,
    currency = DEFAULT_CURRENCY,
    compact = false,
    minimumFractionDigits,
    maximumFractionDigits,
  } = options
  return getNumberFormatter(locale, {
    style: 'currency',
    currency,
    notation: compact ? 'compact' : 'standard',
    minimumFractionDigits,
    maximumFractionDigits: maximumFractionDigits ?? (compact ? 1 : undefined),
  }).format(value)
}

export interface FormatPercentOptions {
  locale?: string
  maximumFractionDigits?: number
  /** Always show the sign, for deltas: 0.042 → "+4.2%". */
  signDisplay?: 'auto' | 'always' | 'exceptZero' | 'never'
}

/** Takes a fraction: 0.125 → "12.5%". */
export function formatPercent(value: number, options: FormatPercentOptions = {}): string {
  if (!Number.isFinite(value)) return EMPTY_VALUE
  const { locale = DEFAULT_LOCALE, maximumFractionDigits = 1, signDisplay = 'auto' } = options
  return getNumberFormatter(locale, {
    style: 'percent',
    maximumFractionDigits,
    signDisplay,
  }).format(value)
}

export interface FormatUnitOptions {
  locale?: string
  /** `narrow` → "842ms", `short` → "842 ms", `long` → "842 milliseconds". */
  unitDisplay?: 'narrow' | 'short' | 'long'
  maximumFractionDigits?: number
}

/** A value with a unit Intl knows ("second", "millisecond", "gigabyte"…): 842 → "842ms". */
export function formatUnit(value: number, unit: string, options: FormatUnitOptions = {}): string {
  if (!Number.isFinite(value)) return EMPTY_VALUE
  const { locale = DEFAULT_LOCALE, unitDisplay = 'narrow', maximumFractionDigits = 0 } = options
  return getNumberFormatter(locale, {
    style: 'unit',
    unit,
    unitDisplay,
    maximumFractionDigits,
  }).format(value)
}

/** Whole seconds as minutes and seconds: 154 → "2m 34s". */
export function formatDuration(
  seconds: number,
  options: Pick<FormatUnitOptions, 'locale'> = {},
): string {
  if (!Number.isFinite(seconds)) return EMPTY_VALUE
  const total = Math.max(0, Math.round(seconds))
  const minutes = Math.floor(total / 60)
  const rest = formatUnit(total % 60, 'second', options)
  return minutes > 0 ? `${formatUnit(minutes, 'minute', options)} ${rest}` : rest
}

export type DateInput = Date | string | number

export interface FormatDateOptions {
  locale?: string
  dateStyle?: 'full' | 'long' | 'medium' | 'short'
  /** IANA zone. Defaults to the app time zone in the locale config, never the machine's zone. */
  timeZone?: string
}

export interface FormatDateTimeOptions extends FormatDateOptions {
  timeStyle?: 'full' | 'long' | 'medium' | 'short'
}

function toDate(value: DateInput): Date | null {
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

const CALENDAR_DAY = /^\d{4}-\d{2}-\d{2}$/

/**
 * A bare "2026-03-14" names a calendar day, not an instant: it has no time and no zone. It is read
 * as UTC midnight and written in UTC, so it shows as March 14 whatever the app time zone is.
 * Everything else (a Date, a timestamp, an ISO date-time) is an instant and is written in `timeZone`.
 */
function zoneFor(value: DateInput, timeZone: string): string {
  return typeof value === 'string' && CALENDAR_DAY.test(value) ? 'UTC' : timeZone
}

/** "2026-03-14" → "Mar 14, 2026". */
export function formatDate(value: DateInput, options: FormatDateOptions = {}): string {
  const date = toDate(value)
  if (!date) return EMPTY_VALUE
  const { locale = DEFAULT_LOCALE, dateStyle = 'medium', timeZone = appTimeZone() } = options
  return normalizeIntlSpaces(
    getDateFormatter(locale, { dateStyle, timeZone: zoneFor(value, timeZone) }).format(date),
  )
}

/** "2026-03-14T09:30:00Z" → "Mar 14, 2026, 9:30 AM". */
export function formatDateTime(value: DateInput, options: FormatDateTimeOptions = {}): string {
  const date = toDate(value)
  if (!date) return EMPTY_VALUE
  const {
    locale = DEFAULT_LOCALE,
    dateStyle = 'medium',
    timeStyle = 'short',
    timeZone = appTimeZone(),
  } = options
  return normalizeIntlSpaces(
    getDateFormatter(locale, { dateStyle, timeStyle, timeZone }).format(date),
  )
}

const FILE_SIZE_UNITS = ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte'] as const

/** Bytes in decimal units: 824000 → "824 kB", 1400000000 → "1.4 GB". */
export function formatFileSize(bytes: number, options: { locale?: string } = {}): string {
  if (!Number.isFinite(bytes) || bytes < 0) return EMPTY_VALUE
  const { locale = DEFAULT_LOCALE } = options
  const index =
    bytes < 1 ? 0 : Math.min(Math.floor(Math.log10(bytes) / 3), FILE_SIZE_UNITS.length - 1)
  const value = bytes / 1000 ** index
  return getNumberFormatter(locale, {
    style: 'unit',
    unit: FILE_SIZE_UNITS[index] ?? 'byte',
    unitDisplay: 'short',
    maximumFractionDigits: index > 0 && value < 10 ? 1 : 0,
  }).format(value)
}

export interface FormatDatePartsOptions {
  locale?: string
  /** IANA zone. Defaults to the app time zone in the locale config, never the machine's zone. */
  timeZone?: string
}

export type DateParts = Pick<
  Intl.DateTimeFormatOptions,
  'weekday' | 'day' | 'month' | 'year' | 'hour' | 'minute'
>

/** Picks the parts to show: `{ month: 'long', year: 'numeric' }` → "March 2026"; `{ weekday: 'short' }` → "Sat". */
export function formatDateParts(
  value: DateInput,
  parts: DateParts,
  options: FormatDatePartsOptions = {},
): string {
  const date = toDate(value)
  if (!date) return EMPTY_VALUE
  const { locale = DEFAULT_LOCALE, timeZone = appTimeZone() } = options
  return normalizeIntlSpaces(
    getDateFormatter(locale, { ...parts, timeZone: zoneFor(value, timeZone) }).format(date),
  )
}

/** "2026-03-14T09:30:00Z" → "9:30 AM". */
export function formatTime(value: DateInput, options: FormatDatePartsOptions = {}): string {
  return formatDateParts(value, { hour: 'numeric', minute: '2-digit' }, options)
}

/**
 * The calendar day ("2026-03-14") an instant falls on in the app time zone. Day boundaries are
 * decided here, in one zone, so the server and every browser agree on what "today" is.
 */
export function calendarDay(value: DateInput, timeZone: string = appTimeZone()): string {
  if (typeof value === 'string' && CALENDAR_DAY.test(value)) return value
  const date = toDate(value)
  if (!date) return EMPTY_VALUE
  const parts = getDateFormatter('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone,
  }).formatToParts(date)
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? ''
  return `${part('year')}-${part('month')}-${part('day')}`
}

/** Today's calendar day in the app time zone. Pass `now` in tests. */
export function today(now: DateInput = new Date(), timeZone: string = appTimeZone()): string {
  return calendarDay(now, timeZone)
}

/** "Today" or "Yesterday" when `day` (YYYY-MM-DD) is that, relative to `todayDay`; otherwise `null`. */
export function relativeDayLabel(day: string, todayDay: string): 'Today' | 'Yesterday' | null {
  if (day === todayDay) return 'Today'
  const previous = new Date(`${todayDay}T00:00:00Z`)
  if (Number.isNaN(previous.getTime())) return null
  previous.setUTCDate(previous.getUTCDate() - 1)
  return previous.toISOString().slice(0, 10) === day ? 'Yesterday' : null
}

/** Short name of the app time zone at that instant: "UTC", "GMT+2", "EST". Use it to label a time. */
export function formatTimeZoneName(
  value: DateInput = new Date(),
  options: FormatDatePartsOptions = {},
): string {
  const date = toDate(value)
  if (!date) return EMPTY_VALUE
  const { locale = DEFAULT_LOCALE, timeZone = appTimeZone() } = options
  return (
    getDateFormatter(locale, { timeZone, timeZoneName: 'short' })
      .formatToParts(date)
      .find((part) => part.type === 'timeZoneName')?.value ?? timeZone
  )
}

/** A wall-clock time with no date and no zone, as a calendar event has: "09:30" → "9:30 AM". */
export function formatClockTime(time: string, options: { locale?: string } = {}): string {
  return formatTime(`1970-01-01T${time.length === 5 ? `${time}:00` : time}Z`, {
    ...options,
    timeZone: 'UTC',
  })
}

/** List stamp of a message: its time when it was sent on `todayDay` (app time zone), else its date. */
export function formatMessageStamp(sentAt: DateInput, todayDay: string): string {
  return calendarDay(sentAt) === todayDay
    ? formatTime(sentAt)
    : formatDate(sentAt, { dateStyle: 'short' })
}
