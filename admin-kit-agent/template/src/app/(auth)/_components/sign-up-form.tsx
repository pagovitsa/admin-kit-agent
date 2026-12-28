'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Form } from '@/components/ui/form'
import { PasswordField } from '@/components/ui/input-group'
import { TextField } from '@/components/ui/text-field'

import { AuthLink } from './auth-parts'
import { usePendingSubmit } from './use-pending-submit'
import { MIN_PASSWORD_LENGTH, emailError, requiredError } from './validation'

function validatePassword(value: string): string | null {
  // An empty value is left to `isRequired`, so the message says the field is missing, not too short.
  return value.length > 0 && value.length < MIN_PASSWORD_LENGTH
    ? `Use at least ${MIN_PASSWORD_LENGTH} characters.`
    : null
}

/** Sign-up: name, email, a password typed twice (the two must match) and agreement to the terms. */
export function SignUpForm() {
  const router = useRouter()
  const { isPending, run } = usePendingSubmit()
  const [password, setPassword] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    run(() => {
      toast.success('Account created. Enter the code we sent to confirm your email.')
      router.push('/auth/two-step-verification')
    })
  }

  return (
    <Form onSubmit={handleSubmit}>
      <TextField
        label="Full name"
        name="name"
        autoComplete="name"
        errorMessage={requiredError('Enter your name.')}
        isRequired
      />
      <TextField
        label="Work email"
        name="email"
        type="email"
        autoComplete="email"
        spellCheck="false"
        placeholder="name@company.test"
        errorMessage={emailError}
        isRequired
      />
      <PasswordField
        label="Password"
        name="password"
        autoComplete="new-password"
        description={`At least ${MIN_PASSWORD_LENGTH} characters. A password manager can create one for you.`}
        value={password}
        onChange={setPassword}
        validate={validatePassword}
        errorMessage={requiredError('Choose a password.')}
        isRequired
      />
      <PasswordField
        label="Confirm password"
        toggleSubject="confirmation password"
        name="confirmPassword"
        autoComplete="new-password"
        validate={(value) =>
          value === password
            ? null
            : 'The two passwords do not match. Type the same password again.'
        }
        errorMessage={requiredError('Type the password again to confirm it.')}
        isRequired
      />
      <Checkbox
        name="terms"
        size="sm"
        description={
          <AuthLink href="/terms-and-conditions" target="_blank">
            Read the terms and conditions (opens in a new tab)
          </AuthLink>
        }
        errorMessage="Agree to the terms to create an account."
        isRequired
      >
        I agree to the terms and conditions
      </Checkbox>
      <Button type="submit" size="lg" className="w-full" isPending={isPending}>
        {isPending ? 'Creating account…' : 'Create account'}
      </Button>
    </Form>
  )
}
