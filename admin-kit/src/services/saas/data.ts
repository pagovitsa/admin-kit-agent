import type {
  CustomerGrowth,
  GrowthPeriod,
  GrowthPoint,
  PlanShare,
  SaasActivity,
  SaasKpi,
  SignUp,
} from './types'

export const kpis: SaasKpi[] = [
  {
    id: 'mrr',
    label: 'Monthly recurring revenue',
    value: 128_450,
    format: 'currency',
    delta: 0.058,
  },
  { id: 'customers', label: 'Paying customers', value: 3_482, format: 'number', delta: 0.034 },
  { id: 'growth', label: 'Net revenue growth', value: 0.0612, format: 'percent', delta: 0.011 },
  {
    id: 'churn',
    label: 'Customer churn',
    value: 0.0187,
    format: 'percent',
    delta: -0.004,
    improvesWhen: 'down',
  },
  { id: 'trials', label: 'Active trials', value: 264, format: 'number', delta: 0.142 },
]

function buildGrowth(period: GrowthPeriod, delta: number, points: GrowthPoint[]): CustomerGrowth {
  return {
    period,
    delta,
    points,
    netNew: points.reduce((sum, point) => sum + point.added - point.churned, 0),
  }
}

export const growth: Record<GrowthPeriod, CustomerGrowth> = {
  monthly: buildGrowth('monthly', 0.126, [
    { label: 'Jul', added: 142, churned: 48 },
    { label: 'Aug', added: 156, churned: 52 },
    { label: 'Sep', added: 171, churned: 49 },
    { label: 'Oct', added: 164, churned: 57 },
    { label: 'Nov', added: 188, churned: 54 },
    { label: 'Dec', added: 149, churned: 61 },
    { label: 'Jan', added: 203, churned: 58 },
    { label: 'Feb', added: 196, churned: 55 },
    { label: 'Mar', added: 224, churned: 63 },
    { label: 'Apr', added: 231, churned: 60 },
    { label: 'May', added: 248, churned: 66 },
    { label: 'Jun', added: 262, churned: 64 },
  ]),
  yearly: buildGrowth('yearly', 0.284, [
    { label: '2021', added: 410, churned: 96 },
    { label: '2022', added: 780, churned: 214 },
    { label: '2023', added: 1_120, churned: 338 },
    { label: '2024', added: 1_540, churned: 472 },
    { label: '2025', added: 1_980, churned: 611 },
    { label: '2026', added: 1_364, churned: 366 },
  ]),
}

export const plans: PlanShare[] = [
  { id: 'team', label: 'Team', value: 1_498 },
  { id: 'starter', label: 'Starter', value: 1_114 },
  { id: 'business', label: 'Business', value: 662 },
  { id: 'enterprise', label: 'Enterprise', value: 208 },
]

export const signUps: SignUp[] = [
  {
    id: 's1',
    name: 'Hannah Keller',
    company: 'Larkspur Design',
    plan: 'team',
    at: '2026-06-30T15:32:00Z',
  },
  {
    id: 's2',
    name: 'Omar Farouk',
    company: 'Redwood Analytics',
    plan: 'business',
    at: '2026-06-30T13:08:00Z',
  },
  {
    id: 's3',
    name: 'Yuki Sato',
    company: 'Paper Crane Studio',
    plan: 'starter',
    at: '2026-06-30T09:47:00Z',
  },
  {
    id: 's4',
    name: 'Isabela Rocha',
    company: 'Meridian Logistics',
    plan: 'enterprise',
    at: '2026-06-29T17:21:00Z',
  },
  {
    id: 's5',
    name: 'Nikos Papadakis',
    company: 'Aegean Outfitters',
    plan: 'team',
    at: '2026-06-29T11:54:00Z',
  },
]

export const activity: SaasActivity[] = [
  {
    id: 'e1',
    kind: 'payment',
    actor: 'Meridian Logistics',
    summary: 'upgraded from Business to Enterprise.',
    at: '2026-06-30T16:02:00Z',
  },
  {
    id: 'e2',
    kind: 'member',
    actor: 'Redwood Analytics',
    summary: 'invited 14 teammates to their workspace.',
    at: '2026-06-30T13:40:00Z',
  },
  {
    id: 'e3',
    kind: 'alert',
    actor: 'Billing',
    summary: 'could not charge the card on file for Fernhill Labs.',
    at: '2026-06-30T08:15:00Z',
  },
  {
    id: 'e4',
    kind: 'message',
    actor: 'Larkspur Design',
    summary: 'opened a support request about data export.',
    at: '2026-06-29T14:28:00Z',
  },
  {
    id: 'e5',
    kind: 'updated',
    actor: 'Paper Crane Studio',
    summary: 'switched to annual billing.',
    at: '2026-06-29T10:05:00Z',
  },
  {
    id: 'e6',
    kind: 'launch',
    actor: 'Release team',
    summary: 'shipped version 4.8 to all workspaces.',
    at: '2026-06-28T07:30:00Z',
  },
]
