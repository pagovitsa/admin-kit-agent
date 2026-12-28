import type { Metadata } from 'next'

import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'
import { getInvoiceTemplate } from '@/services/invoice'

import { InvoiceBuilder } from '../_components/invoice-builder'

export const metadata: Metadata = { title: 'Business invoice' }

export default async function BusinessInvoicePage() {
  const template = await getInvoiceTemplate('business')

  return (
    <Page>
      <PageHeader title="Business invoice">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>Support</Breadcrumb>
          <Breadcrumb>Business invoice</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <InvoiceBuilder template={template} />
      </PageContent>
    </Page>
  )
}
