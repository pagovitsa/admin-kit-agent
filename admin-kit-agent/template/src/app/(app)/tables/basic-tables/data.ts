import type { BadgeTone } from '@/components/ui/badge'

export type OrderStatus = 'Delivered' | 'Shipped' | 'Processing' | 'Pending' | 'Refunded' | 'Failed'

export const orderStatusTones: Record<OrderStatus, BadgeTone> = {
  Delivered: 'success',
  Shipped: 'violet',
  Processing: 'info',
  Pending: 'warning',
  Refunded: 'orange',
  Failed: 'danger',
}

export interface Order {
  id: string
  customer: string
  email: string
  date: string
  status: OrderStatus
  total: number
}

export const orders: Order[] = [
  {
    id: '10482',
    customer: 'Imani Okafor',
    email: 'imani.okafor@company.test',
    date: '2026-03-14',
    status: 'Delivered',
    total: 1284.5,
  },
  {
    id: '10481',
    customer: 'Tomas Lindqvist',
    email: 'tomas@lindqvist.test',
    date: '2026-03-14',
    status: 'Shipped',
    total: 342,
  },
  {
    id: '10480',
    customer: 'Priya Raman',
    email: 'priya.raman@harbour.test',
    date: '2026-03-13',
    status: 'Processing',
    total: 2190.75,
  },
  {
    id: '10479',
    customer: 'Mateo Fuentes',
    email: 'mateo@fuentes-studio.test',
    date: '2026-03-12',
    status: 'Pending',
    total: 86.2,
  },
  {
    id: '10478',
    customer: 'Hana Kobayashi',
    email: 'hana.k@kobo.test',
    date: '2026-03-12',
    status: 'Refunded',
    total: 459,
  },
  {
    id: '10477',
    customer: 'Oluwaseun Adeyemi',
    email: 'seun@adeyemi.test',
    date: '2026-03-11',
    status: 'Failed',
    total: 1020,
  },
]

export type MemberStatus = 'Active' | 'Invited' | 'Suspended'

export const memberStatusTones: Record<MemberStatus, BadgeTone> = {
  Active: 'success',
  Invited: 'warning',
  Suspended: 'neutral',
}

export interface Member {
  name: string
  email: string
  role: string
  team: string
  lastActive: string
  status: MemberStatus
}

export const members: Member[] = [
  {
    name: 'Imani Okafor',
    email: 'imani.okafor@company.test',
    role: 'Administrator',
    team: 'Operations',
    lastActive: '2 minutes ago',
    status: 'Active',
  },
  {
    name: 'Tomas Lindqvist',
    email: 'tomas.lindqvist@company.test',
    role: 'Editor',
    team: 'Finance',
    lastActive: '1 hour ago',
    status: 'Active',
  },
  {
    name: 'Priya Raman',
    email: 'priya.raman@company.test',
    role: 'Editor',
    team: 'Finance',
    lastActive: 'Yesterday',
    status: 'Active',
  },
  {
    name: 'Mateo Fuentes',
    email: 'mateo.fuentes@company.test',
    role: 'Viewer',
    team: 'Support',
    lastActive: 'Not yet signed in',
    status: 'Invited',
  },
  {
    name: 'Hana Kobayashi',
    email: 'hana.kobayashi@company.test',
    role: 'Viewer',
    team: 'Sales',
    lastActive: '3 weeks ago',
    status: 'Suspended',
  },
]

export interface Product {
  name: string
  sku: string
  stock: number
  price: number
  /** Change in units sold against last month, as a fraction. */
  change: number
}

export const products: Product[] = [
  { name: 'Oak desk, 140 cm', sku: 'DSK-140-OAK', stock: 4, price: 489, change: 0.124 },
  { name: 'Task chair, graphite', sku: 'CHR-TSK-GRA', stock: 212, price: 219, change: 0.038 },
  { name: 'Monitor arm, dual', sku: 'ARM-DUO-BLK', stock: 57, price: 94.5, change: -0.061 },
  { name: 'Felt desk mat, large', sku: 'MAT-FLT-LRG', stock: 1380, price: 28, change: 0.202 },
  { name: 'Cable tray, steel', sku: 'TRY-CBL-STL', stock: 0, price: 36.75, change: -0.154 },
]

export interface Shipment {
  reference: string
  destination: string
  contents: string
  parcels: number
  weightKg: number
}

export const shipments: Shipment[] = [
  {
    reference: 'SHP-2026-000418',
    destination:
      'Rotterdam central distribution centre, building C, dock 14, Harbour Road 18, 3011 Rotterdam',
    contents:
      'Replacement shipment for the pallet damaged in transit: 12 oak desks, 24 task chairs and assorted cable trays',
    parcels: 38,
    weightKg: 1264.5,
  },
  {
    reference: 'SHP-2026-000419',
    destination: 'Malmö depot',
    contents: 'Desk mats',
    parcels: 2,
    weightKg: 18,
  },
  {
    reference: 'SHP-2026-000420',
    destination: 'Lindqvist & Daughters Trading, Västra Hamngatan 7, 411 17 Gothenburg',
    contents: 'Monitor arms, dual',
    parcels: 6,
    weightKg: 74.2,
  },
]
