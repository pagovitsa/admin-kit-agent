import type { Metadata } from 'next'

import { getNotificationGroups } from '@/services/profile'

import { NotificationSettings } from './notification-settings'

export const metadata: Metadata = {
  title: 'Notifications',
  description: 'Choose which emails you receive.',
}

export default async function NotificationsPage() {
  const groups = await getNotificationGroups()

  return <NotificationSettings groups={groups} />
}
