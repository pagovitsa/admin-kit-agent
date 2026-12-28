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
  DialogTrigger,
} from '@/components/ui/dialog'
import { Form } from '@/components/ui/form'
import { PasswordField } from '@/components/ui/input-group'
import { IncorrectPasswordError, changePassword } from '@/services/profile'

const MIN_LENGTH = 8

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password.'),
    newPassword: z
      .string()
      .min(MIN_LENGTH, `Use at least ${MIN_LENGTH} characters.`)
      .regex(/[A-Za-z]/, 'Include at least one letter.')
      .regex(/[0-9]/, 'Include at least one number.'),
    confirmPassword: z.string().min(1, 'Type the new password again.'),
  })
  .refine((values) => values.newPassword !== values.currentPassword, {
    path: ['newPassword'],
    message: 'Choose a password you are not using now.',
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'The two passwords do not match. Type the new password again.',
  })

type FieldErrors = Partial<Record<'currentPassword' | 'newPassword' | 'confirmPassword', string[]>>

function ChangePasswordForm({ close }: { close: () => void }) {
  const [errors, setErrors] = useState<FieldErrors>({})
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return

    const result = passwordSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)))
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors)
      return
    }

    setErrors({})
    setIsSaving(true)
    try {
      await changePassword(result.data)
      toast.success('Password changed')
      close()
    } catch (error) {
      if (error instanceof IncorrectPasswordError) {
        setErrors({ currentPassword: [`${error.message} Check it and try again.`] })
      } else {
        toast.error('Your password could not be changed. Try again.')
      }
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Form
      validationErrors={errors}
      onSubmit={handleSubmit}
      className="flex min-h-0 flex-1 flex-col space-y-0"
    >
      <DialogHeader>
        <DialogTitle>Change password</DialogTitle>
        <DialogClose isDisabled={isSaving} />
      </DialogHeader>
      <DialogBody className="space-y-4">
        <PasswordField
          label="Current password"
          name="currentPassword"
          autoComplete="current-password"
          autoFocus
          isRequired
        />
        <PasswordField
          label="New password"
          name="newPassword"
          autoComplete="new-password"
          description={`At least ${MIN_LENGTH} characters, with a letter and a number.`}
          isRequired
        />
        <PasswordField
          label="Confirm new password"
          name="confirmPassword"
          autoComplete="new-password"
          isRequired
        />
      </DialogBody>
      <DialogFooter>
        <Button variant="secondary" slot="close" isDisabled={isSaving}>
          Cancel
        </Button>
        <Button type="submit" isPending={isSaving}>
          {isSaving ? 'Changing…' : 'Change password'}
        </Button>
      </DialogFooter>
    </Form>
  )
}

/** "Change password" button with its dialog: three password fields, validated before saving. */
export function ChangePasswordDialog() {
  return (
    <DialogTrigger>
      <Button variant="secondary" size="sm">
        Change password
      </Button>
      <Dialog size="sm">{({ close }) => <ChangePasswordForm close={close} />}</Dialog>
    </DialogTrigger>
  )
}
