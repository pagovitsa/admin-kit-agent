import { describe, expect, it } from 'vitest'

import { parseNumberInput } from '@/lib/number-input'
import { templates } from './data'
import {
  calculateInvoiceTotals,
  calculateLineAmount,
  getInvoiceIssues,
  isIsoDate,
  validateInvoiceDates,
  type InvoiceDraft,
} from './index'

type Sums = Pick<InvoiceDraft, 'items' | 'discount' | 'taxRate'>

function line(quantity: number, unitPrice: number, id = `${quantity}x${unitPrice}`) {
  return { id, description: '', quantity, unitPrice }
}

const cents = (amount: number) => Math.round(amount * 100)

describe('calculateInvoiceTotals', () => {
  it('matches the audited payment example: 7,540 with 20% tax', () => {
    const items = [line(1, 4800), line(15, 96), line(2, 650)]
    const at = (discount: Sums['discount']) =>
      calculateInvoiceTotals({ items, discount, taxRate: 0.2 }, 'USD').total
    expect(at({ type: 'percent', value: 0.1 })).toBe(8143.2)
    expect(at({ type: 'percent', value: 0.15 })).toBe(7690.8)
    expect(at({ type: 'fixed', value: 100 })).toBe(8928)
  })

  it('computes both demo templates', () => {
    expect(calculateInvoiceTotals(templates.payment.draft, 'USD')).toEqual({
      lineAmounts: [4800, 1440, 1300],
      subtotal: 7540,
      discount: 754,
      tax: 1357.2,
      total: 8143.2,
    })
    expect(calculateInvoiceTotals(templates.business.draft, 'USD')).toEqual({
      lineAmounts: [4350, 8640, 980],
      subtotal: 13970,
      discount: 500,
      tax: 2694,
      total: 16164,
    })
  })

  it('rounds each part once, so the printed parts add up to the printed total', () => {
    const totals = calculateInvoiceTotals(
      { items: [line(1, 10.05)], discount: { type: 'percent', value: 0.1 }, taxRate: 0.2 },
      'USD',
    )
    expect(totals).toEqual({
      lineAmounts: [10.05],
      subtotal: 10.05,
      discount: 1.01,
      tax: 1.81,
      total: 10.85,
    })
    expect(cents(totals.subtotal) - cents(totals.discount) + cents(totals.tax)).toBe(
      cents(totals.total),
    )
  })

  it('adds lines without floating-point drift', () => {
    const totals = calculateInvoiceTotals(
      {
        items: [line(1, 0.1), line(1, 0.2), line(3, 0.1)],
        discount: { type: 'fixed', value: 0 },
        taxRate: 0,
      },
      'USD',
    )
    expect(totals.subtotal).toBe(0.6)
    expect(totals.total).toBe(0.6)
    expect(totals.lineAmounts).toEqual([0.1, 0.2, 0.3])
  })

  it('rounds a half cent away from zero on each line', () => {
    expect(calculateLineAmount(line(3, 0.335), 'USD')).toBe(1.01)
    expect(calculateLineAmount(line(1.5, 0.01), 'USD')).toBe(0.02)
    const totals = calculateInvoiceTotals(
      {
        items: [line(3, 0.335), line(3, 0.335)],
        discount: { type: 'fixed', value: 0 },
        taxRate: 0,
      },
      'USD',
    )
    expect(totals.subtotal).toBe(2.02)
  })

  it('never discounts more than the subtotal or less than nothing', () => {
    const items = [line(1, 50)]
    expect(
      calculateInvoiceTotals(
        { items, discount: { type: 'fixed', value: 80 }, taxRate: 0.2 },
        'USD',
      ),
    ).toMatchObject({ discount: 50, tax: 0, total: 0 })
    expect(
      calculateInvoiceTotals({ items, discount: { type: 'fixed', value: -5 }, taxRate: 0 }, 'USD'),
    ).toMatchObject({ discount: 0, total: 50 })
    expect(
      calculateInvoiceTotals(
        { items: [], discount: { type: 'percent', value: 0.1 }, taxRate: 0.2 },
        'USD',
      ),
    ).toEqual({ lineAmounts: [], subtotal: 0, discount: 0, tax: 0, total: 0 })
  })

  it('uses the minor unit of the currency', () => {
    const totals = calculateInvoiceTotals(
      { items: [line(3, 333)], discount: { type: 'percent', value: 0.15 }, taxRate: 0.1 },
      'JPY',
    )
    expect(totals).toEqual({
      lineAmounts: [999],
      subtotal: 999,
      discount: 150,
      tax: 85,
      total: 934,
    })
  })
})

