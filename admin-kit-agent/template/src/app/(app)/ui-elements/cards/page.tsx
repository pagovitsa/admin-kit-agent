import { Banknote, Ellipsis, Inbox, PackageCheck, Plus, Users } from 'lucide-react'
import type { Metadata } from 'next'

import { DemoCard, DemoGrid } from '@/components/shell/demo-card'
import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Badge } from '@/components/ui/badge'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'
import { Button, IconButton } from '@/components/ui/button'
import {
  Card,
  CardActions,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardSection,
  CardTitle,
} from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { ResizableGroup, ResizablePanel, ResizableSeparator } from '@/components/ui/resizable'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Skeleton, SkeletonText } from '@/components/ui/skeleton'
import { StatCard, StatCardSkeleton, StatDelta } from '@/components/ui/stat-card'
import { formatCurrency, formatNumber } from '@/lib/format'

import { RetryDemo } from './_components/state-demos'

export const metadata: Metadata = { title: 'Cards' }

const activity = [
  { id: 1, text: 'Imani Okafor approved purchase order 2291', time: '09:12' },
  { id: 2, text: 'Stock count finished for the Rotterdam warehouse', time: '09:40' },
  { id: 3, text: 'Tomas Lindqvist exported the March ledger', time: '10:05' },
  { id: 4, text: 'Three invoices were marked as overdue', time: '10:31' },
  { id: 5, text: 'Priya Raman invited two people to Finance', time: '11:02' },
  { id: 6, text: 'Carrier rates were updated for Zone 4', time: '11:48' },
  { id: 7, text: 'Mateo Fuentes closed support ticket 8817', time: '12:15' },
  { id: 8, text: 'Weekly backup completed', time: '13:00' },
  { id: 9, text: 'Hana Kobayashi changed the tax rate for Japan', time: '13:26' },
  { id: 10, text: 'Return 5530 was received and inspected', time: '14:09' },
]

