import type { Metadata } from 'next'

import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'

import { CalendarApp } from './_components/calendar-app'

export const metadata: Metadata = {
  title: 'Calendar',
  description: 'Plan events by month, week, day or year, and add, edit or delete them.',
}

export default function CalendarPage() {
  return (
    <Page>
      <PageHeader title="Calendar">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>Work</Breadcrumb>
          <Breadcrumb>Calendar</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <CalendarApp />
      </PageContent>
    </Page>
  )
}
