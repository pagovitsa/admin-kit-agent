import { Rocket } from 'lucide-react'
import type { Metadata } from 'next'

import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'
import { formatDate } from '@/lib/format'

import { MessageCard } from '../_components/message-card'
import { Countdown } from './_components/countdown'
import { SubscribeForm } from './_components/subscribe-form'

export const metadata: Metadata = {
  title: 'Coming soon',
  description: 'A new reporting workspace is on its way.',
}

/** Launch moment for the sample countdown. */
const LAUNCH_AT = '2027-03-01T09:00:00Z'

export default function ComingSoonPage() {
  return (
    <Page>
      <PageHeader title="Coming soon">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>Pages</Breadcrumb>
          <Breadcrumb>Coming soon</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <MessageCard
          icon={<Rocket strokeWidth={1.5} />}
          titleAs="h2"
          title="Reports are getting a new home"
          actions={
            <div className="flex w-full max-w-sm flex-col gap-6">
              <Countdown target={LAUNCH_AT} />
              <SubscribeForm />
            </div>
          }
        >
          <p>
            Scheduled reports, shared views and exports in one workspace. It opens on{' '}
            {formatDate(LAUNCH_AT, { dateStyle: 'long' })}.
          </p>
        </MessageCard>
      </PageContent>
    </Page>
  )
}
