import { formatNumber } from '@/lib/format'

export interface Plan {
  id: 'starter' | 'team' | 'business'
  name: string
  description: string
  /** USD per month when billed monthly. */
  monthly: number
  /** USD per year when billed yearly. */
  yearly: number
  features: string[]
  /** Highlighted as the recommended choice. */
  popular: boolean
  /** The plan this workspace is on. */
  current: boolean
}

export const plans: Plan[] = [
  {
    id: 'starter',
    name: 'Starter',
    description: 'For one person getting their shop in order.',
    monthly: 19,
    yearly: 190,
    features: [
      '1 seat',
      '5 GB storage',
      `${formatNumber(10_000)} API requests a month`,
      'Email support',
    ],
    popular: false,
    current: false,
  },
  {
    id: 'team',
    name: 'Team',
    description: 'For a growing team that shares the work.',
    monthly: 79,
    yearly: 790,
    features: [
      '10 seats',
      '50 GB storage',
      `${formatNumber(250_000)} API requests a month`,
      'Roles and permissions',
      'Support within one working day',
    ],
    popular: true,
    current: true,
  },
  {
    id: 'business',
    name: 'Business',
    description: 'For companies that need control and an audit trail.',
    monthly: 199,
    yearly: 1990,
    features: [
      'Unlimited seats',
      '500 GB storage',
      '2 million API requests a month',
      'Single sign-on',
      'Audit log export',
      'Support within two working hours',
    ],
    popular: false,
    current: false,
  },
]

export interface ComparisonRow {
  feature: string
  /** One value per plan, in the order of `plans`: text, or true/false for included or not. */
  values: [string | boolean, string | boolean, string | boolean]
}

export const comparison: ComparisonRow[] = [
  { feature: 'Seats', values: ['1', '10', 'Unlimited'] },
  { feature: 'Storage', values: ['5 GB', '50 GB', '500 GB'] },
  { feature: 'Dashboards', values: ['3', 'Unlimited', 'Unlimited'] },
  { feature: 'Roles and permissions', values: [false, true, true] },
  { feature: 'Scheduled reports', values: [false, true, true] },
  { feature: 'Single sign-on', values: [false, false, true] },
  { feature: 'Audit log export', values: [false, false, true] },
  { feature: 'Support response', values: ['2 working days', '1 working day', '2 working hours'] },
]
