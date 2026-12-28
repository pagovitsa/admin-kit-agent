import type { Metadata } from 'next'

import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { readSimulations, type SearchParams } from '@/components/widgets/simulation'
import { DASHBOARD_WIDGETS } from '@/services/dashboard'

import { InventoryOverview } from './_dashboard/inventory-overview'
import { KpiRow } from './_dashboard/kpi-row'
import { RecentTransactions } from './_dashboard/recent-transactions'
import { SalesByRegion } from './_dashboard/sales-by-region'
import { SalesChart } from './_dashboard/sales-chart'
import { TopProducts } from './_dashboard/top-products'
import { TrafficSources } from './_dashboard/traffic-sources'

export const metadata: Metadata = {
  title: 'E-commerce',
  description: 'Sales, inventory, traffic and recent orders for your store.',
}

export default async function EcommerceDashboardPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const simulate = readSimulations(await searchParams, DASHBOARD_WIDGETS)

  return (
    <Page>
      <PageHeader
        title="E-commerce"
        description="Sales, inventory and orders for your store this month."
      />
      <PageContent>
        <KpiRow simulate={simulate.kpis} />
        <SalesChart simulate={simulate.sales} />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <InventoryOverview simulate={simulate.inventory} />
          <TopProducts simulate={simulate.products} />
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <TrafficSources simulate={simulate.traffic} />
          <SalesByRegion simulate={simulate.regions} />
        </div>
        <RecentTransactions simulate={simulate.transactions} />
      </PageContent>
    </Page>
  )
}
