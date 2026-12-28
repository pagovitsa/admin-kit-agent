import type { Metadata } from 'next'

import { formatDateTime, formatTimeZoneName } from '@/lib/format'
import { getSecurityOverview } from '@/services/profile'

import { SectionHeading } from '../section-heading'
import { SecuritySettings } from './security-settings'

export const metadata: Metadata = {
  title: 'Security',
  description: 'Change your password, turn on two-step sign-in and review active sessions.',
}

export default async function SecurityPage() {
  const overview = await getSecurityOverview()

  // Different Intl implementations can join date and time with a comma or "at".
  // Use the server's text for the entire lifetime of this session snapshot.
  const sessions = overview.sessions.map((session) => ({
    ...session,
    lastActiveLabel: `${formatDateTime(session.lastActiveAt)} ${formatTimeZoneName(session.lastActiveAt)}`,
  }))
  return (
    <>
      <SectionHeading
        title="Security"
        description="Keep your account safe and see where you are signed in."
      />
      <SecuritySettings overview={{ ...overview, sessions }} />
    </>
  )
}
