'use client'

import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Form } from '@/components/ui/form'
import { TextAreaField, TextField } from '@/components/ui/text-field'
import { sendEmail, type EmailMessage } from '@/services/email'

const composeSchema = z.object({
  to: z.email('Enter a full email address, such as name@company.com.'),
  subject: z.string().trim().min(1, 'Add a subject so the recipient knows what this is about.'),
  body: z.string().trim().min(1, 'Write a message before sending.'),
})

type FieldErrors = Partial<Record<'to' | 'subject' | 'body', string[]>>

function ComposeForm({
  close,
  onSent,
}: {
  close: () => void
  onSent: (message: EmailMessage) => void
}) {
  const [errors, setErrors] = useState<FieldErrors>({})
  const [isSending, setIsSending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSending) return

    const result = composeSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)))
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors)
      return
    }

    setErrors({})
    setIsSending(true)
    try {
      onSent(await sendEmail(result.data))
      toast.success(`Email sent to ${result.data.to}`)
      close()
    } catch {
      toast.error('The email could not be sent. Try again.')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <Form
      validationErrors={errors}
      onSubmit={handleSubmit}
      className="flex min-h-0 flex-1 flex-col space-y-0"
    >
      <DialogHeader>
        <DialogTitle>New email</DialogTitle>
        <DialogClose isDisabled={isSending} />
      </DialogHeader>
      <DialogBody className="space-y-4">
        <TextField
          label="To"
          name="to"
          type="email"
          autoComplete="email"
          spellCheck="false"
          placeholder="name@company.com"
          autoFocus
          isRequired
        />
        <TextField label="Subject" name="subject" isRequired />
        <TextAreaField label="Message" name="body" rows={6} isRequired />
      </DialogBody>
      <DialogFooter>
        <Button variant="secondary" slot="close" isDisabled={isSending}>
          Discard
        </Button>
        <Button type="submit" isPending={isSending}>
          {isSending ? 'Sending…' : 'Send email'}
        </Button>
      </DialogFooter>
    </Form>
  )
}

/** Compose dialog, opened from the rail's Compose button. A sent email lands in the Sent folder. */
export function ComposeDialog({
  isOpen,
  onOpenChange,
  onSent,
}: {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  onSent: (message: EmailMessage) => void
}) {
  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange}>
      {({ close }) => <ComposeForm close={close} onSent={onSent} />}
    </Dialog>
  )
}
