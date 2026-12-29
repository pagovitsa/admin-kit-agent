'use client'

import { parseDate } from '@internationalized/date'
import { useMemo } from 'react'
import type { Key } from 'react-aria-components'

import { SegmentedControl, SegmentedControlItem } from '@/components/ui/button-group'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DatePicker } from '@/components/ui/date-picker'
import { FormGrid, FormRow } from '@/components/ui/form'
import { NumberField } from '@/components/ui/number-field'
import { TextAreaField, TextField } from '@/components/ui/text-field'
import type { NumberInputError } from '@/lib/number-input'
import {
  validateInvoiceDates,
  type DiscountType,
  type InvoiceClient,
  type InvoiceDraft,
  type InvoiceTemplate,
} from '@/services/invoice'

import { LineItemsEditor, MoneyField, toAmount } from './line-items-editor'

interface SectionProps {
  incompleteDates: Record<'issueDate' | 'dueDate', boolean>
  onIncompleteDate: (field: 'issueDate' | 'dueDate', incomplete: boolean) => void
  template: InvoiceTemplate
  draft: InvoiceDraft
  onChange: (patch: Partial<InvoiceDraft>) => void
  /** Reports a number field that refused what was typed (`error`), or that recovered (`null`). */
  onInputError: (id: string, label: string, error: NumberInputError | null) => void
}

/** One decimal, in steps of 0.1%: every rate that can be shown can also be typed. */
const PERCENT_FORMAT = { style: 'percent', maximumFractionDigits: 1 } as const

function isDiscountType(key: Key | undefined): key is DiscountType {
  return key === 'percent' || key === 'fixed'
}

function InvoiceDetailsSection({
  draft,
  onChange,
  incompleteDates,
  onIncompleteDate,
}: SectionProps) {
  // A new CalendarDate identity resets partially cleared segments in React Aria.
  const issueDate = useMemo(
    () => (draft.issueDate ? parseDate(draft.issueDate) : null),
    [draft.issueDate],
  )
  const dueDate = useMemo(() => (draft.dueDate ? parseDate(draft.dueDate) : null), [draft.dueDate])
  const dateIssue = validateInvoiceDates(
    incompleteDates.issueDate ? '' : draft.issueDate,
    incompleteDates.dueDate ? '' : draft.dueDate,
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle>Invoice details</CardTitle>
      </CardHeader>
      <FormGrid>
        <FormRow>
          <TextField
            label="Reference number"
            value={draft.reference}
            onChange={(reference) => onChange({ reference })}
            autoComplete="off"
            spellCheck="false"
          />
        </FormRow>
        <DatePicker
          label="Issue date"
          value={issueDate}
          onIncompleteChange={(incomplete) => onIncompleteDate('issueDate', incomplete)}
          isInvalid={dateIssue?.field === 'issueDate'}
          errorMessage={dateIssue?.field === 'issueDate' ? dateIssue.message : undefined}
          onChange={(date) => {
            onChange({ issueDate: date?.toString() ?? '' })
          }}
        />
        <DatePicker
          label="Due date"
          value={dueDate}
          onIncompleteChange={(incomplete) => onIncompleteDate('dueDate', incomplete)}
          minValue={issueDate ?? undefined}
          isInvalid={dateIssue?.field === 'dueDate'}
          errorMessage={dateIssue?.field === 'dueDate' ? dateIssue.message : undefined}
          onChange={(date) => {
            onChange({ dueDate: date?.toString() ?? '' })
          }}
        />
      </FormGrid>
    </Card>
  )
}

function ClientSection({ draft, onChange }: SectionProps) {
  function updateClient(patch: Partial<InvoiceClient>) {
    onChange({ client: { ...draft.client, ...patch } })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Client details</CardTitle>
      </CardHeader>
      <FormGrid>
        <TextField
          label="Client name"
          value={draft.client.name}
          onChange={(name) => updateClient({ name })}
          autoComplete="off"
        />
        <TextField
          label="Client email"
          type="email"
          value={draft.client.email}
          onChange={(email) => updateClient({ email })}
          autoComplete="off"
          spellCheck="false"
        />
        <FormRow>
          <TextAreaField
            label="Billing address"
            rows={3}
            value={draft.client.address}
            onChange={(address) => updateClient({ address })}
            autoComplete="off"
          />
        </FormRow>
      </FormGrid>
    </Card>
  )
}

