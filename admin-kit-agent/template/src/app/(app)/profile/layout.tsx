import type { ReactNode } from 'react'

import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'
import { Card } from '@/components/ui/card'

import { ProfileNav } from './profile-nav'

export default function ProfileLayout({ children }: { children: ReactNode }) {
  return (
    <Page>
      <PageHeader title="Profile">
        <Breadcrumbs>
          <Breadcrumb href="/">Dashboard</Breadcrumb>
          <Breadcrumb>Profile</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <Card padding="none" className="flex flex-col lg:min-h-[600px] lg:flex-row">
          <ProfileNav />
          <div className="min-w-0 flex-1 p-5 sm:p-6">{children}</div>
        </Card>
      </PageContent>
    </Page>
  )
}
