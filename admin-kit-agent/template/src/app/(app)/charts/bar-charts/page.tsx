import type { Metadata } from 'next'

import { DemoCard, DemoGrid } from '@/components/shell/demo-card'
import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'

import { CategoryBarChart, ChannelStackedBarChart, SignupsBarChart } from './_components/bar-charts'

export const metadata: Metadata = { title: 'Bar charts' }

export default function BarChartsPage() {
  return (
    <Page>
      <PageHeader title="Bar charts">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>Charts</Breadcrumb>
          <Breadcrumb>Bar charts</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <DemoGrid>
          <DemoCard
            title="Simple bars"
            description="New accounts by weekday. The hovered bar is highlighted."
          >
            <SignupsBarChart />
          </DemoCard>
          <DemoCard title="Stacked bars" description="Sales per month, split by channel.">
            <ChannelStackedBarChart />
          </DemoCard>
          <DemoCard
            title="Horizontal bars"
            description="Units sold this quarter by category, largest first."
            className="md:col-span-2"
          >
            <CategoryBarChart />
          </DemoCard>
        </DemoGrid>
      </PageContent>
    </Page>
  )
}
