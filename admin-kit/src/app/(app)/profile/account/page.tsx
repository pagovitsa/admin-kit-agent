import type { Metadata } from 'next'

import { countries, getProfile } from '@/services/profile'

import { SectionHeading } from '../section-heading'
import { AccountForm } from './account-form'

export const metadata: Metadata = {
  title: 'Account',
  description: 'Update your photo, name and contact details.',
}

export default async function AccountPage() {
  const profile = await getProfile()

  return (
    <>
      <SectionHeading
        title="Account"
        description="How you appear to your team and how we reach you."
      />
      <AccountForm profile={profile} countries={countries} />
    </>
  )
}
