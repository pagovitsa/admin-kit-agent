export interface Profile {
  fullName: string
  email: string
  phone: string
  /** ISO 3166-1 alpha-2. */
  country: string
  bio: string
  avatarUrl: string | null
}

export type ProfileUpdate = Omit<Profile, 'avatarUrl'>

export interface PasswordChange {
  currentPassword: string
  newPassword: string
}

export type SessionDevice = 'desktop' | 'phone' | 'tablet'

export interface Session {
  id: string
  device: SessionDevice
  /** Browser and operating system, e.g. "Firefox on Linux". */
  client: string
  location: string
  /** ISO 8601, UTC. */
  lastActiveAt: string
  isCurrent: boolean
}

export interface SecurityOverview {
  twoFactorEnabled: boolean
  /** ISO 8601, UTC. */
  passwordChangedAt: string
  sessions: Session[]
}

export interface NotificationSetting {
  id: string
  title: string
  description: string
  enabled: boolean
}

export interface NotificationGroup {
  id: string
  title: string
  description: string
  settings: NotificationSetting[]
}
