import type { Metadata } from 'next'

import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'

import { TeamTable } from './_components/team-table'

export const metadata: Metadata = {
  title: 'Manage team',
  description: 'Invite members, change who has access and remove people who have left.',
}

export default function ManageTeamPage() {
  return (
    <Page>
      <PageHeader title="Manage team">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>Work</Breadcrumb>
          <Breadcrumb>Manage team</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <TeamTable />
      </PageContent>
    </Page>
  )
}
