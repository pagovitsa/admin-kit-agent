import type { InvoiceDraft } from './types'

export interface InvoiceIssue {
  /** The draft field the issue belongs to. */
  field: 'issueDate' | 'dueDate'
  /** Sentence for the person filling in the invoice. */
  message: string
}

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

/** True for a real calendar day written YYYY-MM-DD ("2026-02-30" is not one). */
export function isIsoDate(value: string): boolean {
  const match = ISO_DATE.exec(value)
  if (!match) return false
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])]
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  )
}

/**
 * An invoice may fall due on the day it is issued or later, never before. YYYY-MM-DD strings sort
 * like the days they name, so they are compared as text and no time zone is involved.
 */
export function validateInvoiceDates(issueDate: string, dueDate: string): InvoiceIssue | null {
  if (!isIsoDate(issueDate)) return { field: 'issueDate', message: 'Enter the issue date.' }
  if (!isIsoDate(dueDate)) return { field: 'dueDate', message: 'Enter the due date.' }
  if (dueDate < issueDate) {
    return {
      field: 'dueDate',
      message: 'The due date is before the issue date. Choose the issue date or a later day.',
    }
  }
  return null
}

/** Everything that stops a draft from being printed. Empty when the invoice is valid. */
export function getInvoiceIssues(
  draft: Pick<InvoiceDraft, 'issueDate' | 'dueDate'>,
): InvoiceIssue[] {
  const dates = validateInvoiceDates(draft.issueDate, draft.dueDate)
  return dates ? [dates] : []
}
