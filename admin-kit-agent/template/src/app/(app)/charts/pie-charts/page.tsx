import type { Metadata } from 'next'

import { DemoCard, DemoGrid } from '@/components/shell/demo-card'
import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'

import { DeviceDonutChart, PickingGaugeChart, StorageRingChart } from './_components/pie-charts'

export const metadata: Metadata = { title: 'Pie charts' }

export default function PieChartsPage() {
  return (
    <Page>
      <PageHeader title="Pie charts">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>Charts</Breadcrumb>
          <Breadcrumb>Pie charts</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <DemoGrid>
          <DemoCard
            title="Donut"
            description="Sessions this month by device, with the total in the centre."
          >
            <DeviceDonutChart />
          </DemoCard>
          <DemoCard title="Half gauge" description="Units picked today against the daily target.">
            <div className="flex h-full flex-col justify-center">
              <PickingGaugeChart />
            </div>
          </DemoCard>
          <DemoCard title="Ring" description="One value against its remainder: storage used.">
            <StorageRingChart />
          </DemoCard>
        </DemoGrid>
      </PageContent>
    </Page>
  )
}
