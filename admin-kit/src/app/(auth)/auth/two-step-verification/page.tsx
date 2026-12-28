import type { Metadata } from 'next'

import { AuthBackLink, AuthFootnote, AuthHeading, AuthLink } from '../../_components/auth-parts'
import { VerificationForm } from '../../_components/verification-form'

export const metadata: Metadata = {
  title: 'Two-step verification',
  description: 'Enter the code we sent to finish signing in.',
}

export default function TwoStepVerificationPage() {
  return (
    <>
      <AuthBackLink href="/auth/sign-in">Back to sign in</AuthBackLink>
      <AuthHeading title="Two-step verification">
        Enter the 6-digit code we sent to the email on your account. It works for 10 minutes.
      </AuthHeading>
      <VerificationForm />
      <AuthFootnote>
        Lost access to your email?{' '}
        <AuthLink href="/auth/reset-password">Reset your password</AuthLink> or{' '}
        <AuthLink href="/auth/sign-up">create a new account</AuthLink>.
      </AuthFootnote>
    </>
  )
}
