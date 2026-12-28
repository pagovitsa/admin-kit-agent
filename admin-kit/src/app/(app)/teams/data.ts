import type { AvatarStatus } from '@/components/ui/avatar'
import type { BadgeTone } from '@/components/ui/badge'

export interface TeamMember {
  id: string
  name: string
  role: string
  department: 'Operations' | 'Product' | 'Support' | 'Finance'
  email: string
  /** Phone in international format; the 555 range is reserved for examples. */
  phone: string
  bio: string
  status: AvatarStatus
}

export const departmentTones: Record<TeamMember['department'], BadgeTone> = {
  Operations: 'info',
  Product: 'violet',
  Support: 'orange',
  Finance: 'success',
}

export const team: TeamMember[] = [
  {
    id: 'm1',
    name: 'Imani Okafor',
    role: 'Operations lead',
    department: 'Operations',
    email: 'imani.okafor@company.test',
    phone: '+1-202-555-0114',
    bio: 'Keeps orders moving from the warehouse floor to the front door.',
    status: 'online',
  },
  {
    id: 'm2',
    name: 'Tomas Lindqvist',
    role: 'Product designer',
    department: 'Product',
    email: 'tomas.lindqvist@company.test',
    phone: '+1-202-555-0127',
    bio: 'Designs the dashboards and tests them with real customers every week.',
    status: 'away',
  },
  {
    id: 'm3',
    name: 'Priya Raman',
    role: 'Support manager',
    department: 'Support',
    email: 'priya.raman@company.test',
    phone: '+1-202-555-0139',
    bio: 'Runs the help desk and writes most of the guides you will read.',
    status: 'online',
  },
  {
    id: 'm4',
    name: 'Mateo Fuentes',
    role: 'Finance analyst',
    department: 'Finance',
    email: 'mateo.fuentes@company.test',
    phone: '+1-202-555-0142',
    bio: 'Reconciles payouts and keeps the monthly numbers honest.',
    status: 'offline',
  },
  {
    id: 'm5',
    name: 'Hana Kobayashi',
    role: 'Engineering manager',
    department: 'Product',
    email: 'hana.kobayashi@company.test',
    phone: '+1-202-555-0158',
    bio: 'Leads the platform team and reviews more pull requests than anyone.',
    status: 'busy',
  },
  {
    id: 'm6',
    name: 'Kwame Mensah',
    role: 'Logistics coordinator',
    department: 'Operations',
    email: 'kwame.mensah@company.test',
    phone: '+1-202-555-0163',
    bio: 'Plans carrier routes and negotiates the delivery windows.',
    status: 'online',
  },
  {
    id: 'm7',
    name: 'Zofia Nowak',
    role: 'Support specialist',
    department: 'Support',
    email: 'zofia.nowak@company.test',
    phone: '+1-202-555-0176',
    bio: 'First to answer in the morning queue, in three languages.',
    status: 'away',
  },
  {
    id: 'm8',
    name: 'Rafael Azevedo de Albuquerque Monteiro',
    role: 'Accounts payable',
    department: 'Finance',
    email: 'rafael.monteiro@company.test',
    phone: '+1-202-555-0185',
    bio: 'Pays suppliers on time and chases the invoices that go missing.',
    status: 'offline',
  },
]
