import { localeConfig } from '@/config/locale'

/**
 * Reads a number a person typed or pasted. Pure: no DOM, no React.
 *
 * The rules, in order:
 *
 * 1. Surrounding spaces, one leading sign and the field's own symbols (its currency symbol or code,
 *    "%", its unit) are ignored. Any other character makes the text invalid.
 * 2. Separators the person wrote are judged against every locale in `inputLocales`
 *    (`separators: 'typed'`):
 *    - two different separators: the last one is the decimal separator and may appear once; the other
 *      must split the whole part into groups of three ("1.234,56" and "1,234.56" are both 1234.56);
 *    - one separator, repeated: it groups thousands ("1.234.567" is 1234567);
 *    - one separator, once, not followed by exactly three digits: it is the decimal separator
 *      ("12,50", "12.50", "0,01", "0.125" and "1234,567" are decimals);
 *    - one separator, once, with one to three digits before it and exactly three after it
 *      ("1,234", "1.234"): one accepted locale reads it as a thousand and another as a decimal.
 *      Nothing in the text says which was meant and the two readings differ a thousandfold, so it is
 *      refused. Writing it without the separator, or with decimals, removes the doubt.
 * 3. Separators that the field's own formatter wrote and the person never touched
 *    (`separators: 'display'`) keep the meaning the formatter gave them, so editing a digit of
 *    "1,500" does not make it ambiguous.
 * 4. The number must already fit the field: inside `minValue`/`maxValue`, on the `step` grid and
 *    within the fraction digits the field can show. It is never clamped, snapped or rounded here,
 *    because each of those would change the amount without the person asking.
 *
 * Every refusal carries a message for the person; the caller keeps the previous value.
 */

export type NumberInputErrorCode =
  'invalid' | 'ambiguous' | 'grouping' | 'range' | 'precision' | 'step' | 'tooLong'

export interface NumberInputError {
  code: NumberInputErrorCode
  /** Sentence for the person, in the interface language. */
  message: string
}

export type NumberInputResult =
  | { status: 'empty' }
  | {
      status: 'valid'
      /** The number in the field's value units (a "12,5" typed in a percent field is 0.125). */
      value: number
      /** What was typed, as a plain decimal with "." and no grouping ("12.5" for that percent). */
      canonical: string
    }
  | { status: 'invalid'; error: NumberInputError }

export interface NumberInputOptions {
  /** Conventions accepted for separators the person wrote. Defaults to the locale config. */
  inputLocales?: readonly string[]
  /** Locale the field formats its own value in. Defaults to the locale config. */
  displayLocale?: string
  /** Who wrote the separators in the text: the person (default) or only the field's formatter. */
  separators?: 'typed' | 'display'
  /** The field's format: decides the symbols to ignore, percent scaling and fraction digits. */
  formatOptions?: Intl.NumberFormatOptions
  minValue?: number
  maxValue?: number
  step?: number
}

interface Separators {
  decimal: string
  group: string
}

const MAX_SIGNIFICANT_DIGITS = 15
const MINUS_SIGNS = '-\u2212'
/** Bidi marks and isolates that Intl adds around some formats; they carry no meaning here. */
const INVISIBLE_MARKS = /[\u200E\u200F\u061C\u2066-\u2069]/g

const separatorCache = new Map<string, Separators>()
const affixCache = new Map<string, readonly string[]>()

/** Fold full-width ASCII and spacing only. NFKC also turns footnotes like ² into prices. */
function normalize(text: string): string {
  return text
    .replace(/[\uFF01-\uFF5E]/g, (digit) => String.fromCharCode(digit.charCodeAt(0) - 0xfee0))
    .replace(/[\u00A0\u202F]/g, ' ')
    .replace(INVISIBLE_MARKS, '')
    .replace(/\u2019/g, "'")
}

/** The decimal and group separators a locale writes, e.g. "." and "," for en-US. */
export function getSeparators(locale: string): Separators {
  let separators = separatorCache.get(locale)
  if (!separators) {
    const parts = new Intl.NumberFormat(locale, {
      useGrouping: true,
      minimumFractionDigits: 1,
      numberingSystem: 'latn',
    }).formatToParts(1234567.5)
    separators = {
      decimal: normalize(parts.find((part) => part.type === 'decimal')?.value ?? '.'),
      group: normalize(parts.find((part) => part.type === 'group')?.value ?? ''),
    }
    separatorCache.set(locale, separators)
  }
  return separators
}

