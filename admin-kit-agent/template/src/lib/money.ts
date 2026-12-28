import { localeConfig } from '@/config/locale'

/**
 * Money arithmetic in minor units (cents). Amounts are converted to whole minor units once, added
 * and subtracted as integers, and converted back only to be shown, so a total always equals the
 * sum of the lines printed above it.
 */

const digitsCache = new Map<string, number>()

/** Fraction digits of a currency: 2 for USD and EUR, 0 for JPY, 3 for KWD. */
export function minorUnitDigits(currency: string = localeConfig.currency): number {
  let digits = digitsCache.get(currency)
  if (digits === undefined) {
    digits =
      new Intl.NumberFormat('en-US', { style: 'currency', currency }).resolvedOptions()
        .maximumFractionDigits ?? 2
    digitsCache.set(currency, digits)
  }
  return digits
}

// Keep amounts within the 15 significant decimal digits supported by the input
// and output layers. Intermediate products use exact integer arithmetic.
export const MAX_MINOR_UNITS = 999_999_999_999_999
export class AmountRangeError extends RangeError {}

export function checkedMinor(value: number): number {
  if (!Number.isSafeInteger(value) || Math.abs(value) > MAX_MINOR_UNITS)
    throw new AmountRangeError('Amount exceeds the supported range.')
  return value
}

/** Multiply the decimal representations before rounding once, halves away from zero. */
export function roundedProduct(a: number, b: number, places = 0): number {
  let product = 1n
  let exponent = places
  for (const value of [a, b]) {
    if (!Number.isFinite(value)) throw new AmountRangeError('Enter a finite number.')
    const [base = '0', power = '0'] = String(value).split('e')
    const [whole, fraction = ''] = base.split('.')
    product *= BigInt(whole + fraction)
    exponent += Number(power) - fraction.length
  }
  const scale = 10n ** BigInt(Math.abs(exponent))
  const magnitude = product < 0n ? -product : product
  const rounded = exponent >= 0 ? magnitude * scale : (magnitude + scale / 2n) / scale
  return checkedMinor(Number(product < 0n ? -rounded : rounded))
}

export function roundHalfAwayFromZero(value: number): number {
  return Number.isFinite(value) ? roundedProduct(value, 1) : 0
}

export function toMinorUnits(amount: number, currency: string = localeConfig.currency): number {
  return roundedProduct(amount, 1, minorUnitDigits(currency))
}

export function fromMinorUnits(minor: number, currency: string = localeConfig.currency): number {
  return checkedMinor(minor) / 10 ** minorUnitDigits(currency)
}
