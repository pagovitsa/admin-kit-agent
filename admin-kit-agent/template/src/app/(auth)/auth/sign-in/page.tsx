import type { Metadata } from 'next'

import { AuthBackLink, AuthFootnote, AuthHeading, AuthLink } from '../../_components/auth-parts'
import { SignInForm } from '../../_components/sign-in-form'

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to your Admin Kit workspace.',
}

export default function SignInPage() {
  return (
    <>
      <AuthBackLink href="/">Back to dashboard</AuthBackLink>
      <AuthHeading title="Sign in">
        Welcome back. Enter your details to open your workspace.
      </AuthHeading>
      <SignInForm />
      <AuthFootnote>
        New here? <AuthLink href="/auth/sign-up">Create an account</AuthLink>
      </AuthFootnote>
    </>
  )
}
