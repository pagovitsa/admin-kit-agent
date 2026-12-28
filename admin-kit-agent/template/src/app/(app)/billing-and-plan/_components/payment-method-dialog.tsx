'use client'

import type { FormEvent } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Form } from '@/components/ui/form'
import { TextField } from '@/components/ui/text-field'

function PaymentMethodForm({ close }: { close: () => void }) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    toast.success('Sample form checked. No card details were saved or sent.')
    close()
  }

  return (
    <Form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col space-y-0">
      <DialogHeader>
        <div className="min-w-0">
          <DialogTitle>Update payment method</DialogTitle>
          <DialogDescription>
            Sample form: it validates what you type and discards it.
          </DialogDescription>
        </div>
        <DialogClose />
      </DialogHeader>
      <DialogBody className="space-y-4">
        <TextField
          label="Name on card"
          name="cardName"
          autoComplete="cc-name"
          autoFocus
          isRequired
        />
        <TextField
          label="Card number"
          name="cardNumber"
          autoComplete="cc-number"
          inputMode="numeric"
          pattern="[0-9 ]{12,23}"
          placeholder="0000 0000 0000 0000"
          errorMessage={({ validationDetails }) =>
            validationDetails.valueMissing
              ? 'Enter the card number.'
              : 'Enter 12 to 19 digits; spaces are fine.'
          }
          isRequired
        />
        <div className="grid grid-cols-2 gap-4">
          <TextField
            label="Expiry"
            name="cardExpiry"
            autoComplete="cc-exp"
            inputMode="numeric"
            pattern="(0[1-9]|1[0-2])\s?/\s?[0-9]{2}"
            placeholder="MM/YY"
            errorMessage={({ validationDetails }) =>
              validationDetails.valueMissing
                ? 'Enter the expiry date.'
                : 'Use the form MM/YY, like 08/29.'
            }
            isRequired
          />
          <TextField
            label="Security code"
            name="cardCode"
            autoComplete="cc-csc"
            inputMode="numeric"
            pattern="[0-9]{3,4}"
            placeholder="000"
            errorMessage={({ validationDetails }) =>
              validationDetails.valueMissing
                ? 'Enter the security code.'
                : 'Enter the 3 or 4 digits.'
            }
            isRequired
          />
        </div>
      </DialogBody>
      <DialogFooter>
        <Button variant="secondary" slot="close">
          Cancel
        </Button>
        <Button type="submit">Save card</Button>
      </DialogFooter>
    </Form>
  )
}

/** "Update" button with its dialog: a card form that is validated and then discarded. */
export function PaymentMethodDialog() {
  return (
    <DialogTrigger>
      <Button variant="secondary" size="sm">
        Update<span className="sr-only"> payment method</span>
      </Button>
      <Dialog size="sm">{({ close }) => <PaymentMethodForm close={close} />}</Dialog>
    </DialogTrigger>
  )
}
