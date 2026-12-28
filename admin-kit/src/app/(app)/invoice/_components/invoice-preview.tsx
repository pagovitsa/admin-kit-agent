import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Card } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/cn'
import { EMPTY_VALUE, formatCurrency, formatDate, formatNumber, formatPercent } from '@/lib/format'
import {
  calculateInvoiceTotals,
  issuer,
  type InvoiceDraft,
  type InvoiceTemplate,
} from '@/services/invoice'

const blockTitle = 'text-xs leading-4 font-semibold text-fg-subtle'

function isoDate(value: string): string {
  return formatDate(value, { dateStyle: 'long' })
}

function TotalRow({
  label,
  value,
  strong = false,
}: {
  label: string
  value: string
  strong?: boolean
}) {
  return (
    <div
      className={cn(
        'flex items-baseline justify-between gap-4',
        strong
          ? 'border-t border-line pt-3 text-base leading-6 font-semibold text-fg'
          : 'text-sm leading-5 text-fg-muted',
      )}
    >
      <dt>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  )
}

/**
 * The invoice as the client will receive it. Marked `data-invoice-preview`: it is the only thing
 * that prints. While `issues` is not empty the invoice is not rendered at all; the card (and a
 * print made from the browser menu) shows what to fix instead.
 */
export function InvoicePreview({
  template,
  draft,
  issues,
  noticeId,
  className,
}: {
  template: InvoiceTemplate
  draft: InvoiceDraft
  /** Reasons the draft cannot be printed. */
  issues: readonly string[]
  /** Id given to the notice so the Print button can point at it. */
  noticeId: string
  className?: string
}) {
  const { currency } = template

  const details = template.detailFields
    .map((field) => ({ ...field, value: (draft.details[field.key] ?? '').trim() }))
    .filter((field) => field.value !== '')

  if (issues.length > 0) {
    return (
      <Card
        role="region"
        aria-label="Invoice preview"
        data-invoice-preview=""
        data-invoice-blocked=""
        className={cn('min-w-0 p-5 sm:p-8', className)}
      >
        <Alert id={noticeId} tone="danger">
          <AlertTitle>This invoice cannot be printed yet</AlertTitle>
          <AlertDescription>
            <p>The preview comes back when the form is corrected:</p>
            <ul className="mt-1 list-disc ps-5">
              {issues.map((issue) => (
                <li key={issue}>{issue}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      </Card>
    )
  }

  const totals = calculateInvoiceTotals(draft, currency)
  return (
    <Card
      role="region"
      aria-label="Invoice preview"
      data-invoice-preview=""
      className={cn('min-w-0 p-5 sm:p-8', className)}
    >
      <p data-invoice-edit-notice="" className="hidden text-sm text-fg">
        Finish editing the amount with Tab or Enter before printing.
      </p>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-base leading-6 font-semibold tracking-[-0.2px] text-fg">
            {issuer.name}
          </p>
          <p className="mt-1 text-xs leading-4 whitespace-pre-line text-fg-subtle">
            {issuer.address}
          </p>
          <p className="text-xs leading-4 wrap-anywhere text-fg-subtle">{issuer.email}</p>
        </div>
        <div className="min-w-0 sm:text-end">
          <h2 className="text-2xl leading-8 font-semibold text-fg">Invoice</h2>
          <p className="mt-1 text-sm leading-5 wrap-anywhere text-fg-muted tabular-nums">
            {draft.reference.trim() || EMPTY_VALUE}
          </p>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-line py-4">
        <div>
          <dt className={blockTitle}>Issued</dt>
          <dd className="mt-1 text-sm leading-5 text-fg">{isoDate(draft.issueDate)}</dd>
        </div>
        <div>
          <dt className={blockTitle}>Due</dt>
          <dd className="mt-1 text-sm leading-5 text-fg">{isoDate(draft.dueDate)}</dd>
        </div>
      </dl>

      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="min-w-0">
          <h3 className={blockTitle}>Bill to</h3>
          <p className="mt-1 text-sm leading-5 font-semibold wrap-anywhere text-fg">
            {draft.client.name.trim() || EMPTY_VALUE}
          </p>
          <p className="text-sm leading-5 wrap-anywhere whitespace-pre-line text-fg-muted">
            {draft.client.address}
          </p>
          <p className="text-sm leading-5 wrap-anywhere text-fg-muted">{draft.client.email}</p>
        </div>
        {details.length > 0 ? (
          <div className="min-w-0">
            <h3 className={blockTitle}>{template.previewDetailsTitle}</h3>
            <dl className="mt-1 space-y-1">
              {details.map((field) => (
                <div key={field.key} className="text-sm leading-5">
                  <dt className="text-fg-subtle">{field.label}</dt>
                  <dd className="wrap-anywhere text-fg">{field.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}
      </div>

      <TableContainer className="mt-6">
        <Table>
          <TableCaption>Invoice items</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead className="ps-0 pe-2">Description</TableHead>
              <TableHead align="end" className="px-2">
                Qty
              </TableHead>
              <TableHead align="end" className="px-2">
                Unit price
              </TableHead>
              <TableHead align="end" className="ps-2 pe-0">
                Amount
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {draft.items.length === 0 ? (
              <TableRow data-static="">
                <TableCell colSpan={4} className="px-0 text-fg-subtle">
                  No items yet.
                </TableCell>
              </TableRow>
            ) : (
              draft.items.map((item, index) => (
                <TableRow key={item.id} data-static="">
                  <TableCell className="py-2.5 ps-0 pe-2 wrap-anywhere">
                    {item.description.trim() || 'Untitled item'}
                  </TableCell>
                  <TableCell align="end" className="px-2 py-2.5">
                    {formatNumber(item.quantity)}
                  </TableCell>
                  <TableCell align="end" className="px-2 py-2.5 whitespace-nowrap">
                    {formatCurrency(item.unitPrice, { currency })}
                  </TableCell>
                  <TableCell align="end" className="py-2.5 ps-2 pe-0 whitespace-nowrap">
                    {formatCurrency(totals.lineAmounts[index] ?? 0, { currency })}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <dl className="ms-auto mt-4 w-full max-w-64 space-y-2 border-t border-line pt-4">
        <TotalRow label="Subtotal" value={formatCurrency(totals.subtotal, { currency })} />
        <TotalRow
          label={
            draft.discount.type === 'percent'
              ? `Discount (${formatPercent(draft.discount.value)})`
              : 'Discount'
          }
          value={`−${formatCurrency(totals.discount, { currency })}`}
        />
        <TotalRow
          label={`Tax (${formatPercent(draft.taxRate)})`}
          value={formatCurrency(totals.tax, { currency })}
        />
        <TotalRow label="Total due" value={formatCurrency(totals.total, { currency })} strong />
      </dl>

      {draft.notes.trim() ? (
        <div className="mt-6 border-t border-line pt-4">
          <h3 className={blockTitle}>Notes</h3>
          <p className="mt-1 text-sm leading-5 wrap-anywhere whitespace-pre-line text-fg-muted">
            {draft.notes}
          </p>
        </div>
      ) : null}
    </Card>
  )
}
