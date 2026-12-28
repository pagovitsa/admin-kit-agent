import type { Metadata } from 'next'

import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { readSimulations, type SearchParams } from '@/components/widgets/simulation'
import { SAAS_WIDGETS } from '@/services/saas'

import { SaasActivity } from './_components/activity'
import { CustomerGrowth } from './_components/customer-growth'
import { SaasKpis } from './_components/kpis'
import { PlanMix } from './_components/plan-mix'
import { RecentSignUps } from './_components/recent-sign-ups'

export const metadata: Metadata = {
  title: 'SaaS',
  description: 'Recurring revenue, customers, churn, trials and plan mix.',
}

export default async function SaasDashboardPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const simulate = readSimulations(await searchParams, SAAS_WIDGETS)

  return (
    <Page>
      <PageHeader
        title="SaaS"
        description="Subscriptions at a glance: revenue, growth, churn and who just signed up."
      />
      <PageContent>
        <SaasKpis simulate={simulate.kpis} />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <CustomerGrowth simulate={simulate.growth} className="xl:col-span-2" />
          <PlanMix simulate={simulate.plans} />
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <RecentSignUps simulate={simulate.signups} />
          <SaasActivity simulate={simulate.activity} />
        </div>
      </PageContent>
    </Page>
  )
}
