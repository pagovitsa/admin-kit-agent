'use client'

import { MailCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'

import { Button, ButtonLink } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { TextField } from '@/components/ui/text-field'

import { AuthBackLink, AuthFootnote, AuthHeading, AuthLink } from './auth-parts'
import { usePendingSubmit } from './use-pending-submit'
import { emailError } from './validation'

function focusOnMount(element: HTMLElement | null) {
  element?.focus()
}

function ResetLinkSent({ email, onRestart }: { email: string; onRestart: () => void }) {
  return (
    <div>
      <span
        aria-hidden="true"
        className="mb-6 flex size-12 items-center justify-center rounded-xl bg-tone-success-bg text-tone-success-fg"
      >
        <MailCheck strokeWidth={1.5} className="size-6" />
      </span>
      <h1
        ref={focusOnMount}
        tabIndex={-1}
        className="text-[28px] leading-8 font-medium text-balance text-fg outline-none"
      >
        Check your inbox
      </h1>
      <p className="mt-2 text-sm leading-5 text-pretty text-fg-subtle">
        If an account exists for <span className="font-medium wrap-anywhere text-fg">{email}</span>,
        a link to choose a new password is on its way. It works for 30 minutes.
      </p>
      <div className="mt-8 space-y-3">
        <ButtonLink href="/auth/sign-in" size="lg" className="w-full">
          Back to sign in
        </ButtonLink>
        <Button variant="secondary" size="lg" className="w-full" onPress={onRestart}>
          Use a different email
        </Button>
      </div>
    </div>
  )
}

/** Reset password: asks for the account email, then swaps to a confirmation that takes focus. */
export function ResetPasswordForm() {
  const { isPending, run } = usePendingSubmit()
  const [sentTo, setSentTo] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const email = new FormData(event.currentTarget).get('email')
    run(() => setSentTo(typeof email === 'string' ? email.trim() : ''))
  }

  if (sentTo !== null) {
    return <ResetLinkSent email={sentTo} onRestart={() => setSentTo(null)} />
  }

  return (
    <>
      <AuthBackLink href="/auth/sign-in">Back to sign in</AuthBackLink>
      <AuthHeading title="Reset your password">
        Enter the email you signed up with and we will send a link to choose a new password.
      </AuthHeading>
      <Form onSubmit={handleSubmit}>
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          spellCheck="false"
          placeholder="name@company.test"
          errorMessage={emailError}
          isRequired
        />
        <Button type="submit" size="lg" className="w-full" isPending={isPending}>
          {isPending ? 'Sending link…' : 'Send reset link'}
        </Button>
      </Form>
      <AuthFootnote>
        Remembered it? <AuthLink href="/auth/sign-in">Sign in</AuthLink>
      </AuthFootnote>
    </>
  )
}
