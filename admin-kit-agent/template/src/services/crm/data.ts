import type {
  AgendaItem,
  CrmActivity,
  CrmKpi,
  LeadPeriod,
  LeadPoint,
  LeadReport,
  LeadSource,
  SalesRep,
} from './types'

export const kpis: CrmKpi[] = [
  { id: 'revenue', label: 'Revenue won', value: 284_600, format: 'currency', delta: 0.086 },
  { id: 'leads', label: 'New leads', value: 1_248, format: 'number', delta: 0.123 },
  { id: 'deals', label: 'Deals closed', value: 96, format: 'number', delta: -0.042 },
  { id: 'customers', label: 'Active customers', value: 2_316, format: 'number', delta: 0.031 },
]

const year: LeadPoint[] = [
  { label: 'Jul', leads: 640, converted: 118 },
  { label: 'Aug', leads: 705, converted: 131 },
  { label: 'Sep', leads: 782, converted: 149 },
  { label: 'Oct', leads: 760, converted: 152 },
  { label: 'Nov', leads: 834, converted: 171 },
  { label: 'Dec', leads: 690, converted: 128 },
  { label: 'Jan', leads: 912, converted: 187 },
  { label: 'Feb', leads: 968, converted: 204 },
  { label: 'Mar', leads: 1_054, converted: 229 },
  { label: 'Apr', leads: 1_102, converted: 236 },
  { label: 'May', leads: 1_176, converted: 261 },
  { label: 'Jun', leads: 1_248, converted: 284 },
]

function buildReport(
  period: LeadPeriod,
  points: LeadPoint[],
  leadsDelta: number,
  conversionDelta: number,
): LeadReport {
  const leads = points.reduce((sum, point) => sum + point.leads, 0)
  const converted = points.reduce((sum, point) => sum + point.converted, 0)
  return { period, leads, leadsDelta, conversionRate: converted / leads, conversionDelta, points }
}

export const leadReports: Record<LeadPeriod, LeadReport> = {
  '6m': buildReport('6m', year.slice(6), 0.184, 0.027),
  '12m': buildReport('12m', year, 0.312, 0.041),
}

export const reps: SalesRep[] = [
  {
    id: 'r1',
    name: 'Amara Nwosu',
    region: 'North America',
    dealsClosed: 24,
    revenue: 78_400,
    quotaAttainment: 1.08,
  },
  {
    id: 'r2',
    name: 'Lukas Brandt',
    region: 'DACH',
    dealsClosed: 19,
    revenue: 61_250,
    quotaAttainment: 0.94,
  },
  {
    id: 'r3',
    name: 'Sofia Marchetti',
    region: 'Southern Europe',
    dealsClosed: 17,
    revenue: 52_900,
    quotaAttainment: 0.81,
  },
  {
    id: 'r4',
    name: 'Kenji Watanabe',
    region: 'Asia Pacific',
    dealsClosed: 15,
    revenue: 44_300,
    quotaAttainment: 0.72,
  },
  {
    id: 'r5',
    name: 'Elena Petrova',
    region: 'Nordics',
    dealsClosed: 12,
    revenue: 29_750,
    quotaAttainment: 0.58,
  },
  {
    id: 'r6',
    name: 'Mateo Fernández',
    region: 'Latin America',
    dealsClosed: 9,
    revenue: 18_000,
    quotaAttainment: 0.41,
  },
]

export const agenda: AgendaItem[] = [
  {
    id: 'g1',
    kind: 'call',
    title: 'Discovery call',
    contact: 'Harborline Freight',
    startsAt: '2026-07-01T08:30:00Z',
    endsAt: '2026-07-01T09:00:00Z',
  },
  {
    id: 'g2',
    kind: 'meeting',
    title: 'Renewal review',
    contact: 'Northfield Clinics',
    startsAt: '2026-07-01T10:00:00Z',
    endsAt: '2026-07-01T11:00:00Z',
  },
  {
    id: 'g3',
    kind: 'task',
    title: 'Send revised proposal',
    contact: 'Oakmont Studios',
    startsAt: '2026-07-01T13:00:00Z',
    endsAt: '2026-07-01T13:30:00Z',
  },
  {
    id: 'g4',
    kind: 'meeting',
    title: 'Product demo',
    contact: 'Brightside Retail',
    startsAt: '2026-07-01T14:30:00Z',
    endsAt: '2026-07-01T15:15:00Z',
  },
  {
    id: 'g5',
    kind: 'call',
    title: 'Contract questions',
    contact: 'Tidewater Energy',
    startsAt: '2026-07-02T09:00:00Z',
    endsAt: '2026-07-02T09:30:00Z',
  },
]

export const sources: LeadSource[] = [
  { id: 'website', label: 'Website forms', value: 486 },
  { id: 'referrals', label: 'Referrals', value: 352 },
  { id: 'events', label: 'Events', value: 241 },
  { id: 'outbound', label: 'Outbound', value: 169 },
]

export const activity: CrmActivity[] = [
  {
    id: 'c1',
    kind: 'payment',
    actor: 'Amara Nwosu',
    summary: 'closed the Northfield Clinics renewal for $18,400.',
    at: '2026-06-30T15:10:00Z',
  },
  {
    id: 'c2',
    kind: 'created',
    actor: 'Lukas Brandt',
    summary: 'added 12 leads from the Vienna trade fair.',
    at: '2026-06-30T12:35:00Z',
  },
  {
    id: 'c3',
    kind: 'message',
    actor: 'Sofia Marchetti',
    summary: 'logged a call with Oakmont Studios.',
    at: '2026-06-30T09:50:00Z',
  },
  {
    id: 'c4',
    kind: 'updated',
    actor: 'Kenji Watanabe',
    summary: 'moved Brightside Retail to “Negotiation”.',
    at: '2026-06-29T17:20:00Z',
  },
  {
    id: 'c5',
    kind: 'alert',
    actor: 'Pipeline monitor',
    summary: 'flagged 4 deals with no activity for 14 days.',
    at: '2026-06-29T07:00:00Z',
  },
  {
    id: 'c6',
    kind: 'member',
    actor: 'Elena Petrova',
    summary: 'was assigned the Nordics territory.',
    at: '2026-06-28T10:15:00Z',
  },
  {
    id: 'c7',
    kind: 'updated',
    actor: 'Mateo Fernández',
    summary: 'changed the close date for Tidewater Energy.',
    at: '2026-06-27T14:40:00Z',
  },
  {
    id: 'c8',
    kind: 'created',
    actor: 'Amara Nwosu',
    summary: 'created a quote for Harborline Freight.',
    at: '2026-06-26T11:05:00Z',
  },
]
