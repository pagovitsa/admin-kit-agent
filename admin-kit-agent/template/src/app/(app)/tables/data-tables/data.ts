import type { BadgeTone } from '@/components/ui/badge'

export type CustomerStatus = 'Active' | 'Trial' | 'Past due' | 'Churned'
export type CustomerPlan = 'Starter' | 'Team' | 'Business'

export const customerStatusTones: Record<CustomerStatus, BadgeTone> = {
  Active: 'success',
  Trial: 'info',
  'Past due': 'warning',
  Churned: 'neutral',
}

export interface Customer {
  id: string
  name: string
  email: string
  company: string
  plan: CustomerPlan
  status: CustomerStatus
  orders: number
  spent: number
  /** ISO date the account was created. */
  joined: string
}

type CustomerSeed = [
  name: string,
  company: string,
  plan: CustomerPlan,
  status: CustomerStatus,
  orders: number,
  spent: number,
  joined: string,
]

const seeds: CustomerSeed[] = [
  ['Imani Okafor', 'Harbour Freight Lines', 'Business', 'Active', 148, 48210.5, '2023-02-11'],
  ['Tomas Lindqvist', 'Lindqvist & Daughters Trading', 'Team', 'Active', 62, 12840, '2023-06-02'],
  ['Priya Raman', 'Saffron Table Catering', 'Starter', 'Trial', 3, 214.9, '2026-02-27'],
  ['Mateo Fuentes', 'Fuentes Studio', 'Team', 'Past due', 41, 7320.25, '2024-01-19'],
  ['Hana Kobayashi', 'Kobo Paper Goods', 'Business', 'Active', 203, 61990, '2022-09-05'],
  ['Oluwaseun Adeyemi', 'Adeyemi Electricals', 'Starter', 'Churned', 7, 640, '2023-11-23'],
  ['Zofia Nowak', 'Nowak Ceramics', 'Team', 'Active', 55, 9875.4, '2024-04-08'],
  ['Kwame Mensah', 'Mensah Cocoa Collective', 'Business', 'Active', 119, 33410, '2023-03-30'],
  ['Elif Demir', 'Demir Textiles', 'Starter', 'Active', 18, 1920.75, '2025-01-14'],
  ['Rafael Azevedo', 'Azevedo Surfboards', 'Team', 'Trial', 2, 180, '2026-03-02'],
  ['Aiyana Redcloud', 'Redcloud Outfitters', 'Team', 'Active', 77, 15230.6, '2023-08-17'],
  ['Niamh Gallagher', 'Gallagher Bookbinders', 'Starter', 'Past due', 11, 890.3, '2024-10-01'],
  ['Arjun Mehta', 'Mehta Spice Works', 'Business', 'Active', 176, 52700, '2022-12-12'],
  ['Sofia Lindgren', 'Lindgren Cycles', 'Team', 'Active', 49, 8420, '2024-05-21'],
  ['Tevita Fonua', 'Fonua Boat Repairs', 'Starter', 'Churned', 4, 310.5, '2024-02-09'],
  ['Leila Haddad', 'Haddad Olive Press', 'Team', 'Active', 68, 11980.9, '2023-10-03'],
  ['Jonas Becker', 'Becker Werkzeuge', 'Business', 'Past due', 95, 27640, '2023-01-26'],
  ['Mei-Ling Chow', 'Chow Tea Importers', 'Team', 'Active', 83, 16750.2, '2023-05-15'],
  ['Santiago Rojas', 'Rojas Coffee Roasters', 'Starter', 'Trial', 1, 96, '2026-03-09'],
  ['Amara Diallo', 'Diallo Shea Cooperative', 'Team', 'Active', 37, 6210.8, '2024-08-28'],
  ['Viktor Horvat', 'Horvat Glassworks', 'Starter', 'Active', 22, 2480, '2025-03-06'],
  ['Naledi Khumalo', 'Khumalo Print House', 'Business', 'Active', 131, 39860.4, '2022-11-18'],
  ['Ewan MacLeod', 'MacLeod Woollens', 'Team', 'Churned', 15, 2105, '2023-07-07'],
  ['Carmen Ibáñez', 'Ibáñez Guitar Workshop', 'Starter', 'Active', 9, 1340.6, '2025-06-19'],
  ['Thabo Nkosi', 'Nkosi Solar Installers', 'Business', 'Active', 108, 44120, '2023-04-04'],
  ['Ingrid Solberg', 'Solberg Fjord Kayaks', 'Team', 'Trial', 2, 260.4, '2026-02-18'],
  ['Farid Rahimi', 'Rahimi Carpets', 'Team', 'Active', 59, 13360, '2024-03-12'],
  ['Lucía Paredes', 'Paredes Bakery Supply', 'Starter', 'Past due', 13, 1175.25, '2024-12-02'],
  ['Kenji Watanabe', 'Watanabe Knife Makers', 'Business', 'Active', 164, 58930.75, '2022-10-10'],
  ['Adaeze Nwosu', 'Nwosu Fabrics', 'Team', 'Active', 46, 7785, '2024-06-25'],
  ['Henrik Aaltonen', 'Aaltonen Sauna Stoves', 'Starter', 'Active', 16, 2890.9, '2025-02-03'],
  ['Mariam Tahir', 'Tahir Pharmacy Supplies', 'Business', 'Active', 142, 47305.1, '2023-02-28'],
  ['Diego Castaño', 'Castaño Leatherworks', 'Team', 'Churned', 20, 3015, '2023-09-14'],
  ['Yara Mansour', 'Mansour Perfumery', 'Starter', 'Trial', 1, 74.5, '2026-03-11'],
  ['Bongani Zulu', 'Zulu Motor Spares', 'Team', 'Active', 71, 14260.3, '2023-12-06'],
  ['Freya Andersen', 'Andersen Lighting', 'Business', 'Past due', 88, 25490, '2023-05-29'],
  ['Rohan Kapoor', 'Kapoor Instruments', 'Team', 'Active', 53, 9140.6, '2024-07-16'],
  ['Marta Kowalczyk', 'Kowalczyk Garden Centre', 'Starter', 'Active', 24, 3275.8, '2025-04-22'],
  ['Emeka Obi', 'Obi Cold Storage', 'Business', 'Active', 127, 41870, '2022-08-31'],
  [
    'Maximiliana Wolfeschlegelsteinhausen-Bergerdorff',
    'Wolfeschlegelsteinhausen-Bergerdorff International Holdings',
    'Business',
    'Active',
    2480,
    1284650.75,
    '2021-01-04',
  ],
]

const COMBINING_MARKS = /\p{M}/gu
const NON_ASCII_LETTERS = /[^a-z]+/g

function toEmail(name: string): string {
  const local = name
    .normalize('NFD')
    .replace(COMBINING_MARKS, '')
    .toLowerCase()
    .replace(NON_ASCII_LETTERS, ' ')
    .trim()
    .split(' ')
    .join('.')
  return `${local}@customer.test`
}

/** Forty sample customers; the last one has deliberately long values. */
export const customers: Customer[] = seeds.map(
  ([name, company, plan, status, orders, spent, joined], index) => ({
    id: `CUS-${String(index + 1).padStart(4, '0')}`,
    name,
    email: toEmail(name),
    company,
    plan,
    status,
    orders,
    spent,
    joined,
  }),
)
