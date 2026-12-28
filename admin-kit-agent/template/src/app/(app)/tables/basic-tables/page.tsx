import { Ellipsis } from 'lucide-react'
import type { Metadata } from 'next'

import { DemoCard } from '@/components/shell/demo-card'
import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Avatar } from '@/components/ui/avatar'
import { Badge, BadgeDot } from '@/components/ui/badge'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'
import { IconButton } from '@/components/ui/button'
import { Menu, MenuItem, MenuSeparator, MenuTrigger } from '@/components/ui/menu'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/cn'
import { formatCurrency, formatDate, formatNumber, formatPercent } from '@/lib/format'

import { memberStatusTones, members, orderStatusTones, orders, products, shipments } from './data'

export const metadata: Metadata = { title: 'Basic tables' }

function EntityCell({ name, caption }: { name: string; caption: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar name={name} size={40} />
      <div className="min-w-0">
        <p className="truncate font-medium whitespace-nowrap text-fg">{name}</p>
        <p className="truncate text-xs leading-4 text-fg-subtle">{caption}</p>
      </div>
    </div>
  )
}

export default function BasicTablesPage() {
  return (
    <Page>
      <PageHeader title="Basic tables">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>Tables</Breadcrumb>
          <Breadcrumb>Basic tables</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <DemoCard
          title="Recent orders"
          description="Lined header, entity cell, status badges, a right-aligned amount and a row menu."
          bodyClassName="p-0 md:p-0"
        >
          <TableContainer>
            <Table className="min-w-200">
              <TableCaption>Recent orders</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead align="end">Total</TableHead>
                  <TableHead align="end">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium whitespace-nowrap tabular-nums">
                      #{order.id}
                    </TableCell>
                    <TableCell>
                      <EntityCell name={order.customer} caption={order.email} />
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-fg-muted">
                      {formatDate(order.date)}
                    </TableCell>
                    <TableCell>
                      <Badge tone={orderStatusTones[order.status]}>{order.status}</Badge>
                    </TableCell>
                    <TableCell align="end" className="font-medium">
                      {formatCurrency(order.total)}
                    </TableCell>
                    <TableCell align="end" className="py-2">
                      <MenuTrigger>
                        <IconButton size="xs" aria-label={`Actions for order ${order.id}`}>
                          <Ellipsis strokeWidth={1.5} />
                        </IconButton>
                        <Menu>
                          <MenuItem>View order</MenuItem>
                          <MenuItem>Download invoice</MenuItem>
                          <MenuItem>Email the customer</MenuItem>
                          <MenuSeparator />
                          <MenuItem tone="danger">Cancel order {order.id}</MenuItem>
                        </Menu>
                      </MenuTrigger>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </DemoCard>

        <DemoCard
          title="Team members"
          description="Filled header with rounded ends, inside the card padding."
        >
          <TableContainer>
            <Table className="min-w-180">
              <TableCaption>Team members</TableCaption>
              <TableHeader variant="filled">
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Team</TableHead>
                  <TableHead>Last active</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.map((member) => (
                  <TableRow key={member.email}>
                    <TableCell>
                      <EntityCell name={member.name} caption={member.email} />
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{member.role}</TableCell>
                    <TableCell className="whitespace-nowrap text-fg-muted">{member.team}</TableCell>
                    <TableCell className="whitespace-nowrap text-fg-muted">
                      {member.lastActive}
                    </TableCell>
                    <TableCell>
                      <Badge tone={memberStatusTones[member.status]}>
                        <BadgeDot />
                        {member.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </DemoCard>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <DemoCard
            title="Inventory"
            description="Numeric columns are right-aligned with tabular figures, so digits line up."
            bodyClassName="p-0 md:p-0"
          >
            <TableContainer>
              <Table className="min-w-140">
                <TableCaption>Inventory</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead align="end">In stock</TableHead>
                    <TableHead align="end">Price</TableHead>
                    <TableHead align="end">Sold vs last month</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((product) => (
                    <TableRow key={product.sku}>
                      <TableCell>
                        <p className="font-medium whitespace-nowrap text-fg">{product.name}</p>
                        <p className="text-xs leading-4 text-fg-subtle">{product.sku}</p>
                      </TableCell>
                      <TableCell align="end">
                        {product.stock === 0 ? (
                          <Badge tone="danger">Out of stock</Badge>
                        ) : (
                          formatNumber(product.stock)
                        )}
                      </TableCell>
                      <TableCell align="end">{formatCurrency(product.price)}</TableCell>
                      <TableCell
                        align="end"
                        className={cn(
                          'font-medium',
                          product.change < 0 ? 'text-danger' : 'text-success',
                        )}
                      >
                        {formatPercent(product.change, { signDisplay: 'always' })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </DemoCard>

          <DemoCard
            title="Long content"
            description="A visible caption; long cells wrap or truncate and the table scrolls sideways before the page does."
            bodyClassName="p-0 md:p-0"
          >
            <TableContainer>
              <Table className="min-w-160">
                <TableCaption visibility="visible">
                  Shipments leaving this week, heaviest first.
                </TableCaption>
                <TableHeader variant="filled">
                  <TableRow>
                    <TableHead>Reference</TableHead>
                    <TableHead>Destination</TableHead>
                    <TableHead>Contents</TableHead>
                    <TableHead align="end">Parcels</TableHead>
                    <TableHead align="end">Weight</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shipments.map((shipment) => (
                    <TableRow key={shipment.reference}>
                      <TableCell className="font-medium whitespace-nowrap tabular-nums">
                        {shipment.reference}
                      </TableCell>
                      <TableCell className="max-w-48">
                        <p className="truncate" title={shipment.destination}>
                          {shipment.destination}
                        </p>
                      </TableCell>
                      <TableCell className="max-w-56 text-fg-muted">
                        <p className="line-clamp-2">{shipment.contents}</p>
                      </TableCell>
                      <TableCell align="end">{formatNumber(shipment.parcels)}</TableCell>
                      <TableCell align="end" className="whitespace-nowrap">
                        {formatNumber(shipment.weightKg, { maximumFractionDigits: 1 })}&nbsp;kg
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </DemoCard>
        </div>
      </PageContent>
    </Page>
  )
}
