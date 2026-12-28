import type { BadgeTone } from '@/components/ui/badge'

export type TransactionStatus = 'Paid' | 'Pending' | 'Refunded' | 'Failed'

export const transactionStatusTones: Record<TransactionStatus, BadgeTone> = {
  Paid: 'success',
  Pending: 'warning',
  Refunded: 'neutral',
  Failed: 'danger',
}

export interface Transaction {
  /** Order reference, unique. */
  id: string
  /** ISO date of the charge. */
  date: string
  customer: string
  amount: number
  status: TransactionStatus
}

export const transactions: Transaction[] = [
  {
    id: 'ORD-20418',
    date: '2026-12-01',
    customer: 'Harbour Freight Lines',
    amount: 79,
    status: 'Paid',
  },
  {
    id: 'ORD-20377',
    date: '2026-11-18',
    customer: 'Harbour Freight Lines',
    amount: 24,
    status: 'Pending',
  },
  {
    id: 'ORD-20291',
    date: '2026-11-01',
    customer: 'Harbour Freight Lines',
    amount: 79,
    status: 'Paid',
  },
  {
    id: 'ORD-20164',
    date: '2026-10-09',
    customer: 'Harbour Freight Lines',
    amount: 12,
    status: 'Refunded',
  },
  {
    id: 'ORD-20102',
    date: '2026-10-01',
    customer: 'Harbour Freight Lines',
    amount: 79,
    status: 'Paid',
  },
  {
    id: 'ORD-19987',
    date: '2026-09-01',
    customer: 'Harbour Freight Lines',
    amount: 79,
    status: 'Failed',
  },
  {
    id: 'ORD-19990',
    date: '2026-09-02',
    customer: 'Harbour Freight Lines',
    amount: 79,
    status: 'Paid',
  },
  {
    id: 'ORD-19853',
    date: '2026-08-01',
    customer: 'Harbour Freight Lines',
    amount: 49,
    status: 'Paid',
  },
]

export const currentPlan = {
  name: 'Team',
  price: 79,
  renewsOn: '2027-01-01',
  seats: 10,
} as const

export interface Quota {
  id: string
  label: string
  used: number
  limit: number
  /** How `used` and `limit` are written. */
  unit: 'count' | 'bytes'
}

export const quotas: Quota[] = [
  { id: 'api', label: 'API requests this month', used: 182_400, limit: 250_000, unit: 'count' },
  { id: 'storage', label: 'Storage', used: 38_600_000_000, limit: 50_000_000_000, unit: 'bytes' },
  { id: 'seats', label: 'Seats', used: 9, limit: 10, unit: 'count' },
]

export interface AddOn {
  id: string
  name: string
  description: string
  /** Monthly price in USD. */
  price: number
  enabled: boolean
}

export const addOns: AddOn[] = [
  {
    id: 'support',
    name: 'Priority support',
    description: 'Answers within two working hours.',
    price: 29,
    enabled: true,
  },
  {
    id: 'audit',
    name: 'Audit log export',
    description: 'Download a year of activity as CSV.',
    price: 12,
    enabled: false,
  },
  {
    id: 'storage',
    name: 'Extra storage',
    description: 'Another 100 GB for files and backups.',
    price: 9,
    enabled: true,
  },
  {
    id: 'sandbox',
    name: 'Sandbox workspace',
    description: 'A separate copy for testing changes.',
    price: 15,
    enabled: false,
  },
]

export interface TaxInfo {
  company: string
  taxId: string
  email: string
  address: string
  country: string
}

export const initialTaxInfo: TaxInfo = {
  company: 'Harbour Freight Lines Ltd',
  taxId: 'TX-000-123-456',
  email: 'accounts@company.test',
  address: '12 Quayside Road, Unit 4',
  country: 'Ireland',
}
