import type { Metadata } from 'next'

import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'

import { CustomersTable } from './_components/customers-table'

export const metadata: Metadata = { title: 'Data tables' }

export default function DataTablesPage() {
  return (
    <Page>
      <PageHeader title="Data tables">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>Tables</Breadcrumb>
          <Breadcrumb>Data tables</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <CustomersTable />
      </PageContent>
    </Page>
  )
}
