import { delay } from '@/lib/delay'

import * as data from './data'
import type {
  NotificationGroup,
  PasswordChange,
  Profile,
  ProfileUpdate,
  SecurityOverview,
} from './types'

export * from './types'
export { countries } from './data'

/** Mock account service. Reads resolve at once; writes wait like a network call and change nothing. */

export async function getProfile(): Promise<Profile> {
  return data.profile
}

export async function getSecurityOverview(): Promise<SecurityOverview> {
  return data.security
}

export async function getNotificationGroups(): Promise<NotificationGroup[]> {
  return data.notificationGroups
}

export async function updateProfile(update: ProfileUpdate): Promise<ProfileUpdate> {
  await delay(900)
  return update
}

/** Thrown when the current password is wrong. */
export class IncorrectPasswordError extends Error {
  constructor() {
    super('That is not your current password.')
    this.name = 'IncorrectPasswordError'
  }
}

/** The mock rejects the current password "wrong-password", so the server-error path can be tried. */
export async function changePassword(change: PasswordChange): Promise<void> {
  await delay(900)
  if (change.currentPassword === 'wrong-password') throw new IncorrectPasswordError()
}

export async function setTwoFactor(enabled: boolean): Promise<boolean> {
  await delay(700)
  return enabled
}

export async function signOutSession(sessionId: string): Promise<string> {
  await delay(800)
  return sessionId
}

export async function saveNotificationSetting(
  settingId: string,
  enabled: boolean,
): Promise<boolean> {
  await delay(600)
  void settingId
  return enabled
}