function separatorChars(locales: readonly string[]): string[] {
  const chars = new Set<string>()
  for (const locale of locales) {
    const { decimal, group } = getSeparators(locale)
    chars.add(decimal)
    if (group) chars.add(group)
  }
  return [...chars]
}

/** True when the text holds a character that some listed locale uses as a number separator. */
export function hasNumberSeparator(text: string, locales: readonly string[]): boolean {
  const normalized = normalize(text)
  return separatorChars(locales).some((char) => normalized.includes(char))
}

/** "1234.5" → the same number written with the locale's decimal separator and no grouping. */
export function toLocaleNumberText(canonical: string, locale: string): string {
  return canonical.replace('.', getSeparators(locale).decimal)
}

/** Symbols the field's own format prints around the digits, lower-cased, longest first. */
function getAffixes(
  locales: readonly string[],
  formatOptions: Intl.NumberFormatOptions,
): readonly string[] {
  const key = `${locales.join(',')}|${JSON.stringify(formatOptions)}`
  let affixes = affixCache.get(key)
  if (!affixes) {
    const found = new Set<string>()
    const variants: Intl.NumberFormatOptions[] =
      formatOptions.style === 'currency'
        ? (['symbol', 'narrowSymbol', 'code'] as const).map((currencyDisplay) => ({
            ...formatOptions,
            currencyDisplay,
          }))
        : [formatOptions]
    for (const locale of locales) {
      for (const options of variants) {
        for (const part of new Intl.NumberFormat(locale, options).formatToParts(1)) {
          if (
            part.type === 'currency' ||
            part.type === 'percentSign' ||
            part.type === 'unit' ||
            part.type === 'literal'
          ) {
            const value = normalize(part.value).trim().toLowerCase()
            if (value) found.add(value)
          }
        }
      }
    }
    affixes = [...found].sort((a, b) => b.length - a.length)
    affixCache.set(key, affixes)
  }
  return affixes
}

/** Removes spaces, the field's symbols and one leading sign; a second sign stays and fails later. */
function stripAffixes(
  text: string,
  affixes: readonly string[],
): { body: string; negative: boolean; signSeen: boolean } {
  let body = text.trim()
  let negative = false
  let signSeen = false
  let affixSeen = false
  for (;;) {
    const before = body
    const first = body.charAt(0)
    if (!signSeen && first !== '' && (MINUS_SIGNS.includes(first) || first === '+')) {
      negative = first !== '+'
      signSeen = true
      body = body.slice(1)
    }
    const lower = body.toLowerCase()
    for (const affix of affixes) {
      if (affixSeen) break
      if (lower.startsWith(affix)) {
        affixSeen = true
        body = body.slice(affix.length)
        break
      }
      if (lower.endsWith(affix)) {
        affixSeen = true
        body = body.slice(0, body.length - affix.length)
        break
      }
    }
    body = body.trim()
    if (body === before) return { body, negative, signSeen }
  }
}

function isDigits(text: string): boolean {
  return /^[0-9]+$/.test(text)
}

/** "1", "234", "567": a first group of one to three digits that does not start with 0, then threes. */
function isGrouped(groups: readonly string[]): boolean {
  const [first, ...rest] = groups
  return (
    first !== undefined &&
    /^[1-9][0-9]{0,2}$/.test(first) &&
    rest.every((group) => /^[0-9]{3}$/.test(group))
  )
}

interface Digits {
  whole: string
  fraction: string
}

type Reading = Digits | { code: 'invalid' | 'grouping' } | { code: 'ambiguous'; whole: string }

function readDisplaySeparators(body: string, display: Separators): Reading {
  const withoutGroups = display.group ? body.split(display.group).join('') : body
  const [whole = '', fraction = '', ...extra] = withoutGroups.split(display.decimal)
  if (extra.length > 0) return { code: 'grouping' }
  if ((whole !== '' && !isDigits(whole)) || (fraction !== '' && !isDigits(fraction))) {
    return { code: 'invalid' }
  }
  return { whole, fraction }
}

