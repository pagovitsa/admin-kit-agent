import type {
  Agent,
  AiActivity,
  AiKpi,
  ProviderDistribution,
  UsageEntry,
  UsagePeriod,
  WeeklyActivityPoint,
} from './types'

export const kpis: AiKpi[] = [
  { id: 'agents', label: 'Active agents', value: 18, format: 'number', delta: 0.125 },
  { id: 'tokens', label: 'Tokens processed', value: 42_800_000, format: 'compact', delta: 0.214 },
  {
    id: 'latency',
    label: 'Median latency',
    value: 842,
    format: 'milliseconds',
    delta: -0.063,
    improvesWhen: 'down',
  },
  { id: 'successRate', label: 'Success rate', value: 0.9762, format: 'percent', delta: 0.008 },
  {
    id: 'spend',
    label: 'Model spend',
    value: 3_940,
    format: 'currency',
    delta: 0.097,
    improvesWhen: 'down',
  },
]

export const providers: Record<UsagePeriod, ProviderDistribution> = {
  monthly: {
    period: 'monthly',
    providers: [
      { id: 'a', label: 'Provider A', value: 19_400_000 },
      { id: 'b', label: 'Provider B', value: 12_900_000 },
      { id: 'c', label: 'Provider C', value: 7_300_000 },
      { id: 'd', label: 'Self-hosted', value: 3_200_000 },
    ],
  },
  yearly: {
    period: 'yearly',
    providers: [
      { id: 'a', label: 'Provider A', value: 176_000_000 },
      { id: 'b', label: 'Provider B', value: 148_000_000 },
      { id: 'c', label: 'Provider C', value: 61_000_000 },
      { id: 'd', label: 'Self-hosted', value: 22_000_000 },
    ],
  },
}

export const weeklyActivity: WeeklyActivityPoint[] = [
  { label: 'Mon', completed: 4_120, failed: 96 },
  { label: 'Tue', completed: 4_680, failed: 121 },
  { label: 'Wed', completed: 5_240, failed: 104 },
  { label: 'Thu', completed: 5_010, failed: 138 },
  { label: 'Fri', completed: 4_470, failed: 87 },
  { label: 'Sat', completed: 2_130, failed: 41 },
  { label: 'Sun', completed: 1_860, failed: 35 },
]

export const usage: UsageEntry[] = [
  { id: 'u1', name: 'Support triage', tokens: 14_200_000, requests: 48_300, share: 0.33 },
  { id: 'u2', name: 'Document summaries', tokens: 10_600_000, requests: 12_750, share: 0.25 },
  { id: 'u3', name: 'Code review assistant', tokens: 8_100_000, requests: 9_420, share: 0.19 },
  { id: 'u4', name: 'Sales email drafts', tokens: 5_900_000, requests: 21_800, share: 0.14 },
  { id: 'u5', name: 'Search re-ranking', tokens: 4_000_000, requests: 96_100, share: 0.09 },
]

export const agents: Agent[] = [
  {
    id: 'g1',
    name: 'Inbox Sorter',
    purpose: 'Labels and routes support email',
    status: 'active',
    runs: 1_842,
  },
  {
    id: 'g2',
    name: 'Brief Writer',
    purpose: 'Summarises long documents',
    status: 'active',
    runs: 506,
  },
  {
    id: 'g3',
    name: 'Pull Request Reader',
    purpose: 'Comments on code changes',
    status: 'idle',
    runs: 73,
  },
  {
    id: 'g4',
    name: 'Lead Researcher',
    purpose: 'Enriches new CRM leads',
    status: 'paused',
    runs: 0,
  },
  {
    id: 'g5',
    name: 'Invoice Checker',
    purpose: 'Matches invoices to orders',
    status: 'failing',
    runs: 118,
  },
]

export const activity: AiActivity[] = [
  {
    id: 'i1',
    kind: 'launch',
    actor: 'Noor Haddad',
    summary: 'deployed version 14 of Inbox Sorter.',
    at: '2026-06-30T15:05:00Z',
  },
  {
    id: 'i2',
    kind: 'alert',
    actor: 'Invoice Checker',
    summary: 'failed 9 runs in a row on a schema change.',
    at: '2026-06-30T13:20:00Z',
  },
  {
    id: 'i3',
    kind: 'updated',
    actor: 'Jonas Albrecht',
    summary: 'lowered the temperature of Brief Writer to 0.2.',
    at: '2026-06-30T10:40:00Z',
  },
  {
    id: 'i4',
    kind: 'payment',
    actor: 'Billing',
    summary: 'raised the monthly model budget to $5,000.',
    at: '2026-06-29T09:00:00Z',
  },
  {
    id: 'i5',
    kind: 'created',
    actor: 'Camille Laurent',
    summary: 'added an evaluation set with 240 cases.',
    at: '2026-06-28T16:15:00Z',
  },
  {
    id: 'i6',
    kind: 'member',
    actor: 'Ravi Menon',
    summary: 'was given access to production agents.',
    at: '2026-06-27T11:30:00Z',
  },
]
