import type { Metadata } from 'next'

import { DemoCard, DemoGrid } from '@/components/shell/demo-card'
import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'

export const metadata: Metadata = { title: 'Breadcrumbs' }

export default function BreadcrumbsPage() {
  return (
    <Page>
      <PageHeader title="Breadcrumbs">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>UI elements</Breadcrumb>
          <Breadcrumb>Breadcrumbs</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <DemoGrid>
          <DemoCard title="Chevron" description="The default separator.">
            <Breadcrumbs aria-label="Chevron example">
              <Breadcrumb href="/">Home</Breadcrumb>
              <Breadcrumb href="/tables/basic-tables">Orders</Breadcrumb>
              <Breadcrumb>Order 10482</Breadcrumb>
            </Breadcrumbs>
          </DemoCard>

          <DemoCard title="Slash">
            <Breadcrumbs aria-label="Slash example" separator="slash">
              <Breadcrumb href="/">Home</Breadcrumb>
              <Breadcrumb href="/form-elements">Settings</Breadcrumb>
              <Breadcrumb href="/form-layouts">Billing</Breadcrumb>
              <Breadcrumb>Invoices</Breadcrumb>
            </Breadcrumbs>
          </DemoCard>

          <DemoCard title="Dot">
            <Breadcrumbs aria-label="Dot example" separator="dot">
              <Breadcrumb href="/">Home</Breadcrumb>
              <Breadcrumb href="/charts/line-charts">Reports</Breadcrumb>
              <Breadcrumb>Quarterly revenue</Breadcrumb>
            </Breadcrumbs>
          </DemoCard>

          <DemoCard
            title="Single level"
            description="On a top-level page the trail is just the current page."
          >
            <Breadcrumbs aria-label="Single level example">
              <Breadcrumb>Dashboard</Breadcrumb>
            </Breadcrumbs>
          </DemoCard>

          <DemoCard
            title="Disabled step"
            description="A step the user cannot open stays in the trail but is not a link."
          >
            <Breadcrumbs aria-label="Disabled step example">
              <Breadcrumb href="/">Home</Breadcrumb>
              <Breadcrumb>Restricted area</Breadcrumb>
              <Breadcrumb>Audit log</Breadcrumb>
            </Breadcrumbs>
          </DemoCard>

          <DemoCard
            title="Long trail"
            description="The trail wraps onto a second line and long names truncate."
          >
            <Breadcrumbs aria-label="Long trail example">
              <Breadcrumb href="/">Home</Breadcrumb>
              <Breadcrumb href="/tables/data-tables">Customers</Breadcrumb>
              <Breadcrumb href="/tables/data-tables">
                Northern Europe wholesale accounts and distributors
              </Breadcrumb>
              <Breadcrumb href="/tables/data-tables">Lindqvist &amp; Daughters Trading</Breadcrumb>
              <Breadcrumb href="/tables/basic-tables">Orders</Breadcrumb>
              <Breadcrumb>Order 10482 — replacement shipment for the damaged pallet</Breadcrumb>
            </Breadcrumbs>
          </DemoCard>
        </DemoGrid>
      </PageContent>
    </Page>
  )
}
