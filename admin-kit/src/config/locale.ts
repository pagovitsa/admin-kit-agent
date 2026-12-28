/**
 * The one place that decides language, number and date conventions for the whole app.
 * Providers, `src/lib/format.ts`, the number parser and every numeric or date field read it;
 * nothing else should hard-code a locale, a currency or a time zone.
 */
export interface LocaleConfig {
  /** Language of the interface copy and of React Aria's built-in strings ("Increase", "month"…). */
  interfaceLocale: string
  /** How numbers, money, dates and times are written, in read-only text and inside fields. */
  displayLocale: string
  /**
   * Conventions a person may type a number in. "12,50" and "12.50" are both read as twelve and a half
   * when a comma-decimal and a point-decimal locale are listed. A number that the listed conventions
   * read differently ("1,234") is refused, never guessed: see `src/lib/number-input.ts`.
   */
  numberInputLocales: readonly string[]
  /** ISO 4217 code used when a caller does not name a currency. */
  currency: string
  /**
   * IANA zone in which the app decides what "today" is and writes dates and times. It is the same on
   * the server and in every browser, so server and client render the same text. The demo data is
   * stamped in UTC.
   */
  timeZone: string
}

export const localeConfig: LocaleConfig = {
  interfaceLocale: 'en-US',
  displayLocale: 'en-US',
  numberInputLocales: ['en-US', 'el-GR'],
  currency: 'USD',
  timeZone: 'UTC',
}
