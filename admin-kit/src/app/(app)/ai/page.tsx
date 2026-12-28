import type { Metadata } from 'next'

import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { readSimulations, type SearchParams } from '@/components/widgets/simulation'
import { AI_WIDGETS } from '@/services/ai'

import { AiActivity } from './_components/activity'
import { AgentList } from './_components/agent-list'
import { AiKpis } from './_components/kpis'
import { ProviderDistribution } from './_components/provider-distribution'
import { TopUsage } from './_components/top-usage'
import { WeeklyActivity } from './_components/weekly-activity'

export const metadata: Metadata = {
  title: 'AI',
  description: 'Agents, token usage, latency, success rate and model spend.',
}

export default async function AiDashboardPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const simulate = readSimulations(await searchParams, AI_WIDGETS)

  return (
    <Page>
      <PageHeader
        title="AI"
        description="How your agents are running: usage, reliability and what they cost."
      />
      <PageContent>
        <AiKpis simulate={simulate.kpis} />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <WeeklyActivity simulate={simulate.weekly} className="xl:col-span-2" />
          <ProviderDistribution simulate={simulate.providers} />
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
          <TopUsage simulate={simulate.usage} />
          <AgentList simulate={simulate.agents} />
          <AiActivity simulate={simulate.activity} className="md:max-2xl:col-span-2" />
        </div>
      </PageContent>
    </Page>
  )
}
