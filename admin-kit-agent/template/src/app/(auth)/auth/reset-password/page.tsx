import type { Metadata } from 'next'

import { ResetPasswordForm } from '../../_components/reset-password-form'

export const metadata: Metadata = {
  title: 'Reset password',
  description: 'Get a link to choose a new password.',
}

export default function ResetPasswordPage() {
  return <ResetPasswordForm />
}
