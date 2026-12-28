import type { Metadata } from 'next'

import { getSecurityOverview } from '@/services/profile'

import { SectionHeading } from '../section-heading'
import { SecuritySettings } from './security-settings'

export const metadata: Metadata = {
  title: 'Security',
  description: 'Change your password, turn on two-step sign-in and review active sessions.',
}

export default async function SecurityPage() {
  const overview = await getSecurityOverview()

  return (
    <>
      <SectionHeading
        title="Security"
        description="Keep your account safe and see where you are signed in."
      />
      <SecuritySettings overview={overview} />
    </>
  )
}
