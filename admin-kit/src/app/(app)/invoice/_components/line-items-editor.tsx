'use client'

import { Plus, Trash2 } from 'lucide-react'
import { useMemo, useRef } from 'react'

import { Button, IconButton } from '@/components/ui/button'
import { Description, FieldGroup, Label } from '@/components/ui/field'
import { InputGroupInput } from '@/components/ui/input-group'
import { NumberField, type NumberFieldProps } from '@/components/ui/number-field'
import { TextField } from '@/components/ui/text-field'
import { formatCurrency } from '@/lib/format'
import type { NumberInputError } from '@/lib/number-input'
import { displayableLineAmount, type InvoiceLineItem } from '@/services/invoice'

/** NumberField reports NaN for an empty input; an empty amount counts as zero. */
export function toAmount(value: number): number {
  return Number.isFinite(value) ? value : 0
}

type RefusedInputHandler = (id: string, label: string, error: NumberInputError | null) => void

/** Currency amount without stepper buttons: money is typed, not stepped. */
export function MoneyField({
  label,
  description,
  currency,
  ...props
}: Omit<NumberFieldProps, 'children' | 'formatOptions'> & { currency: string }) {
  const formatOptions = useMemo(() => ({ style: 'currency', currency }) as const, [currency])

  return (
    <NumberField isRequired minValue={0} {...props} formatOptions={formatOptions}>
      <Label>{label}</Label>
      <FieldGroup>
        <InputGroupInput className="tabular-nums" />
      </FieldGroup>
      {description ? <Description>{description}</Description> : null}
    </NumberField>
  )
}

function LineItemFields({
  item,
  position,
  currency,
  onChange,
  onRemove,
  onInputError,
}: {
  item: InvoiceLineItem
  position: number
  currency: string
  onChange: (id: string, patch: Partial<InvoiceLineItem>) => void
  onRemove: (id: string) => void
  onInputError: RefusedInputHandler
}) {
  const name = item.description.trim()
  const amount = displayableLineAmount(item, currency)

  return (
    <li>
      <div
        role="group"
        aria-label={`Item ${position}`}
        className="rounded-lg border border-line p-3 sm:p-4"
      >
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 truncate text-sm leading-5 font-semibold text-fg">
            Item {position}
            <span className="ms-2 font-normal text-fg-subtle tabular-nums">
              {amount === null ? 'Amount too large' : formatCurrency(amount, { currency })}
            </span>
          </p>
          <IconButton
            aria-label={name ? `Remove item ${position}: ${name}` : `Remove item ${position}`}
            size="sm"
            className="-me-1 text-icon-subtle data-hovered:text-danger"
            onPress={() => onRemove(item.id)}
          >
            <Trash2 strokeWidth={1.5} />
          </IconButton>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <TextField
            label="Description"
            value={item.description}
            onChange={(description) => onChange(item.id, { description })}
            className="col-span-full"
          />
          <NumberField
            isRequired
            label="Quantity"
            minValue={0}
            step={1}
            value={item.quantity}
            onChange={(quantity) => onChange(item.id, { quantity: toAmount(quantity) })}
            onInputError={(error) =>
              onInputError(`${item.id}:quantity`, `Quantity of item ${position}`, error)
            }
          />
          <MoneyField
            label="Unit price"
            currency={currency}
            value={item.unitPrice}
            onChange={(unitPrice) => onChange(item.id, { unitPrice: toAmount(unitPrice) })}
            onInputError={(error) =>
              onInputError(`${item.id}:unitPrice`, `Unit price of item ${position}`, error)
            }
          />
        </div>
      </div>
    </li>
  )
}

/** Editable list of invoice lines. Removing a line moves focus to the list so the keyboard user keeps their place. */
export function LineItemsEditor({
  items,
  currency,
  onChange,
  onInputError,
}: {
  items: InvoiceLineItem[]
  currency: string
  onChange: (items: InvoiceLineItem[]) => void
  onInputError: RefusedInputHandler
}) {
  const listRef = useRef<HTMLUListElement>(null)

  function updateItem(id: string, patch: Partial<InvoiceLineItem>) {
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  function removeItem(id: string) {
    onChange(items.filter((item) => item.id !== id))
    listRef.current?.focus()
  }

  function addItem() {
    onChange([...items, { id: crypto.randomUUID(), description: '', quantity: 1, unitPrice: 0 }])
  }

  return (
    <div className="space-y-3">
      <ul
        ref={listRef}
        tabIndex={-1}
        aria-label="Line items"
        className="space-y-3 rounded-lg outline-none"
      >
        {items.map((item, index) => (
          <LineItemFields
            key={item.id}
            item={item}
            position={index + 1}
            currency={currency}
            onChange={updateItem}
            onRemove={removeItem}
            onInputError={onInputError}
          />
        ))}
      </ul>
      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line px-4 py-6 text-center text-sm leading-5 text-fg-subtle">
          This invoice has no items. Add the first one to see the totals.
        </p>
      ) : null}
      <Button variant="secondary" onPress={addItem}>
        <Plus aria-hidden="true" strokeWidth={1.5} />
        Add item
      </Button>
    </div>
  )
}
