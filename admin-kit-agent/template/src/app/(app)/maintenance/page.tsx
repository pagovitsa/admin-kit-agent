import { ArrowLeft, Wrench } from 'lucide-react'
import type { Metadata } from 'next'

import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Badge, BadgeDot, type BadgeTone } from '@/components/ui/badge'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'
import { ButtonLink } from '@/components/ui/button'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDateTime, formatTimeZoneName } from '@/lib/format'

import { MessageCard } from '../_components/message-card'

export const metadata: Metadata = {
  title: 'Maintenance',
  description: 'Scheduled maintenance is in progress.',
}

const WINDOW_START = '2027-01-09T22:00:00Z'
const WINDOW_END = '2027-01-10T01:00:00Z'

const services: { name: string; state: string; tone: BadgeTone }[] = [
  { name: 'Dashboard and reports', state: 'Under maintenance', tone: 'warning' },
  { name: 'Order imports', state: 'Paused', tone: 'warning' },
  { name: 'Public API', state: 'Operational', tone: 'success' },
  { name: 'Email notifications', state: 'Operational', tone: 'success' },
]

function formatUtc(value: string): string {
  return `${formatDateTime(value)} ${formatTimeZoneName(value)}`
}

export default function MaintenancePage() {
  return (
    <Page>
      <PageHeader title="Maintenance">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>Pages</Breadcrumb>
          <Breadcrumb>Maintenance</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <MessageCard
          icon={<Wrench strokeWidth={1.5} />}
          titleAs="h2"
          title="We are upgrading the dashboard"
          actions={
            <>
              <ButtonLink href="/" size="lg">
                <ArrowLeft aria-hidden="true" strokeWidth={1.5} />
                Back to dashboard
              </ButtonLink>
              <ButtonLink href="#service-status" variant="secondary" size="lg">
                See service status
              </ButtonLink>
            </>
          }
        >
          <p>
            Scheduled maintenance runs until {formatUtc(WINDOW_END)}. Your data is safe and orders
            placed in the meantime are imported as soon as we are back.
          </p>
          <p>
            Nothing is needed from you. This page does not refresh by itself, so check back later.
          </p>
        </MessageCard>
        <Card id="service-status" tabIndex={-1} className="min-w-0 scroll-mt-4 outline-none">
          <CardHeader>
            <div className="min-w-0">
              <CardTitle>Service status</CardTitle>
              <CardDescription>
                Maintenance window: {formatUtc(WINDOW_START)} to {formatUtc(WINDOW_END)}.
              </CardDescription>
            </div>
          </CardHeader>
          <ul className="divide-y divide-line-subtle border-t border-line-subtle">
            {services.map((service) => (
              <li
                key={service.name}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 last:pb-0"
              >
                <span className="min-w-0 text-sm leading-5 font-medium text-fg">
                  {service.name}
                </span>
                <Badge tone={service.tone}>
                  <BadgeDot />
                  {service.state}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>
      </PageContent>
    </Page>
  )
}
