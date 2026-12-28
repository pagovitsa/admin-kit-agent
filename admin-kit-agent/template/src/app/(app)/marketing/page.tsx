import type { Metadata } from 'next'

import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { readSimulations, type SearchParams } from '@/components/widgets/simulation'
import { MARKETING_WIDGETS } from '@/services/marketing'

import { MarketingActivity } from './_components/activity'
import { AudienceInsights } from './_components/audience-insights'
import { CampaignPerformance } from './_components/campaign-performance'
import { CampaignVisitors } from './_components/campaign-visitors'
import { ChannelPerformance } from './_components/channel-performance'
import { ConversionFunnel } from './_components/conversion-funnel'
import { MarketingKpis } from './_components/kpis'

export const metadata: Metadata = {
  title: 'Marketing',
  description: 'Campaign revenue, spend, audience, funnel and channel performance.',
}

export default async function MarketingDashboardPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const simulate = readSimulations(await searchParams, MARKETING_WIDGETS)

  return (
    <Page>
      <PageHeader
        title="Marketing"
        description="What your campaigns cost, who they reach and what they bring in."
      />
      <PageContent>
        <MarketingKpis simulate={simulate.kpis} />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <CampaignPerformance simulate={simulate.campaign} className="xl:col-span-2" />
          <CampaignVisitors simulate={simulate.visitors} />
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <AudienceInsights simulate={simulate.audience} />
          <ConversionFunnel simulate={simulate.funnel} />
        </div>
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <ChannelPerformance simulate={simulate.channels} className="xl:col-span-2" />
          <MarketingActivity simulate={simulate.activity} />
        </div>
      </PageContent>
    </Page>
  )
}