function AdjustmentsSection({ template, draft, onChange, onInputError }: SectionProps) {
  const { discount } = draft

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tax and discount</CardTitle>
      </CardHeader>
      <FormGrid>
        <NumberField
          isRequired
          label="Tax rate"
          minValue={0}
          maxValue={1}
          step={0.001}
          formatOptions={PERCENT_FORMAT}
          value={draft.taxRate}
          onInputError={(error) => onInputError('taxRate', 'Tax rate', error)}
          onChange={(taxRate) => onChange({ taxRate: toAmount(taxRate) })}
        />
        <div className="flex min-w-0 flex-col gap-1.5">
          <span id="discount-type-label" className="text-sm leading-5 font-medium text-fg-muted">
            Discount type
          </span>
          <SegmentedControl
            aria-labelledby="discount-type-label"
            selectedKeys={[discount.type]}
            onSelectionChange={(keys) => {
              const [type] = keys
              if (isDiscountType(type)) onChange({ discount: { type, value: 0 } })
            }}
            className="h-10 w-full sm:w-fit"
          >
            <SegmentedControlItem id="percent" className="h-9 flex-1">
              Percent
            </SegmentedControlItem>
            <SegmentedControlItem id="fixed" className="h-9 flex-1">
              Fixed amount
            </SegmentedControlItem>
          </SegmentedControl>
        </div>
        <FormRow>
          {discount.type === 'percent' ? (
            <NumberField
              isRequired
              key="percent"
              label="Discount"
              description="Taken off the subtotal before tax."
              minValue={0}
              maxValue={1}
              step={0.001}
              formatOptions={PERCENT_FORMAT}
              value={discount.value}
              onInputError={(error) => onInputError('discount', 'Discount', error)}
              onChange={(value) =>
                onChange({ discount: { type: 'percent', value: toAmount(value) } })
              }
            />
          ) : (
            <MoneyField
              key="fixed"
              label="Discount"
              description="Taken off the subtotal before tax."
              currency={template.currency}
              value={discount.value}
              onInputError={(error) => onInputError('discount', 'Discount', error)}
              onChange={(value) =>
                onChange({ discount: { type: 'fixed', value: toAmount(value) } })
              }
            />
          )}
        </FormRow>
      </FormGrid>
    </Card>
  )
}

function KindDetailsSection({ template, draft, onChange }: SectionProps) {
  return (
    <Card>
      <CardHeader>
        <div className="min-w-0">
          <CardTitle>{template.detailsTitle}</CardTitle>
          <CardDescription>{template.detailsDescription}</CardDescription>
        </div>
      </CardHeader>
      <FormGrid>
        {template.detailFields.map((field) => (
          <TextField
            key={field.key}
            label={field.label}
            value={draft.details[field.key] ?? ''}
            onChange={(value) => onChange({ details: { ...draft.details, [field.key]: value } })}
            autoComplete="off"
            spellCheck="false"
          />
        ))}
        <FormRow>
          <TextAreaField
            label="Notes"
            description="Shown at the bottom of the invoice."
            rows={3}
            value={draft.notes}
            onChange={(notes) => onChange({ notes })}
          />
        </FormRow>
      </FormGrid>
    </Card>
  )
}

/** Left column of the builder: one card per part of the invoice. Every change updates the preview. */
export function InvoiceForm({ ready, ...props }: SectionProps & { ready: boolean }) {
  const { template, draft, onChange } = props

  return (
    <form
      inert={!ready}
      aria-label={`${template.name} form`}
      onSubmit={(event) => event.preventDefault()}
      className="min-w-0 space-y-5"
    >
      <InvoiceDetailsSection {...props} />
      <ClientSection {...props} />
      <Card>
        <CardHeader>
          <CardTitle>Line items</CardTitle>
        </CardHeader>
        <LineItemsEditor
          items={draft.items}
          currency={template.currency}
          onChange={(items) => onChange({ items })}
          onInputError={props.onInputError}
        />
      </Card>
      <AdjustmentsSection {...props} />
      <KindDetailsSection {...props} />
    </form>
  )
}