function readTypedSeparators(body: string, locales: readonly Separators[]): Reading {
  const chars = [...new Set(locales.flatMap(({ decimal, group }) => [decimal, group]))].filter(
    (char) => char !== '',
  )
  const used = chars.filter((char) => body.includes(char))
  const digitsOnly = chars.reduce((text, char) => text.split(char).join(''), body)
  if (digitsOnly !== '' && !isDigits(digitsOnly)) return { code: 'invalid' }

  if (used.length === 0) return { whole: body, fraction: '' }
  if (used.length > 2) return { code: 'grouping' }

  if (used.length === 2) {
    const [a = '', b = ''] = used
    const decimal = body.lastIndexOf(a) > body.lastIndexOf(b) ? a : b
    const group = decimal === a ? b : a
    const known = locales.some((locale) => locale.decimal === decimal && locale.group === group)
    const [whole = '', fraction = '', ...extra] = body.split(decimal)
    if (!known || extra.length > 0 || !isGrouped(whole.split(group)) || fraction.includes(group)) {
      return { code: 'grouping' }
    }
    return { whole: whole.split(group).join(''), fraction }
  }

  const [char = ''] = used
  const pieces = body.split(char)
  const groups = locales.some((locale) => locale.group === char)
  const decimals = locales.some((locale) => locale.decimal === char)

  if (pieces.length > 2) {
    return groups && isGrouped(pieces)
      ? { whole: pieces.join(''), fraction: '' }
      : { code: 'grouping' }
  }

  const [before = '', after = ''] = pieces
  const asGroup = groups && isGrouped([before, after])
  if (asGroup && decimals) return { code: 'ambiguous', whole: before + after }
  if (asGroup) return { whole: before + after, fraction: '' }
  if (decimals) return { whole: before, fraction: after }
  return { code: 'grouping' }
}

function decimalPlaces(value: number): number {
  const text = String(value)
  const exponent = text.indexOf('e-')
  if (exponent !== -1) {
    return Number(text.slice(exponent + 2)) + (text.slice(0, exponent).split('.')[1]?.length ?? 0)
  }
  return text.split('.')[1]?.length ?? 0
}

/** Whether `value` is `base` plus a whole number of steps, compared as integers to avoid float drift. */
function isOnStep(value: number, base: number, step: number): boolean {
  const places = Math.min(
    Math.max(decimalPlaces(value), decimalPlaces(base), decimalPlaces(step)),
    MAX_SIGNIFICANT_DIGITS,
  )
  const factor = 10 ** places
  const scaledStep = Math.round(step * factor)
  return (
    scaledStep > 0 && (Math.round(value * factor) - Math.round(base * factor)) % scaledStep === 0
  )
}

/** Moves the decimal point of a plain decimal string to the left: ("12.5", 2) → "0.125". */
function shiftDecimalLeft(canonical: string, places: number): string {
  if (places === 0) return canonical
  const negative = canonical.startsWith('-')
  const [whole = '', fraction = ''] = (negative ? canonical.slice(1) : canonical).split('.')
  const padded = whole.padStart(places + 1, '0')
  return `${negative ? '-' : ''}${padded.slice(0, -places)}.${padded.slice(-places)}${fraction}`
}

function quote(raw: string): string {
  const text = raw.trim()
  return `“${text.length > 24 ? `${text.slice(0, 24)}…` : text}”`
}

function invalid(code: NumberInputErrorCode, message: string): NumberInputResult {
  return { status: 'invalid', error: { code, message } }
}

