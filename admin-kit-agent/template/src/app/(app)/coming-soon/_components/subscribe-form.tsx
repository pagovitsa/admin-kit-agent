'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { TextField } from '@/components/ui/text-field'

const SUBMIT_DELAY_MS = 1000

/** "Tell me when it launches": one required email, a pending button, then a toast and an empty field. */
export function SubscribeForm() {
  const [isPending, setIsPending] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isPending) return
    const form = event.currentTarget
    setIsPending(true)
    timer.current = window.setTimeout(() => {
      setIsPending(false)
      form.reset()
      toast.success('You are on the list. We will email you once, on launch day.')
    }, SUBMIT_DELAY_MS)
  }

  return (
    <Form onSubmit={handleSubmit} className="space-y-3 text-start">
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        spellCheck="false"
        placeholder="name@company.test"
        description="One email on launch day. No newsletter."
        errorMessage={({ validationDetails }) =>
          validationDetails.valueMissing
            ? 'Enter your email address.'
            : 'Enter a full email address, like name@company.test.'
        }
        isRequired
      />
      <Button type="submit" size="lg" className="w-full" isPending={isPending}>
        {isPending ? 'Adding you…' : 'Notify me'}
      </Button>
    </Form>
  )
}
