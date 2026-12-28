import type { NotificationGroup, Profile, SecurityOverview } from './types'

export const profile: Profile = {
  fullName: 'Eleni Markou',
  email: 'eleni.markou@example.com',
  phone: '+30 21 0555 0142',
  country: 'GR',
  bio: 'Operations lead for the online store. I look after fulfilment, returns and the weekly sales review.',
  avatarUrl: null,
}

export const countries: ReadonlyArray<{ id: string; name: string }> = [
  { id: 'AU', name: 'Australia' },
  { id: 'BR', name: 'Brazil' },
  { id: 'CA', name: 'Canada' },
  { id: 'FR', name: 'France' },
  { id: 'DE', name: 'Germany' },
  { id: 'GR', name: 'Greece' },
  { id: 'IN', name: 'India' },
  { id: 'IT', name: 'Italy' },
  { id: 'JP', name: 'Japan' },
  { id: 'NL', name: 'Netherlands' },
  { id: 'ES', name: 'Spain' },
  { id: 'SE', name: 'Sweden' },
  { id: 'GB', name: 'United Kingdom' },
  { id: 'US', name: 'United States' },
]

export const security: SecurityOverview = {
  twoFactorEnabled: false,
  passwordChangedAt: '2026-09-03T08:15:00.000Z',
  sessions: [
    {
      id: 'ses-1',
      device: 'desktop',
      client: 'Firefox on macOS',
      location: 'Athens, Greece',
      lastActiveAt: '2026-12-28T09:42:00.000Z',
      isCurrent: true,
    },
    {
      id: 'ses-2',
      device: 'phone',
      client: 'Safari on iPhone',
      location: 'Athens, Greece',
      lastActiveAt: '2026-12-27T19:05:00.000Z',
      isCurrent: false,
    },
    {
      id: 'ses-3',
      device: 'tablet',
      client: 'Chrome on Android tablet',
      location: 'Thessaloniki, Greece',
      lastActiveAt: '2026-12-21T07:30:00.000Z',
      isCurrent: false,
    },
    {
      id: 'ses-4',
      device: 'desktop',
      client: 'Edge on Windows',
      location: 'Rotterdam, Netherlands',
      lastActiveAt: '2026-12-12T14:18:00.000Z',
      isCurrent: false,
    },
  ],
}

export const notificationGroups: NotificationGroup[] = [
  {
    id: 'orders',
    title: 'Orders',
    description: 'Activity in your store.',
    settings: [
      {
        id: 'orders.new',
        title: 'New orders',
        description: 'An email each time a customer checks out.',
        enabled: true,
      },
      {
        id: 'orders.refunds',
        title: 'Refund requests',
        description: 'When a customer asks for a refund or opens a return.',
        enabled: true,
      },
      {
        id: 'orders.low-stock',
        title: 'Low stock',
        description: 'When a product drops below its reorder level.',
        enabled: false,
      },
    ],
  },
  {
    id: 'account',
    title: 'Account',
    description: 'Changes to your account and team.',
    settings: [
      {
        id: 'account.sign-in',
        title: 'New sign-in',
        description: 'When your account is used on a device we have not seen before.',
        enabled: true,
      },
      {
        id: 'account.team',
        title: 'Team changes',
        description: 'When someone is invited to, or removed from, your workspace.',
        enabled: false,
      },
    ],
  },
  {
    id: 'updates',
    title: 'Product updates',
    description: 'News from us, at most twice a month.',
    settings: [
      {
        id: 'updates.summary',
        title: 'Weekly summary',
        description: 'Sales, top products and traffic for the past week, every Monday.',
        enabled: true,
      },
      {
        id: 'updates.features',
        title: 'New features',
        description: 'Short notes about what changed and how to use it.',
        enabled: false,
      },
    ],
  },
]
