import type { Metadata } from 'next'

import { AuthBackLink, AuthFootnote, AuthHeading, AuthLink } from '../../_components/auth-parts'
import { SignUpForm } from '../../_components/sign-up-form'

export const metadata: Metadata = {
  title: 'Create an account',
  description: 'Create an Admin Kit account for your team.',
}

export default function SignUpPage() {
  return (
    <>
      <AuthBackLink href="/">Back to dashboard</AuthBackLink>
      <AuthHeading title="Create an account">
        Set up your workspace in a minute. No payment details needed.
      </AuthHeading>
      <SignUpForm />
      <AuthFootnote>
        Already have an account? <AuthLink href="/auth/sign-in">Sign in</AuthLink>
      </AuthFootnote>
    </>
  )
}