export default function CardsPage() {
  return (
    <Page>
      <PageHeader title="Cards">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>UI elements</Breadcrumb>
          <Breadcrumb>Cards</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={<Banknote aria-hidden="true" strokeWidth={1.5} />}
            accent="blue"
            label="Net revenue"
            value={formatCurrency(48210)}
            delta={<StatDelta direction="up">4.3%</StatDelta>}
          />
          <StatCard
            icon={<PackageCheck aria-hidden="true" strokeWidth={1.5} />}
            accent="green"
            label="Orders shipped"
            value={formatNumber(1284)}
            delta={<StatDelta direction="up">1.9%</StatDelta>}
          />
          <StatCard
            icon={<Users aria-hidden="true" strokeWidth={1.5} />}
            accent="purple"
            label="New customers"
            value={formatNumber(312)}
            delta={<StatDelta direction="down">2.1%</StatDelta>}
          />
          <StatCardSkeleton />
        </div>

        <DemoGrid>
          <DemoCard
            title="Padded card"
            description="Header with title and actions, body, then a footer."
          >
            <Card>
              <CardHeader>
                <div className="min-w-0">
                  <CardTitle as="h3">Weekly summary</CardTitle>
                  <CardDescription>Monday to Sunday, all regions</CardDescription>
                </div>
                <CardActions>
                  <IconButton size="xs" aria-label="Weekly summary options">
                    <Ellipsis strokeWidth={1.5} />
                  </IconButton>
                </CardActions>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-5 text-fg-muted">
                  Orders rose for the third week in a row. Returns stayed under two percent, and the
                  average delivery time fell to 2.4 days.
                </p>
              </CardContent>
              <CardFooter>
                <Badge tone="success">On track</Badge>
                <Button size="sm" variant="secondary">
                  Open report
                </Button>
              </CardFooter>
            </Card>
          </DemoCard>

          <DemoCard
            title="Sectioned card"
            description="Bands separated by rules, used for forms and demos."
          >
            <Card padding="none">
              <CardSection>
                <CardTitle as="h3">Delivery address</CardTitle>
              </CardSection>
              <CardSection>
                <p className="text-sm leading-5 text-fg-muted">
                  Harbour Road 18, Unit 4<br />
                  3011 Rotterdam, Netherlands
                </p>
              </CardSection>
              <CardSection className="flex justify-end gap-3">
                <Button size="sm" variant="ghost">
                  Remove
                </Button>
                <Button size="sm" variant="secondary">
                  Edit address
                </Button>
              </CardSection>
            </Card>
          </DemoCard>

          <DemoCard
            title="Long content"
            description="Long titles wrap and unbroken strings do not push the card wider."
          >
            <Card>
              <CardHeader>
                <div className="min-w-0">
                  <CardTitle as="h3" className="wrap-anywhere">
                    Quarterly reconciliation of wholesale accounts across the Northern Europe and
                    Benelux sales territories
                  </CardTitle>
                  <CardDescription className="wrap-anywhere">
                    reference/2026/q1/reconciliation/wholesale/northern-europe-and-benelux/final-v3
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-5 text-fg-muted">
                  Forty-one accounts were reviewed. Six need a manual adjustment before the books
                  close at the end of the month.
                </p>
              </CardContent>
            </Card>
          </DemoCard>

          <DemoCard
            title="Separator"
            description="Thin rules between groups, horizontal or vertical."
          >
            <div className="space-y-4">
              <p className="text-sm leading-5 text-fg-muted">Billing details</p>
              <Separator />
              <p className="text-sm leading-5 text-fg-muted">Shipping details</p>
              <Separator />
              <div className="flex h-5 items-center gap-3 text-sm leading-5 font-medium text-fg">
                <span>Overview</span>
                <Separator orientation="vertical" />
                <span>Activity</span>
                <Separator orientation="vertical" />
                <span>Files</span>
              </div>
            </div>
          </DemoCard>

          <DemoCard
            title="Skeleton"
            description="Loading placeholders mirror the content they stand in for."
          >
            <div aria-busy="true" className="space-y-5">
              <p role="status" className="sr-only">
                Loading sample content…
              </p>
              <div className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-40 max-w-full" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-8 w-20 rounded-lg" />
              </div>
              <SkeletonText lines={4} />
              <Skeleton className="h-32 w-full rounded-xl" />
            </div>
          </DemoCard>

          <DemoCard
            title="Scroll area"
            description="A named, focusable region with a thin scrollbar."
          >
            <ScrollArea aria-label="Today’s activity" maxHeight={240} className="rounded-lg">
              <ul className="divide-y divide-line-subtle pe-3">
                {activity.map((entry) => (
                  <li key={entry.id} className="flex items-start justify-between gap-4 py-3">
                    <span className="min-w-0 text-sm leading-5 text-fg">{entry.text}</span>
                    <span className="shrink-0 text-xs leading-5 text-fg-subtle tabular-nums">
                      {entry.time}
                    </span>
                  </li>
                ))}
              </ul>
            </ScrollArea>
          </DemoCard>

          <DemoCard
            title="Empty state"
            description="Says why there is nothing here and offers the next step."
          >
            <EmptyState
              icon={<Inbox strokeWidth={1.5} />}
              title="No invoices yet"
              description="Invoices appear here once an order has been confirmed. Create the first order to get started."
              action={
                <Button size="sm">
                  <Plus aria-hidden="true" strokeWidth={1.5} />
                  New order
                </Button>
              }
            />
          </DemoCard>

          <DemoCard
            title="Error state"
            description="Says what failed and offers Retry. Press it to see the pending state."
          >
            <RetryDemo />
          </DemoCard>

          <DemoCard
            title="Resizable panels"
            description="Drag the handles, or focus one and use the arrow keys."
            className="md:col-span-2"
          >
            <div className="h-72 overflow-hidden rounded-xl border border-line">
              <ResizableGroup orientation="horizontal">
                <ResizablePanel defaultSize="30%" minSize="20%">
                  <div className="h-full bg-subtle p-4">
                    <p className="text-sm leading-5 font-medium text-fg">Folders</p>
                    <p className="mt-1 text-xs leading-4 text-fg-subtle">Inbox, Sent, Drafts</p>
                  </div>
                </ResizablePanel>
                <ResizableSeparator />
                <ResizablePanel defaultSize="70%" minSize="30%">
                  <ResizableGroup orientation="vertical">
                    <ResizablePanel defaultSize="60%" minSize="25%">
                      <div className="h-full p-4">
                        <p className="text-sm leading-5 font-medium text-fg">Message list</p>
                        <p className="mt-1 text-xs leading-4 text-fg-subtle">
                          Panels keep their minimum size while you drag.
                        </p>
                      </div>
                    </ResizablePanel>
                    <ResizableSeparator />
                    <ResizablePanel defaultSize="40%" minSize="20%">
                      <div className="h-full bg-subtle p-4">
                        <p className="text-sm leading-5 font-medium text-fg">Preview</p>
                      </div>
                    </ResizablePanel>
                  </ResizableGroup>
                </ResizablePanel>
              </ResizableGroup>
            </div>
          </DemoCard>
        </DemoGrid>
      </PageContent>
    </Page>
  )
}
