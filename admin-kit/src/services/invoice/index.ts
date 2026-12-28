import {
  fromMinorUnits,
  roundedProduct,
  minorUnitDigits,
  checkedMinor,
  AmountRangeError,
  MAX_MINOR_UNITS,
  toMinorUnits,
} from '@/lib/money'

import * as data from './data'
import type {
  InvoiceDraft,
  InvoiceKind,
  InvoiceLineItem,
  InvoiceTemplate,
  InvoiceTotals,
} from './types'

export * from './types'
export * from './validation'
export { issuer } from './data'

/** Mock invoice service: one starting template per invoice type. Nothing is saved. */

export async function getInvoiceTemplate(kind: InvoiceKind): Promise<InvoiceTemplate> {
  return data.templates[kind]
}

/** Amount of one line: quantity × unit price, rounded to the currency's minor unit. */
export function calculateLineAmount(
  item: Pick<InvoiceLineItem, 'quantity' | 'unitPrice'>,
  currency?: string,
): number {
  return fromMinorUnits(
    roundedProduct(item.quantity, item.unitPrice, minorUnitDigits(currency)),
    currency,
  )
}

/**
 * Subtotal → discount (never more than the subtotal) → tax on the discounted amount → total.
 * Each line, the discount and the tax are rounded to the minor unit once (halves away from zero)
 * and then added as whole minor units, so `total` is exactly `subtotal − discount + tax` as printed.
 */
export function calculateInvoiceTotals(
  draft: Pick<InvoiceDraft, 'items' | 'discount' | 'taxRate'>,
  currency?: string,
): InvoiceTotals {
  const lines = draft.items.map((item) =>
    roundedProduct(item.quantity, item.unitPrice, minorUnitDigits(currency)),
  )
  const subtotal = lines.reduce((sum, line) => checkedMinor(sum + line), 0)
  const rawDiscount =
    draft.discount.type === 'percent'
      ? roundedProduct(subtotal, draft.discount.value)
      : toMinorUnits(draft.discount.value, currency)
  const discount = Math.min(Math.max(rawDiscount, 0), Math.max(subtotal, 0))
  const tax = roundedProduct(subtotal - discount, draft.taxRate)
  return {
    lineAmounts: lines.map((line) => fromMinorUnits(line, currency)),
    subtotal: fromMinorUnits(subtotal, currency),
    discount: fromMinorUnits(discount, currency),
    tax: fromMinorUnits(tax, currency),
    total: fromMinorUnits(subtotal - discount + tax, currency),
  }
}

export function checkInvoiceAmounts(
  draft: Pick<InvoiceDraft, 'items' | 'discount' | 'taxRate'>,
  currency: string,
): string | null {
  try {
    calculateInvoiceTotals(draft, currency)
    return null
  } catch (error) {
    if (!(error instanceof AmountRangeError)) throw error
    const limit = fromMinorUnits(MAX_MINOR_UNITS, currency)
    return (
      'Reduce the amounts. Each line, subtotal, discount, tax and total must fit within ' +
      limit +
      ' ' +
      currency +
      '.'
    )
  }
}

export function displayableLineAmount(item: InvoiceLineItem, currency: string): number | null {
  try {
    return calculateLineAmount(item, currency)
  } catch (error) {
    if (error instanceof AmountRangeError) return null
    throw error
  }
}