/** Reads `raw` by the rules at the top of this file. Never throws; never guesses. */
export function parseNumberInput(raw: string, options: NumberInputOptions = {}): NumberInputResult {
  const {
    inputLocales = localeConfig.numberInputLocales,
    displayLocale = localeConfig.displayLocale,
    separators = 'typed',
    formatOptions = {},
    minValue,
    maxValue,
    step,
  } = options

  const formatter = new Intl.NumberFormat(displayLocale, formatOptions)
  const accepted = separators === 'display' ? [displayLocale] : inputLocales
  const acceptedSeparators = accepted.map(getSeparators)
  const examples = [
    ...new Set(
      accepted.map((locale) =>
        new Intl.NumberFormat(locale, { minimumFractionDigits: 2 }).format(1234.56),
      ),
    ),
  ].join(' or ')
  const decimalExamples = [
    ...new Set(acceptedSeparators.map(({ decimal }) => `12${decimal}50`)),
  ].join(' or ')

  // Never join two runs of digits separated by invisible formatting controls.
  if (/[0-9０-９][\u200E\u200F\u061C\u2066-\u2069]+[0-9０-９]/u.test(raw)) {
    return invalid(
      'invalid',
      'Remove invisible characters between digits and enter the number again.',
    )
  }
  const text = normalize(raw)
  if (text.trim() === '') return { status: 'empty' }

  const { body, negative, signSeen } = stripAffixes(
    text,
    getAffixes([displayLocale, ...inputLocales], formatOptions),
  )
  if (body === '') {
    return signSeen
      ? invalid(
          'invalid',
          `${quote(raw)} is not a number. Type digits, for example ${decimalExamples}.`,
        )
      : { status: 'empty' }
  }

  const reading =
    separators === 'display'
      ? readDisplaySeparators(body, getSeparators(displayLocale))
      : readTypedSeparators(body, acceptedSeparators)

  if ('code' in reading) {
    if (reading.code === 'ambiguous') {
      const maximumFractionDigits = formatter.resolvedOptions().maximumFractionDigits ?? 0
      const smaller =
        maximumFractionDigits >= 3 ? `, or add a digit (${body}0) for the smaller number` : ''
      return invalid(
        'ambiguous',
        `${quote(raw)} could mean ${reading.whole} or ${shiftDecimalLeft(reading.whole, 3)}, so it was not accepted. Type ${reading.whole} without a separator${smaller}.`,
      )
    }
    return reading.code === 'grouping'
      ? invalid(
          'grouping',
          `The separators in ${quote(raw)} do not form a number. Write it like ${examples}, or without thousands separators.`,
        )
      : invalid(
          'invalid',
          `${quote(raw)} is not a number. Type digits, for example ${decimalExamples}.`,
        )
  }

  if (reading.whole === '' && reading.fraction === '') {
    return invalid(
      'invalid',
      `${quote(raw)} is not a number. Type digits, for example ${decimalExamples}.`,
    )
  }

  const whole = reading.whole.replace(/^0+(?=[0-9])/, '') || '0'
  const fraction = reading.fraction.replace(/0+$/, '')
  if ((whole === '0' ? 0 : whole.length) + fraction.length > MAX_SIGNIFICANT_DIGITS) {
    return invalid(
      'tooLong',
      `${quote(raw)} has too many digits. Use ${MAX_SIGNIFICANT_DIGITS} or fewer.`,
    )
  }

  const isZero = whole === '0' && fraction === ''
  const canonical = `${negative && !isZero ? '-' : ''}${whole}${fraction ? `.${fraction}` : ''}`

  const { maximumFractionDigits = 0, style } = formatter.resolvedOptions()
  if (fraction.length > maximumFractionDigits) {
    return invalid(
      'precision',
      maximumFractionDigits === 0
        ? 'Enter a whole number, without decimals.'
        : `Use at most ${maximumFractionDigits} decimal ${maximumFractionDigits === 1 ? 'place' : 'places'}.`,
    )
  }

  const value = Number(shiftDecimalLeft(canonical, style === 'percent' ? 2 : 0))
  const hasMin = minValue !== undefined && !Number.isNaN(minValue)
  const hasMax = maxValue !== undefined && !Number.isNaN(maxValue)
  if ((hasMin && value < minValue) || (hasMax && value > maxValue)) {
    if (hasMin && hasMax) {
      return invalid(
        'range',
        `Enter a value from ${formatter.format(minValue)} to ${formatter.format(maxValue)}.`,
      )
    }
    return invalid(
      'range',
      hasMin
        ? `Enter ${formatter.format(minValue)} or more.`
        : `Enter ${formatter.format(maxValue ?? 0)} or less.`,
    )
  }

  if (step !== undefined && step > 0 && !isOnStep(value, hasMin ? minValue : 0, step)) {
    return invalid(
      'step',
      step === 1 && (!hasMin || Number.isInteger(minValue))
        ? 'Enter a whole number, without decimals.'
        : `Enter a multiple of ${formatter.format(step)}.`,
    )
  }

  return { status: 'valid', value, canonical }
}
