import type { Metadata } from 'next'

import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { readSimulations, type SearchParams } from '@/components/widgets/simulation'
import { ANALYTICS_WIDGETS } from '@/services/analytics'

import { DevicesUsed } from './_components/devices-used'
import { AnalyticsKpis } from './_components/kpis'
import { TopChannels } from './_components/top-channels'
import { TopContent } from './_components/top-content'
import { TopCountries } from './_components/top-countries'
import { VisitorsAnalytics } from './_components/visitors-analytics'

export const metadata: Metadata = {
  title: 'Analytics',
  description: 'Visitors, devices, countries, content and channels for your site.',
}

export default async function AnalyticsDashboardPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const simulate = readSimulations(await searchParams, ANALYTICS_WIDGETS)

  return (
    <Page>
      <PageHeader
        title="Analytics"
        description="Who visited your site in the last 14 days, and what they read."
      />
      <PageContent>
        <AnalyticsKpis simulate={simulate.kpis} />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <VisitorsAnalytics simulate={simulate.visitors} className="xl:col-span-2" />
          <DevicesUsed simulate={simulate.devices} />
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <TopCountries simulate={simulate.countries} />
          <TopContent simulate={simulate.content} />
        </div>
        <TopChannels simulate={simulate.channels} />
      </PageContent>
    </Page>
  )
}
