'use client'

import { Printer, RotateCcw } from 'lucide-react'
import { useState, useSyncExternalStore } from 'react'

import { Button } from '@/components/ui/button'
import type { NumberInputError } from '@/lib/number-input'
import {
  getInvoiceIssues,
  checkInvoiceAmounts,
  type InvoiceDraft,
  type InvoiceTemplate,
} from '@/services/invoice'

import { InvoiceForm } from './invoice-form'
import { InvoicePreview } from './invoice-preview'
import { InvoiceTypeSwitch } from './invoice-type-switch'

const BLOCKED_NOTICE_ID = 'invoice-blocked-notice'

function subscribeToNothing() {
  return () => {}
}

/**
 * Invoice builder shared by the payment and business pages: the form on the left edits a draft,
 * the preview on the right renders it. Printing outputs the preview only (see `print.css`).
 * While the draft is not valid (a due date before the issue date, or a number the form refused)
 * Print is disabled and the preview is replaced by the list of what to fix, so an invoice that
 * does not say what the form says can never reach paper.
 */
export function InvoiceBuilder({ template }: { template: InvoiceTemplate }) {
  // Server-rendered inputs would accept and then lose edits before the handlers attach.
  const ready = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  )
  const [draft, setDraft] = useState<InvoiceDraft>(template.draft)
  const [formVersion, setFormVersion] = useState(0)
  const [refusedInputs, setRefusedInputs] = useState<Readonly<Record<string, string>>>({})

  const [incompleteDates, setIncompleteDates] = useState({ issueDate: false, dueDate: false })
  const dates = {
    issueDate: incompleteDates.issueDate ? '' : draft.issueDate,
    dueDate: incompleteDates.dueDate ? '' : draft.dueDate,
  }
  const amountIssue = checkInvoiceAmounts(draft, template.currency)
  const issues = [
    ...(amountIssue ? [amountIssue] : []),
    ...getInvoiceIssues(dates).map((issue) => issue.message),
    ...Object.values(refusedInputs).map(
      (label) => `${label} holds an entry that was not accepted. Correct it or press Escape in it.`,
    ),
  ]
  const isBlocked = issues.length > 0

  function updateDraft(patch: Partial<InvoiceDraft>) {
    setDraft((current) => ({ ...current, ...patch }))
  }

  function trackRefusedInput(id: string, label: string, error: NumberInputError | null) {
    setRefusedInputs((current) => {
      if (error) return current[id] === label ? current : { ...current, [id]: label }
      if (!(id in current)) return current
      return Object.fromEntries(Object.entries(current).filter(([key]) => key !== id))
    })
  }

  function reset() {
    setDraft(template.draft)
    setRefusedInputs({})
    setIncompleteDates({ issueDate: false, dueDate: false })
    // Remounting the form also discards text that a field refused and is still showing.
    setFormVersion((version) => version + 1)
  }

  function print() {
    if (!ready || isBlocked) return
    window.print()
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <InvoiceTypeSwitch current={template.kind} />
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onPress={reset} isDisabled={!ready}>
            <RotateCcw aria-hidden="true" strokeWidth={1.5} />
            Reset
          </Button>
          <Button
            onPress={print}
            isDisabled={!ready || isBlocked}
            aria-describedby={isBlocked ? BLOCKED_NOTICE_ID : undefined}
          >
            <Printer aria-hidden="true" strokeWidth={1.5} />
            Print / Save PDF
          </Button>
        </div>
      </div>
      <div data-invoice-editor="" className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
        <InvoiceForm
          key={formVersion}
          ready={ready}
          incompleteDates={incompleteDates}
          onIncompleteDate={(field, incomplete) =>
            setIncompleteDates((previous) =>
              previous[field] === incomplete ? previous : { ...previous, [field]: incomplete },
            )
          }
          template={template}
          draft={draft}
          onChange={updateDraft}
          onInputError={trackRefusedInput}
        />
        <InvoicePreview
          template={template}
          draft={draft}
          issues={issues}
          noticeId={BLOCKED_NOTICE_ID}
          className="lg:sticky lg:top-5"
        />
      </div>
    </>
  )
}
