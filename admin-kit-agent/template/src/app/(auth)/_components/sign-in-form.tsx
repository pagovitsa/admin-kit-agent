'use client'

import { Building2, KeyRound } from 'lucide-react'
import { useRouter } from 'next/navigation'
import type { FormEvent } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Form } from '@/components/ui/form'
import { PasswordField } from '@/components/ui/input-group'
import { Separator } from '@/components/ui/separator'
import { SocialButton } from '@/components/ui/social-button'
import { TextField } from '@/components/ui/text-field'

import { AuthLink } from './auth-parts'
import { usePendingSubmit } from './use-pending-submit'
import { emailError, requiredError } from './validation'

function explainProvider() {
  toast.info('No sign-in provider is connected to these sample screens. Use email and password.')
}

/** Sign-in: two provider buttons, then email and password. A valid submit moves on to the code step. */
export function SignInForm() {
  const router = useRouter()
  const { isPending, run } = usePendingSubmit()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    run(() => {
      toast.success('Password accepted. Enter your verification code to finish.')
      router.push('/auth/two-step-verification')
    })
  }

  return (
    <>
      <div className="space-y-3">
        <SocialButton
          provider="single sign-on"
          icon={<KeyRound aria-hidden="true" strokeWidth={1.5} />}
          isDisabled={isPending}
          onPress={explainProvider}
        />
        <SocialButton
          provider="a work account"
          icon={<Building2 aria-hidden="true" strokeWidth={1.5} />}
          isDisabled={isPending}
          onPress={explainProvider}
        />
      </div>
      <div className="my-6 flex items-center gap-3">
        <Separator className="w-auto flex-1" />
        <span className="text-xs leading-4 text-fg-subtle">or sign in with email</span>
        <Separator className="w-auto flex-1" />
      </div>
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
        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          errorMessage={requiredError('Enter your password.')}
          isRequired
        />
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <Checkbox name="remember" size="sm">
            Keep me signed in
          </Checkbox>
          <AuthLink href="/auth/reset-password" className="text-sm leading-5">
            Forgot password?
          </AuthLink>
        </div>
        <Button type="submit" size="lg" className="w-full" isPending={isPending}>
          {isPending ? 'Signing in…' : 'Sign in'}
        </Button>
      </Form>
    </>
  )
}
