import type { Metadata } from 'next'

import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'
import { getInvoiceTemplate } from '@/services/invoice'

import { InvoiceBuilder } from '../_components/invoice-builder'

export const metadata: Metadata = { title: 'Payment invoice' }

export default async function PaymentInvoicePage() {
  const template = await getInvoiceTemplate('payment')

  return (
    <Page>
      <PageHeader title="Payment invoice">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>Support</Breadcrumb>
          <Breadcrumb>Payment invoice</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <InvoiceBuilder template={template} />
      </PageContent>
    </Page>
  )
}
