import type { Metadata } from 'next'

import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'

import { AppsGrid } from './_components/apps-grid'

export const metadata: Metadata = {
  title: 'Connected apps',
  description: 'Connect the tools your team already uses.',
}

export default function ConnectedAppsPage() {
  return (
    <Page>
      <PageHeader title="Connected apps" description="Connect the tools your team already uses.">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>Pages</Breadcrumb>
          <Breadcrumb>Connected apps</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <AppsGrid />
      </PageContent>
    </Page>
  )
}