describe('invoice dates', () => {
  it('accepts a due date on or after the issue date', () => {
    expect(validateInvoiceDates('2026-12-28', '2027-01-27')).toBeNull()
    expect(validateInvoiceDates('2026-12-28', '2026-12-28')).toBeNull()
    expect(getInvoiceIssues(templates.payment.draft)).toEqual([])
    expect(getInvoiceIssues(templates.business.draft)).toEqual([])
  })

  it('S7: refuses a due date before the issue date', () => {
    expect(validateInvoiceDates('2027-12-28', '2027-01-27')).toMatchObject({ field: 'dueDate' })
    expect(validateInvoiceDates('2026-12-28', '2026-12-27')).toMatchObject({ field: 'dueDate' })
    expect(getInvoiceIssues({ issueDate: '2027-12-28', dueDate: '2027-01-27' })).toHaveLength(1)
  })

  it('refuses dates that are missing or not real days', () => {
    expect(validateInvoiceDates('', '2026-12-28')).toMatchObject({ field: 'issueDate' })
    expect(validateInvoiceDates('2026-12-28', '2026-02-30')).toMatchObject({ field: 'dueDate' })
    expect(isIsoDate('2028-02-29')).toBe(true)
    expect(isIsoDate('2027-02-29')).toBe(false)
    expect(isIsoDate('28/12/2026')).toBe(false)
  })
})

describe('Κ1 invoice arithmetic across input formats', () => {
  it.each(['12,50', '12.50', 'USD 12,50', '$12.50'])(
    'commits %s as 1250 cents in the audited invoice',
    (text) => {
      const price = parseNumberInput(text, {
        formatOptions: { style: 'currency', currency: 'USD' },
        minValue: 0,
      })
      if (price.status !== 'valid') throw new Error('Rejected a valid price')
      const draft = templates.payment.draft
      const items = draft.items.map((row, index) =>
        index === 0 ? { ...row, unitPrice: price.value } : row,
      )
      expect(calculateInvoiceTotals({ ...draft, items }, 'USD')).toEqual({
        lineAmounts: [12.5, 1440, 1300],
        subtotal: 2752.5,
        discount: 275.25,
        tax: 495.45,
        total: 2972.7,
      })
    },
  )

  it('rounds a fractional tax and discount at the minor unit of a three-decimal currency', () => {
    expect(
      calculateInvoiceTotals(
        { items: [line(1, 1.005)], discount: { type: 'percent', value: 0.1 }, taxRate: 0.125 },
        'KWD',
      ),
    ).toEqual({
      lineAmounts: [1.005],
      subtotal: 1.005,
      discount: 0.101,
      tax: 0.113,
      total: 1.017,
    })
  })
})

describe('A4 exact arithmetic with explicit output limits', () => {
  const sums = (items: Sums['items'], taxRate = 0): Sums => ({
    items,
    taxRate,
    discount: { type: 'fixed', value: 0 },
  })
  it.each([
    [3, 9999999999999.99],
    [123456789012345, 99.99],
  ])('rejects a line beyond the limit %s × %s', (qty, price) => {
    expect(() => calculateLineAmount(line(qty, price), 'USD')).toThrow(RangeError)
    expect(() => calculateInvoiceTotals(sums([line(qty, price)]), 'USD')).toThrow(RangeError)
  })
  it('accepts the last cent, and refuses subtotal and tax overflow', () => {
    const max = line(1, 9999999999999.99)
    expect(calculateInvoiceTotals(sums([max]), 'USD').total).toBe(max.unitPrice)
    expect(() => calculateInvoiceTotals(sums([max, line(1, 0.01)]), 'USD')).toThrow(RangeError)
    expect(() => calculateInvoiceTotals(sums([max], 0.001), 'USD')).toThrow(RangeError)
  })
  it('avoids rounding a fractional tax twice near the limit', () => {
    expect(calculateInvoiceTotals(sums([line(1, 4999999999999.99)], 0.501), 'USD').tax).toBe(
      2504999999999.99,
    )
  })
})
