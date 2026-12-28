import type { Metadata } from 'next'

import { DemoCard, DemoGrid } from '@/components/shell/demo-card'
import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'

import {
  OrdersComparisonChart,
  ReplyTimeLineChart,
  RevenueAreaChart,
} from './_components/line-charts'

export const metadata: Metadata = { title: 'Line charts' }

export default function LineChartsPage() {
  return (
    <Page>
      <PageHeader title="Line charts">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>Charts</Breadcrumb>
          <Breadcrumb>Line charts</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <DemoGrid>
          <DemoCard
            title="Area with gradient"
            description="Net revenue by month. Hover or touch for the value."
          >
            <RevenueAreaChart />
          </DemoCard>
          <DemoCard
            title="Two-series comparison"
            description="Orders per month, this year against last year."
          >
            <OrdersComparisonChart />
          </DemoCard>
          <DemoCard
            title="Line with points"
            description="Median first-reply time of the support team by weekday."
            className="md:col-span-2"
          >
            <ReplyTimeLineChart />
          </DemoCard>
        </DemoGrid>
      </PageContent>
    </Page>
  )
}
