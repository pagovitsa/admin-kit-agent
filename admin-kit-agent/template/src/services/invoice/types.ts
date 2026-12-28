export type InvoiceKind = 'payment' | 'business'

export type DiscountType = 'percent' | 'fixed'

export interface InvoiceLineItem {
  id: string
  description: string
  quantity: number
  unitPrice: number
}

export interface InvoiceClient {
  name: string
  email: string
  address: string
}

export interface InvoiceDiscount {
  type: DiscountType
  /** A fraction (0.1 = 10%) when `type` is "percent", an amount of money when it is "fixed". */
  value: number
}

/** One editable line of the kind-specific block (bank details or business details). */
export interface InvoiceDetailField {
  key: string
  label: string
  multiline?: boolean
}

export interface InvoiceDraft {
  reference: string
  /** YYYY-MM-DD. */
  issueDate: string
  /** YYYY-MM-DD. */
  dueDate: string
  client: InvoiceClient
  items: InvoiceLineItem[]
  /** Fraction: 0.2 = 20%. */
  taxRate: number
  discount: InvoiceDiscount
  /** Values of the kind's detail fields, by field key. */
  details: Record<string, string>
  notes: string
}

export interface InvoiceTemplate {
  kind: InvoiceKind
  /** Name of the invoice type, e.g. "Payment invoice". */
  name: string
  /** Heading of the kind-specific block in the form. */
  detailsTitle: string
  detailsDescription: string
  /** Heading of the same block in the preview. */
  previewDetailsTitle: string
  detailFields: InvoiceDetailField[]
  currency: string
  draft: InvoiceDraft
}

/** Amounts in the invoice currency, each already rounded to its minor unit. */
export interface InvoiceTotals {
  /** One amount per line item, in the order of `items`. */
  lineAmounts: number[]
  subtotal: number
  discount: number
  tax: number
  total: number
}
