'use client'

import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Form } from '@/components/ui/form'
import { TextField } from '@/components/ui/text-field'
import { delay } from '@/lib/delay'

import { initialTaxInfo, type TaxInfo } from '../data'

const fields: { key: keyof TaxInfo; label: string }[] = [
  { key: 'company', label: 'Company name' },
  { key: 'taxId', label: 'Tax ID' },
  { key: 'email', label: 'Billing email' },
  { key: 'address', label: 'Address' },
  { key: 'country', label: 'Country' },
]

function readField(data: FormData, key: keyof TaxInfo): string {
  const value = data.get(key)
  return typeof value === 'string' ? value.trim() : ''
}

interface TaxDetailsFormProps {
  info: TaxInfo
  onSave: (info: TaxInfo) => void
  close: () => void
}

function TaxDetailsForm({ info, onSave, close }: TaxDetailsFormProps) {
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return
    const data = new FormData(event.currentTarget)
    setIsSaving(true)
    await delay(900)
    onSave({
      company: readField(data, 'company'),
      taxId: readField(data, 'taxId'),
      email: readField(data, 'email'),
      address: readField(data, 'address'),
      country: readField(data, 'country'),
    })
    toast.success('Billing details saved.')
    close()
  }

  return (
    <Form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col space-y-0">
      <DialogHeader>
        <DialogTitle>Edit billing details</DialogTitle>
        <DialogClose isDisabled={isSaving} />
      </DialogHeader>
      <DialogBody className="space-y-4">
        <TextField
          label="Company name"
          name="company"
          autoComplete="organization"
          defaultValue={info.company}
          autoFocus
          isRequired
        />
        <TextField
          label="Tax ID"
          name="taxId"
          autoComplete="off"
          spellCheck="false"
          defaultValue={info.taxId}
          description="Printed on every invoice."
          isRequired
        />
        <TextField
          label="Billing email"
          name="email"
          type="email"
          autoComplete="email"
          spellCheck="false"
          defaultValue={info.email}
          isRequired
        />
        <TextField
          label="Address"
          name="address"
          autoComplete="street-address"
          defaultValue={info.address}
          isRequired
        />
        <TextField
          label="Country"
          name="country"
          autoComplete="country-name"
          defaultValue={info.country}
          isRequired
        />
      </DialogBody>
      <DialogFooter>
        <Button variant="secondary" slot="close" isDisabled={isSaving}>
          Cancel
        </Button>
        <Button type="submit" isPending={isSaving}>
          {isSaving ? 'Saving…' : 'Save details'}
        </Button>
      </DialogFooter>
    </Form>
  )
}

/** "Tax and billing information": the details printed on invoices, edited in a dialog. */
export function TaxDetailsCard() {
  const [info, setInfo] = useState<TaxInfo>(initialTaxInfo)

  return (
    <Card className="min-w-0">
      <CardHeader>
        <div className="min-w-0">
          <CardTitle>Tax and billing information</CardTitle>
          <CardDescription>These details appear on your invoices.</CardDescription>
        </div>
        <DialogTrigger>
          <Button variant="secondary" size="sm">
            Edit details
          </Button>
          <Dialog>
            {({ close }) => <TaxDetailsForm info={info} onSave={setInfo} close={close} />}
          </Dialog>
        </DialogTrigger>
      </CardHeader>
      <dl className="grid grid-cols-1 gap-x-6 gap-y-4 text-sm leading-5 sm:grid-cols-2 lg:grid-cols-3">
        {fields.map(({ key, label }) => (
          <div key={key} className="min-w-0">
            <dt className="text-xs leading-4 text-fg-subtle">{label}</dt>
            <dd className="mt-0.5 font-medium wrap-anywhere text-fg">{info[key]}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}
